/* LUSITÂNIA admin dashboard. Auth: Supabase Auth. Authorisation: admin row in public.admins, enforced by Postgres RLS. */
(function () {
  "use strict";
  var sb = window.LUS_SB(window.sessionStorage, "lus_admin");
  var C = window.LUSITANIA_CONFIG;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function status(box, kind, msg) { box.className = "form-status show " + kind; box.textContent = msg; }
  var TYPES = { contact_request: "Contact request", assistance_request: "Assistance request", human_support: "Support request", eligibility: "Eligibility (Get Started)", branch_inquiry: "Location request", investment_inquiry: "Investment inquiry" };
  function typeLabel(row) {
    return row.form_type === "contact_request" && row.data && row.data.inquiry_type === "loan"
      ? "Loan inquiry"
      : TYPES[row.form_type] || row.form_type;
  }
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
      if (t.dataset.tab === "crypto-interests" && !loaded.c) { loaded.c = 1; loadCryptoInterests(); }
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
    if (f === "loan") q += "&form_type=eq.contact_request&data->>inquiry_type=eq.loan";
    else if (f) q += "&form_type=eq." + f;
    if (s) q += "&status=eq." + s;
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
        var tb = el("tbody"); rows.forEach(function (r) { var x = el("tr"); x.tabIndex = 0; [when(r.created_at), typeLabel(r), r.name || "—", r.email || "—", r.country || "—"].forEach(function (c) { x.appendChild(el("td", "", c)); }); var td = el("td"); td.appendChild(el("span", "pill " + r.status, r.status.replace("_", " "))); x.appendChild(td);
          x.addEventListener("click", function () { openSub(r); }); x.addEventListener("keydown", function (e) { if (e.key === "Enter") openSub(r); }); tb.appendChild(x); });
        t.appendChild(tb); box.appendChild(t);
      }
      $("#pg-prev").disabled = page === 0; $("#pg-next").disabled = !hasNext; $("#pg-info").textContent = "Page " + (page + 1);
    }).catch(function (e) { guard(e); status(st, "err", "Could not load submissions."); });
  }
  function loadCryptoInterests() {
    var st = $("#crypto-interests-status");
    status(st, "load", "Loading crypto interests…");
    sb.rest("GET", "crypto_interests?select=created_at,name,email,country,question_interest&order=created_at.desc&limit=200")
      .then(function (rows) {
        table($("#t-crypto-interests"), ["Received", "Name", "Email", "Country", "Topic"], rows.map(function (row) {
          return [when(row.created_at), row.name, row.email, row.country, String(row.question_interest || "").replace(/_/g, " ")];
        }), "No crypto guidance requests yet.");
        st.className = "form-status";
      })
      .catch(function (e) {
        guard(e);
        status(st, "err", "Could not load crypto interests. Confirm the crypto migration is installed and this account is in public.admins.");
      });
  }
  ["f-type", "f-status"].forEach(function (id) { $("#" + id).addEventListener("change", function () { loadSubs(true); }); });
  $("#f-q").addEventListener("keydown", function (e) { if (e.key === "Enter") loadSubs(true); });
  $("#f-go").addEventListener("click", function () { loadSubs(true); });
  $("#pg-prev").addEventListener("click", function () { if (page > 0) { page--; loadSubs(); } });
  $("#pg-next").addEventListener("click", function () { if (hasNext) { page++; loadSubs(); } });

  var dlg = $("#sub-dialog"), emailDlg = $("#email-dialog"), emailDraft = null;
  function htmlEscape(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }
  function styledEmailHtml() {
    var recipient = $("#email-recipient").value.trim();
    var subject = $("#email-subject").value.trim();
    var body = $("#email-body").value;
    var url = emailDraft && emailDraft.setupUrl;
    var paragraphs = body.split(/\n{2,}/).map(function (paragraph) {
      var content = htmlEscape(paragraph).replace(/\n/g, "<br>");
      if (url) content = content.replace(htmlEscape(url), '<a href="' + htmlEscape(url) + '">' + htmlEscape(url) + "</a>");
      return "<p style=\"margin:0 0 16px;line-height:1.65\">" + content + "</p>";
    }).join("");
    var cta = url ? '<p style="text-align:center;margin:28px 0"><a href="' + htmlEscape(url) + '" style="display:inline-block;background:#C9A24B;color:#1B2A24;text-decoration:none;font-weight:bold;padding:14px 24px;border-radius:7px">Continue onboarding</a></p>' : "";
    var logo = new URL(C.brand.logos.full, location.href).href;
    return '<!doctype html><html><body style="margin:0;padding:24px;background:#F2F4F3;font-family:Arial,Helvetica,sans-serif;color:#1B2A24"><div style="max-width:620px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden"><header style="background:#0F3D2E;padding:24px;text-align:center"><img src="' + htmlEscape(logo) + '" alt="Lusitânia" width="145" style="display:block;margin:auto;max-height:70px;object-fit:contain"></header><main style="padding:30px 28px"><h1 style="font-size:22px;color:#0F3D2E;margin:0 0 22px">' + htmlEscape(subject) + "</h1>" + paragraphs + cta + '</main><footer style="background:#0F3D2E;padding:18px 24px;text-align:center;color:#fff;font-size:12px"><p style="margin:0;color:#E6D3A3">Lusitânia · General information only</p><p style="margin:7px 0 0">This draft is not sent until you choose your email app and send it.</p></footer></div></body></html>';
  }
  function refreshEmailPreview() {
    $("#email-preview").srcdoc = styledEmailHtml();
  }
  function openEmailPreview(type, row, setupUrl) {
    var first = (row.name || "there").trim().split(/\s+/)[0];
    var subject, body;
    if (type === "approved") {
      subject = "Your Lusitânia Application is Approved";
      body = "Hello " + first + ",\n\nYour application has been approved. This approval is not an investment or a guarantee of any outcome.\n\nApproved applicants receive a secure link to set their password.\n\nContinue onboarding using the secure, one-time link below:\n" + setupUrl + "\n\nThe link expires and can only be used once. Please use it only if you requested it.\n\nWarm regards,\nLusitânia";
    } else if (type === "declined") {
      subject = "Update on Your Lusitânia Application";
      body = "Hello " + first + ",\n\nThank you for your application. After review, we are unable to proceed at this time.\n\nNo investment has been made. This update is about your application only.\n\nWarm regards,\nLusitânia";
    } else if (type === "onboarding") {
      subject = "Continue Your Lusitânia Onboarding";
      body = "Hello " + first + ",\n\nContinue your Lusitânia onboarding and set your password using this secure link:\n" + setupUrl + "\n\nThe link expires and can only be used once. Do not forward it. If it has expired or you did not request it, contact the team for a new link.\n\nWarm regards,\nLusitânia";
    } else {
      subject = "More information needed for your Lusitânia application";
      body = "Hello " + first + ",\n\nThank you for applying to Lusitânia. To complete your eligibility review we need a little more information:\n\n- \n\nPlease reply to this email. Do not send passwords, bank details or identity documents.\n\nWarm regards,\nLusitânia";
    }
    emailDraft = { type: type, setupUrl: setupUrl || "" };
    $("#email-recipient").value = row.email || "";
    $("#email-subject").value = subject;
    $("#email-body").value = body;
    $("#email-status").className = "form-status";
    refreshEmailPreview();
    emailDlg.showModal();
  }
  function emailText() {
    return "To: " + $("#email-recipient").value.trim() + "\nSubject: " + $("#email-subject").value.trim() + "\n\n" + $("#email-body").value;
  }
  function copyEmailHtml() {
    var statusBox = $("#email-status"), html = styledEmailHtml();
    if (!navigator.clipboard || !navigator.clipboard.write || !window.ClipboardItem) {
      status(statusBox, "err", "Formatted HTML copying is not available in this browser.");
      return;
    }
    var item = new ClipboardItem({
      "text/html": new Blob([html], { type: "text/html" }),
      "text/plain": new Blob([emailText()], { type: "text/plain" })
    });
    navigator.clipboard.write([item]).then(function () {
      status(statusBox, "ok", "Formatted email copied.");
    }).catch(function () {
      status(statusBox, "err", "Could not copy the formatted email.");
    });
  }
  function copyEmailText() {
    var statusBox = $("#email-status");
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      status(statusBox, "err", "Text copying is not available in this browser.");
      return;
    }
    navigator.clipboard.writeText(emailText()).then(function () {
      status(statusBox, "ok", "Text fallback copied.");
    }).catch(function () {
      status(statusBox, "err", "Could not copy the text fallback.");
    });
  }
  $("#email-recipient").addEventListener("input", refreshEmailPreview);
  $("#email-subject").addEventListener("input", refreshEmailPreview);
  $("#email-body").addEventListener("input", refreshEmailPreview);
  $("#email-copy-html").addEventListener("click", copyEmailHtml);
  $("#email-copy-text").addEventListener("click", copyEmailText);
  $("#email-open-app").addEventListener("click", function () {
    var recipient = $("#email-recipient").value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(recipient)) {
      status($("#email-status"), "err", "Enter a valid recipient address.");
      return;
    }
    location.href = "mailto:" + encodeURIComponent(recipient).replace("%40", "@") +
      "?subject=" + encodeURIComponent($("#email-subject").value.trim()) +
      "&body=" + encodeURIComponent($("#email-body").value);
  });
  var linkRequest = function (row) {
    return sb.functionCall("admin-onboarding-link", { lead_id: row.id })
      .then(function (result) {
        if (!result || typeof result.setup_url !== "string" || !/^https:\/\//i.test(result.setup_url)) throw new Error("invalid_setup_link");
        return result.setup_url;
      });
  };
  function linkErrorMessage(error) {
    var code = error && (error.code || error.message) || "";
    if (error && (error.status === 404 || /NOT_FOUND|function.*not.*found/i.test(code))) return "The onboarding Edge Function is not deployed at this Supabase project. Deploy admin-onboarding-link and try again.";
    var messages = {
      server_configuration_missing: "The Edge Function is missing server settings. Configure SITE_URL and confirm its Supabase environment variables.",
      invalid_site_url: "SITE_URL must be the public HTTPS address of this website.",
      admin_required: "Your signed-in Supabase user is not listed in public.admins.",
      admin_check_failed: "The function could not check public.admins. Confirm the migration/setup and inspect Edge Function logs.",
      invalid_session: "Your admin session was not accepted by Supabase. Sign out, sign in again, and retry.",
      lead_must_be_approved: "The lead must be approved before onboarding can start.",
      account_exists_not_linked: "A Supabase Auth account already uses this email but is not linked to this lead. Verify the applicant account before proceeding.",
      account_creation_failed: "Supabase Auth could not create the applicant account. Check Auth settings and Edge Function logs.",
      onboarding_lookup_failed: "The onboarding table could not be read. Confirm the onboarding SQL migration was applied to this Supabase project.",
      onboarding_setup_failed: "The applicant account was created but onboarding setup failed. Inspect Edge Function logs before retrying.",
      secure_link_generation_failed: "Supabase Auth could not generate the recovery link. Check Auth redirect URLs include SITE_URL/onboarding/index.html, then inspect Edge Function logs.",
      lead_lookup_failed: "The approved lead could not be loaded. Check the Supabase submissions table and Edge Function logs.",
      lead_email_invalid: "This lead does not have a valid email address."
    };
    if (messages[code]) return messages[code];
    return "Could not create the secure onboarding link" + (error && error.status ? " (HTTP " + error.status + ")" : "") + ". Check the Edge Function deployment and Supabase function logs.";
  }
  function kv(box, obj) {
    Object.keys(obj || {}).forEach(function (k) { var v = obj[k]; if (v === null || v === "" || v === undefined) return;
      var row = el("div", "kv"); row.appendChild(el("dt", "", k.replace(/_/g, " "))); row.appendChild(el("dd", "", typeof v === "object" ? JSON.stringify(v, null, 1) : String(v))); box.appendChild(row); });
  }
  function openSub(r) {
    $("#d-title").textContent = typeLabel(r) + " — " + when(r.created_at);
    var d = $("#d-data"); d.textContent = ""; kv(d, r.data); var c = $("#d-ctx"); c.textContent = ""; kv(c, { page: r.context && r.context.page, display_currency: r.context && r.context.display_currency, source: r.context && r.context.attribution });
    $("#d-status").value = r.status; $("#d-notes").value = r.admin_notes || ""; var m = $("#d-mail");
    if (r.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email)) { m.hidden = false; m.href = "mailto:" + encodeURIComponent(r.email).replace("%40", "@") + "?subject=" + encodeURIComponent("Re: your Lusitânia request"); } else m.hidden = true;

    /* ---- eligibility review: approve / more info / decline / onboarding ---- */
    var elig = $("#d-elig");
    var isEl = r.form_type === "eligibility" && r.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email); elig.hidden = !isEl;
    var leadStatus = r.status;
    function setStatus(s, note) {
      var st = $("#d-st"); status(st, "load", "Saving…");
      var notes = ($("#d-notes").value ? $("#d-notes").value + "\n" : "") + note;
      return sb.rest("PATCH", "submissions?id=eq." + r.id, { prefer: "return=minimal", body: { status: s, admin_notes: notes.slice(0, 5000) } })
        .then(function () { leadStatus = s; $("#d-status").value = s; $("#d-notes").value = notes; status(st, "ok", "Saved."); loadSubs(); loadOverview(); })
        .catch(function (e) { guard(e); status(st, "err", "Could not save."); throw e; });
    }
    $("#d-approve").onclick = function () {
      if (!confirm("Approve this applicant and create a secure, one-time password setup link?")) return;
      var approval = leadStatus === "approved" ? Promise.resolve() : setStatus("approved", "Approved " + new Date().toISOString().slice(0, 10) + ".");
      approval.then(function () { return linkRequest(r); })
        .then(function (url) { openEmailPreview("approved", r, url); })
        .catch(function (error) { status($("#d-st"), "err", "The application status was saved, but the secure setup link could not be created. " + linkErrorMessage(error)); });
    };
    $("#d-moreinfo").onclick = function () {
      setStatus("more_info", "Asked for more information " + new Date().toISOString().slice(0, 10) + ".")
        .then(function () { openEmailPreview("more_info", r, ""); }).catch(function () {});
    };
    $("#d-decline").onclick = function () {
      if (confirm("Mark this application as declined?")) {
        setStatus("declined", "Declined " + new Date().toISOString().slice(0, 10) + ".")
          .then(function () { openEmailPreview("declined", r, ""); }).catch(function () {});
      }
    };
    $("#d-complete-onboarding").onclick = function () {
      if (leadStatus !== "approved") {
        status($("#d-st"), "err", "Approve the applicant before generating a secure onboarding link.");
        return;
      }
      status($("#d-st"), "load", "Creating a secure onboarding link…");
      linkRequest(r).then(function (url) {
        $("#d-st").className = "form-status";
        openEmailPreview("onboarding", r, url);
      }).catch(function (error) {
        status($("#d-st"), "err", linkErrorMessage(error));
      });
    };
    $("#d-save").onclick = function () { var st = $("#d-st"); status(st, "load", "Saving…");
      sb.rest("PATCH", "submissions?id=eq." + r.id, { prefer: "return=minimal", body: { status: $("#d-status").value, admin_notes: $("#d-notes").value.slice(0, 5000) || null } }).then(function () { leadStatus = $("#d-status").value; status(st, "ok", "Saved."); loadSubs(); loadOverview(); }).catch(function (e) { guard(e); status(st, "err", "Could not save."); }); };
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
      rows.forEach(function (r) { out.push([r.created_at, typeLabel(r), r.status, r.name, r.email, r.country, r.context && r.context.page, r.context && r.context.attribution, r.data, r.admin_notes].map(csvCell).join(",")); });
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
