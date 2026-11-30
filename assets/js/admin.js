/* LUSITÂNIA admin dashboard. Auth: Supabase Auth. Authorisation: admin row in public.admins, enforced by Postgres RLS. */
(function () {
  "use strict";
  var sb = window.LUS_SB(window.sessionStorage, "lus_admin");
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function status(box, kind, msg) { box.className = "form-status show " + kind; box.textContent = msg; }
  var TYPES = { contact_request: "Contact request", assistance_request: "Assistance request", human_support: "Support request", eligibility: "Eligibility (Get Started)", branch_inquiry: "Location request", investment_inquiry: "Investment inquiry" };
  var STAT = ["new", "in_progress", "approved", "more_info", "declined", "resolved", "spam"];
  function when(t) { try { return new Date(t).toLocaleString(); } catch (e) { return t; } }
  function safeQ(q) { return String(q || "").replace(/[^A-Za-z0-9@._ \-]/g, "").slice(0, 60); }

  var loginBox = $("#admin-login"), app = $("#admin-app");
  if (!sb.enabled) { status($("#admin-login-status"), "err", "The Supabase connection is not configured yet. Add your Project URL and anon key in assets/js/supabase-config.js."); $("#admin-form [type=submit]").disabled = true; }

  function showApp() {
    var u = sb.user(); loginBox.hidden = true; app.hidden = false; $("#admin-email").textContent = (u && u.email) || "";
    loadOverview();
  }
  function guard(e) { if (e && (e.status === 401 || e.status === 403 || /jwt/i.test(e.message || ""))) { sb.clear(); location.reload(); } }
  /* ---- sign in ---- */
  $("#admin-form").addEventListener("submit", function (e) {
    e.preventDefault(); var f = e.target.elements, st = $("#admin-login-status"), btn = $("[type=submit]", e.target);
    btn.disabled = true; status(st, "load", "Signing in…");
    sb.signIn(f.email.value.trim().toLowerCase(), f.password.value)
      .then(function () { f.password.value = ""; return sb.rpc("is_admin"); })
      .then(function (ok) { if (ok === true) { showApp(); } else { return sb.signOut().then(function () { status(st, "err", "This account does not have admin access."); }); } })
      .catch(function (err) { status(st, "err", err && err.status === 400 ? "Email or password is incorrect." : err && err.status === 429 ? "Too many attempts. Please wait a few minutes." : "Could not sign in. Please try again."); })
      .then(function () { btn.disabled = false; });
  });
  $("[data-admin-out]").addEventListener("click", function () { sb.signOut().then(function () { location.reload(); }); });

  /* ---- tabs ---- */
  var loaded = {};
  $$("[role=tab]").forEach(function (t) {
    t.addEventListener("click", function () {
      $$("[role=tab]").forEach(function (x) { x.setAttribute("aria-selected", x === t); });
      $$("[data-panel]").forEach(function (p) { p.hidden = p.dataset.panel !== t.dataset.tab; });
      if (t.dataset.tab === "submissions" && !loaded.s) { loaded.s = 1; loadSubs(true); }
      if (t.dataset.tab === "users" && !loaded.u) { loaded.u = 1; loadUsers(); }
      if (t.dataset.tab === "events" && !loaded.e) { loaded.e = 1; loadEvents(); }
    });
  });

  /* ---- overview ---- */
  function table(box, cols, rows, empty) {
    box.textContent = "";
    if (!rows.length) { box.appendChild(el("p", "small", empty || "No data yet.")); return; }
    var t = el("table", "tbl"), th = el("thead"), tr = el("tr"); cols.forEach(function (c) { tr.appendChild(el("th", "", c)); }); th.appendChild(tr); t.appendChild(th);
    var tb = el("tbody"); rows.forEach(function (r) { var x = el("tr"); r.forEach(function (c) { x.appendChild(el("td", "", c)); }); tb.appendChild(x); }); t.appendChild(tb); box.appendChild(t);
  }
  function loadOverview() {
    sb.rpc("admin_stats").then(function (s) {
      var k = $("#kpis"); k.textContent = "";
      [["Form submissions", s.submissions_total], ["Awaiting response", s.submissions_new], ["Registered users", s.users_total], ["Page views (30 days)", s.page_views_30d]].forEach(function (x) {
        var d = el("div", "kpi"); d.appendChild(el("b", "", String(x[1]))); d.appendChild(el("span", "", x[0])); k.appendChild(d); });
      // bar chart of submissions per day
      var ch = $("#chart-days"); ch.textContent = ""; var days = s.per_day || [];
      if (!days.length) { ch.appendChild(el("p", "small", "No submissions in the last 30 days.")); }
      else { var max = Math.max.apply(null, days.map(function (d) { return d.n; })); var wrap = el("div", "bars");
        days.forEach(function (d) { var b = el("div", "bar-c"); var i = el("i"); i.style.height = Math.max(6, d.n / max * 100) + "%"; i.title = d.day + ": " + d.n; b.appendChild(i); b.appendChild(el("span", "", d.day.slice(5))); wrap.appendChild(b); }); ch.appendChild(wrap); }
      table($("#t-types"), ["Form", "Count"], Object.keys(s.by_type || {}).map(function (k2) { return [TYPES[k2] || k2, String(s.by_type[k2])]; }), "No submissions yet.");
      table($("#t-pages"), ["Page", "Views (30d)"], (s.pages || []).map(function (p) { return [p.page || "—", String(p.n)]; }), "No page views recorded yet.");
      table($("#t-sources"), ["Source", "Views (30d)"], (s.sources || []).map(function (p) { return [p.source, String(p.n)]; }), "No page views recorded yet.");
      table($("#t-evt"), ["Action", "Count (30d)"], (s.events_by_name || []).filter(function (e) { return e.name !== "page_view"; }).map(function (p) { return [p.name, String(p.n)]; }), "No actions recorded yet.");
      table($("#t-countries"), ["Country (as submitted)", "Submissions"], (s.countries || []).map(function (p) { return [p.country, String(p.n)]; }), "No submissions yet.");
    }).catch(function (e) { guard(e); status($("#admin-status"), "err", "Could not load statistics. Check that the SQL setup has been run."); });
  }

  /* ---- submissions ---- */
  var page = 0, SIZE = 25, hasNext = false;
  function subQuery(limit, offset) {
    var q = "submissions?select=*&order=created_at.desc&limit=" + limit + "&offset=" + offset, f = $("#f-type").value, s = $("#f-status").value, t = safeQ($("#f-q").value);
    if (f) q += "&form_type=eq." + f; if (s) q += "&status=eq." + s;
    if (t) q += "&or=(name.ilike.*" + encodeURIComponent(t) + "*,email.ilike.*" + encodeURIComponent(t) + "*)";
    return q;
  }
  function loadSubs(reset) {
    if (reset) page = 0; var box = $("#t-subs"), st = $("#subs-status"); status(st, "load", "Loading…");
    sb.rest("GET", subQuery(SIZE + 1, page * SIZE)).then(function (rows) {
      st.className = "form-status"; hasNext = rows.length > SIZE; rows = rows.slice(0, SIZE); box.textContent = "";
      if (!rows.length) { box.appendChild(el("p", "small", "No submissions match.")); }
      else {
        var t = el("table", "tbl clickable"), hd = el("thead"), tr = el("tr"); ["Received", "Type", "Name", "Email", "Country", "Status"].forEach(function (c) { tr.appendChild(el("th", "", c)); }); hd.appendChild(tr); t.appendChild(hd);
        var tb = el("tbody"); rows.forEach(function (r) { var x = el("tr"); x.tabIndex = 0; [when(r.created_at), TYPES[r.form_type] || r.form_type, r.name || "—", r.email || "—", r.country || "—"].forEach(function (c) { x.appendChild(el("td", "", c)); }); var td = el("td"); td.appendChild(el("span", "pill " + r.status, r.status.replace("_", " "))); x.appendChild(td);
          x.addEventListener("click", function () { openSub(r); }); x.addEventListener("keydown", function (e) { if (e.key === "Enter") openSub(r); }); tb.appendChild(x); });
        t.appendChild(tb); box.appendChild(t);
      }
      $("#pg-prev").disabled = page === 0; $("#pg-next").disabled = !hasNext; $("#pg-info").textContent = "Page " + (page + 1);
    }).catch(function (e) { guard(e); status(st, "err", "Could not load submissions."); });
  }
  ["f-type", "f-status"].forEach(function (id) { $("#" + id).addEventListener("change", function () { loadSubs(true); }); });
  $("#f-q").addEventListener("keydown", function (e) { if (e.key === "Enter") loadSubs(true); });
  $("#f-go").addEventListener("click", function () { loadSubs(true); });
  $("#pg-prev").addEventListener("click", function () { if (page > 0) { page--; loadSubs(); } });
  $("#pg-next").addEventListener("click", function () { if (hasNext) { page++; loadSubs(); } });

  var dlg = $("#sub-dialog");
  function kv(box, obj) {
    Object.keys(obj || {}).forEach(function (k) { var v = obj[k]; if (v === null || v === "" || v === undefined) return;
      var row = el("div", "kv"); row.appendChild(el("dt", "", k.replace(/_/g, " "))); row.appendChild(el("dd", "", typeof v === "object" ? JSON.stringify(v, null, 1) : String(v))); box.appendChild(row); });
  }
  function openSub(r) {
    $("#d-title").textContent = (TYPES[r.form_type] || r.form_type) + " — " + when(r.created_at);
    var d = $("#d-data"); d.textContent = ""; kv(d, r.data); var c = $("#d-ctx"); c.textContent = ""; kv(c, { page: r.context && r.context.page, display_currency: r.context && r.context.display_currency, source: r.context && r.context.attribution });
    $("#d-status").value = r.status; $("#d-notes").value = r.admin_notes || ""; var m = $("#d-mail");
    if (r.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email)) { m.hidden = false; m.href = "mailto:" + encodeURIComponent(r.email).replace("%40", "@") + "?subject=" + encodeURIComponent("Re: your Lusitânia request"); } else m.hidden = true;

    /* ---- eligibility review: approve / more info / decline ---- */
    var elig = $("#d-elig"), cred = $("#d-cred"); cred.hidden = true; cred.textContent = "";
    var isEl = r.form_type === "eligibility" && r.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email); elig.hidden = !isEl;
    function setStatus(s, note) {
      var st = $("#d-st"); status(st, "load", "Saving…");
      var notes = ($("#d-notes").value ? $("#d-notes").value + "\n" : "") + note;
      return sb.rest("PATCH", "submissions?id=eq." + r.id, { prefer: "return=minimal", body: { status: s, admin_notes: notes.slice(0, 5000) } })
        .then(function () { $("#d-status").value = s; $("#d-notes").value = notes; status(st, "ok", "Saved."); loadSubs(); loadOverview(); })
        .catch(function (e) { guard(e); status(st, "err", "Could not save."); throw e; });
    }
    function tempPass() { var cs = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789", a = new Uint32Array(12), o = ""; crypto.getRandomValues(a); for (var i = 0; i < a.length; i++) o += cs[a[i] % cs.length]; return o + "#7"; }
    function mail(subject, body) { location.href = "mailto:" + r.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body); }
    var first = (r.name || "there").split(" ")[0], uname = (r.data && r.data.username) || "";
    $("#d-approve").onclick = function () {
      if (!confirm("Approve this applicant and prepare the email with a temporary password?")) return;
      var pw = tempPass();
      setStatus("approved", "Approved " + new Date().toISOString().slice(0, 10) + ". Login email prepared (temporary password not stored).").then(function () {
        cred.hidden = false; cred.textContent = "Temporary password (shown once, not stored): "; var code = el("span", "tmp-pass", pw); cred.appendChild(code);
        mail("Your Lusitânia application is approved", "Hello " + first + ",\n\nGood news: your Lusitânia application has been approved.\n\nUsername: " + uname + "\nTemporary password: " + pw + "\n\nPlease change the temporary password the first time you sign in. We will never ask you for your password by email.\n\nWarm regards,\nLusitânia");
      }).catch(function () {});
    };
    $("#d-moreinfo").onclick = function () {
      setStatus("more_info", "Asked for more information " + new Date().toISOString().slice(0, 10) + ".").then(function () {
        mail("More information needed for your Lusitânia application", "Hello " + first + ",\n\nThank you for applying to Lusitânia. To complete your eligibility review we need a little more information:\n\n- \n\nPlease reply to this email. Do not send passwords, bank details or identity documents.\n\nWarm regards,\nLusitânia");
      }).catch(function () {});
    };
    $("#d-decline").onclick = function () { if (confirm("Mark this application as declined?")) setStatus("declined", "Declined " + new Date().toISOString().slice(0, 10) + ".").catch(function () {}); };
    $("#d-save").onclick = function () { var st = $("#d-st"); status(st, "load", "Saving…");
      sb.rest("PATCH", "submissions?id=eq." + r.id, { prefer: "return=minimal", body: { status: $("#d-status").value, admin_notes: $("#d-notes").value.slice(0, 5000) || null } }).then(function () { status(st, "ok", "Saved."); loadSubs(); loadOverview(); }).catch(function (e) { guard(e); status(st, "err", "Could not save."); }); };
    $("#d-del").onclick = function () { if (!confirm("Permanently delete this submission?")) return; sb.rest("DELETE", "submissions?id=eq." + r.id, { prefer: "return=minimal" }).then(function () { dlg.close(); loadSubs(); loadOverview(); }).catch(function (e) { guard(e); status($("#d-st"), "err", "Could not delete."); }); };
    $("#d-st").className = "form-status"; dlg.showModal();
  }
  $$("[data-close-dialog]").forEach(function (b) { b.addEventListener("click", function () { b.closest("dialog").close(); }); });

  /* ---- CSV export (formula-injection safe) ---- */
  function csvCell(v) { v = v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
  $("#f-csv").addEventListener("click", function () {
    var st = $("#subs-status"); status(st, "load", "Preparing export…");
    sb.rest("GET", subQuery(5000, 0)).then(function (rows) {
      var head = ["received", "type", "status", "name", "email", "country", "page", "source", "data", "admin_notes"], out = [head.join(",")];
      rows.forEach(function (r) { out.push([r.created_at, r.form_type, r.status, r.name, r.email, r.country, r.context && r.context.page, r.context && r.context.attribution, r.data, r.admin_notes].map(csvCell).join(",")); });
      var a = el("a"); a.href = URL.createObjectURL(new Blob(["﻿" + out.join("\r\n")], { type: "text/csv;charset=utf-8" })); a.download = "lusitania-submissions-" + new Date().toISOString().slice(0, 10) + ".csv"; document.body.appendChild(a); a.click(); a.remove(); status(st, "ok", "Exported " + rows.length + " rows.");
    }).catch(function (e) { guard(e); status(st, "err", "Export failed."); });
  });

  /* ---- users & events ---- */
  function loadUsers() {
    sb.rest("GET", "profiles?select=*&order=created_at.desc&limit=200").then(function (rows) {
      table($("#t-users"), ["Joined", "Name", "Email", "Country", "Stage"], rows.map(function (r) { return [when(r.created_at), ((r.first_name || "") + " " + (r.last_name || "")).trim() || "—", r.email || "—", r.country || "—", (r.retirement_stage || "—").replace(/_/g, " ")]; }), "No registered users yet.");
    }).catch(function (e) { guard(e); $("#t-users").textContent = "Could not load users."; });
  }
  function loadEvents() {
    sb.rest("GET", "site_events?select=*&order=created_at.desc&limit=200").then(function (rows) {
      table($("#t-events"), ["Time", "Action", "Page", "Country", "Source"], rows.map(function (r) { var a = r.attribution || {}; return [when(r.created_at), r.event, r.page || "—", r.country || "—", a.utm_source || a.src || a.referrer_host || "—"]; }), "No events recorded yet.");
    }).catch(function (e) { guard(e); $("#t-events").textContent = "Could not load events."; });
  }

  /* ---- change password ---- */
  var pwd = $("#pw-dialog");
  $("[data-admin-pw]").addEventListener("click", function () { $("#pw-st").className = "form-status"; pwd.showModal(); });
  $("#pw-form").addEventListener("submit", function (e) {
    e.preventDefault(); var f = e.target.elements, st = $("#pw-st");
    if (f.p1.value.length < 12 || !/[A-Za-z]/.test(f.p1.value) || !/\d/.test(f.p1.value)) { status(st, "err", "Use at least 12 characters, including a letter and a number."); return; }
    if (f.p1.value !== f.p2.value) { status(st, "err", "The passwords do not match."); return; }
    sb.ensure().then(function (s) { return sb.updatePassword(f.p1.value, s.access_token); }).then(function () { f.p1.value = f.p2.value = ""; status(st, "ok", "Password updated."); }).catch(function (er) { guard(er); status(st, "err", "Could not update the password."); });
  });

  /* ---- resume session ---- */
  if (sb.enabled && sb.session()) { sb.rpc("is_admin").then(function (ok) { if (ok === true) showApp(); else sb.clear(); }).catch(function () { sb.clear(); }); }
})();
