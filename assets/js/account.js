/* LUSITÂNIA — customer accounts (Supabase Auth). Passwords go ONLY to Supabase Auth, never to forms/localStorage. */
(function () {
  "use strict";
  var LUS = window.LUS, sb = LUS.sb, C = LUS.config, $ = LUS.$, $$ = LUS.$$, icon = LUS.icon;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function status(box, kind, msg) {
    box.className = "form-status show " + kind; box.textContent = "";
    var i = el("span", "st-ic"); i.innerHTML = icon(kind === "ok" ? "check" : kind === "load" ? "clock" : "alert"); box.appendChild(i); box.appendChild(el("span", "", msg));
  }
  LUS.showStatus = status;
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function fieldErr(input, msg) {
    var w = input.closest(".field"); if (!w) return; w.classList.toggle("has-err", !!msg);
    var e = $(".err", w); if (!e) { e = el("div", "err"); w.appendChild(e); } e.textContent = msg || ""; input.setAttribute("aria-invalid", msg ? "true" : "false");
  }
  function pwOk(p) { return p.length >= 10 && /[A-Za-z]/.test(p) && /\d/.test(p); }
  var PW_MSG = "Use at least 10 characters, including a letter and a number.";
  function authError(e) {
    var m = String((e && e.message) || "").toLowerCase();
    if (e && (e.status === 429 || /rate|too many/.test(m))) return C.messages.rateLimited;
    if (/not_configured/.test(m)) return C.messages.unavailable;
    if (/invalid login|invalid credentials/.test(m)) return "That email and password do not match. Please try again, or reset your password.";
    if (/not confirmed/.test(m)) return "Please confirm your email address first. Check your inbox for our message, then log in.";
    if (/already|registered/.test(m)) return "An account with this email may already exist. Try logging in, or reset your password.";
    if (/password/.test(m)) return PW_MSG;
    if (e && e.status === 0 || /failed to fetch|network|abort/.test(m)) return C.messages.error;
    return "Something went wrong. Please try again.";
  }
  function setBusy(btn, on) { btn.disabled = on; btn.classList.toggle("loading", on); }

  var authView = $("#auth-view"), dashView = $("#dash-view"), resetView = $("#reset-view");
  if (!authView) return;
  if (!sb.enabled) { var w = $("#cfg-warn"); if (w) w.hidden = false; }

  /* password show/hide */
  $$("[data-pw]").forEach(function (b) {
    b.innerHTML = icon("eye"); var inp = b.parentNode.querySelector("input");
    b.addEventListener("click", function () { var show = inp.type === "password"; inp.type = show ? "text" : "password"; b.innerHTML = icon(show ? "eyeoff" : "eye"); b.setAttribute("aria-label", show ? "Hide password" : "Show password"); b.setAttribute("aria-pressed", show); });
  });

  /* ---- sign up ---- */
  var su = $("#signup-form"), t0 = Date.now();
  su.addEventListener("submit", function (e) {
    e.preventDefault(); var f = su.elements, st = $(".form-status", su), btn = $("[type=submit]", su), bad = false;
    if (f.website_url.value) return;
    ["first_name", "last_name", "email", "country", "password"].forEach(function (k) { fieldErr(f[k], ""); });
    if (!f.first_name.value.trim()) { fieldErr(f.first_name, "This field is required."); bad = true; }
    if (!f.last_name.value.trim()) { fieldErr(f.last_name, "This field is required."); bad = true; }
    if (!EMAIL.test(f.email.value.trim())) { fieldErr(f.email, "Please enter a valid email address."); bad = true; }
    if (!f.country.value) { fieldErr(f.country, "Please choose your country."); bad = true; }
    if (!pwOk(f.password.value)) { fieldErr(f.password, PW_MSG); bad = true; }
    if (!f.consent.checked) { fieldErr(f.consent, "Please confirm to continue."); bad = true; }
    if (bad) { status(st, "err", C.messages.invalid); return; }
    if ((Date.now() - t0) / 1000 < C.backend.minFillSeconds) { status(st, "err", C.messages.spam); return; }
    setBusy(btn, true); status(st, "load", "Creating your account…");
    sb.signUp(f.email.value.trim().toLowerCase(), f.password.value, { first_name: f.first_name.value.trim().slice(0, 80), last_name: f.last_name.value.trim().slice(0, 80), country: f.country.value, retirement_stage: f.retirement_stage.value || null })
      .then(function () {
        f.password.value = ""; LUS.track("account_created");
        if (sb.session()) { showDash(); } else { status(st, "ok", "Almost done. We have sent a confirmation link to your email address. Open it to activate your account, then log in."); su.reset(); f.country.value = LUS.state.country; }
      })
      .catch(function (err) { status(st, "err", authError(err)); })
      .then(function () { setBusy(btn, false); });
  });

  /* ---- log in ---- */
  var li = $("#login-form");
  li.addEventListener("submit", function (e) {
    e.preventDefault(); var f = li.elements, st = $(".form-status", li), btn = $("[type=submit]", li);
    fieldErr(f.email, ""); fieldErr(f.password, "");
    if (!EMAIL.test(f.email.value.trim())) { fieldErr(f.email, "Please enter a valid email address."); return; }
    if (!f.password.value) { fieldErr(f.password, "Please enter your password."); return; }
    setBusy(btn, true); status(st, "load", "Logging in…");
    sb.signIn(f.email.value.trim().toLowerCase(), f.password.value)
      .then(function () { f.password.value = ""; showDash(); })
      .catch(function (err) { status(st, "err", authError(err)); })
      .then(function () { setBusy(btn, false); });
  });

  /* ---- recover ---- */
  var rc = $("#recover-form");
  rc.addEventListener("submit", function (e) {
    e.preventDefault(); var f = rc.elements, st = $(".form-status", rc), btn = $("[type=submit]", rc); fieldErr(f.email, "");
    if (!EMAIL.test(f.email.value.trim())) { fieldErr(f.email, "Please enter a valid email address."); return; }
    setBusy(btn, true); status(st, "load", "Sending…");
    sb.recover(f.email.value.trim().toLowerCase())
      .then(function () { status(st, "ok", "If an account exists for that email, a password reset link is on its way. It may take a few minutes to arrive."); })
      .catch(function (err) { status(st, "err", authError(err)); })
      .then(function () { setBusy(btn, false); });
  });

  /* ---- email-link landing (confirmation / password reset) ---- */
  var recoveryToken = null;
  (function handleHash() {
    if (!location.hash) return; var h = location.hash.slice(1);
    if (!/access_token=|error_description=/.test(h)) return;
    var p = new URLSearchParams(h); history.replaceState(null, "", location.pathname + location.search);
    if (p.get("error_description")) { var st = $(".form-status", li); status(st, "err", "That link is invalid or has expired. Please request a new one."); return; }
    var tok = p.get("access_token");
    if (p.get("type") === "recovery") { recoveryToken = tok; authView.hidden = true; resetView.hidden = false; return; }
    sb.getUser(tok).then(function (u) { sb.setSession({ access_token: tok, refresh_token: p.get("refresh_token"), expires_in: +p.get("expires_in") || 3600, expires_at: +p.get("expires_at") || 0, user: u }); showDash(); });
  })();
  var rs = $("#reset-form");
  rs.addEventListener("submit", function (e) {
    e.preventDefault(); var f = rs.elements, st = $(".form-status", rs), btn = $("[type=submit]", rs); fieldErr(f.password, ""); fieldErr(f.password2, "");
    if (!pwOk(f.password.value)) { fieldErr(f.password, PW_MSG); return; }
    if (f.password.value !== f.password2.value) { fieldErr(f.password2, "The passwords do not match."); return; }
    setBusy(btn, true); status(st, "load", "Saving…");
    sb.updatePassword(f.password.value, recoveryToken)
      .then(function () { f.password.value = f.password2.value = ""; resetView.hidden = true; authView.hidden = false; $("#t-login").click(); status($(".form-status", li), "ok", "Your password has been updated. Please log in with your new password."); })
      .catch(function (err) { status(st, "err", authError(err)); })
      .then(function () { setBusy(btn, false); });
  });

  /* ---- dashboard ---- */
  var cur = null;
  function fmt(v, cc) { try { return new Intl.NumberFormat("en-US", { style: "currency", currency: cc, maximumFractionDigits: 0 }).format(v); } catch (e) { return cc + " " + Math.round(v); } }
  function showDash() {
    var s = sb.session(); if (!s || !s.user) return;
    authView.hidden = true; resetView.hidden = true; dashView.hidden = false; $("[data-dash-email]").textContent = s.user.email || "";
    var pf = $("#profile-form"); pf.elements.country.value = LUS.state.country;
    sb.rest("GET", "profiles?select=*&id=eq." + encodeURIComponent(s.user.id)).then(function (r) {
      cur = (r && r[0]) || {}; $("[data-dash-name]").textContent = cur.first_name ? cur.first_name + " " + (cur.last_name || "") : "Your account";
      var f = pf.elements; f.first_name.value = cur.first_name || ""; f.last_name.value = cur.last_name || ""; if (cur.country) f.country.value = cur.country; f.retirement_stage.value = cur.retirement_stage || "";
      var cs = f.currency; cs.innerHTML = Object.keys(LUS.state.rates).sort().map(function (k) { return '<option value="' + k + '">' + k + "</option>"; }).join(""); cs.value = cur.currency && LUS.state.rates[cur.currency] ? cur.currency : LUS.state.currency;
    }).catch(function () { sb.clear(); location.reload(); });
    loadPlans();
  }
  function loadPlans() {
    var box = $("#plans"); box.textContent = "";
    sb.rest("GET", "saved_plans?select=*&order=created_at.desc&limit=50").then(function (rows) {
      if (!rows || !rows.length) { box.appendChild(el("p", "small", "No saved plans yet. Use the retirement calculator and choose “Save this plan”.")); return; }
      rows.forEach(function (p) {
        var row = el("div", "plan"), info = el("div", "plan-i");
        info.appendChild(el("b", "", p.name));
        info.appendChild(el("span", "small", "Illustrative balance at retirement " + fmt(p.result.final, p.currency) + " · saved " + new Date(p.created_at).toLocaleDateString()));
        var b1 = el("button", "btn btn-outline btn-sm", "Open"), b2 = el("button", "btn btn-ghost btn-sm", "Delete"); b1.type = b2.type = "button";
        b1.addEventListener("click", function () { try { sessionStorage.setItem("lus_load_plan", JSON.stringify({ currency: p.currency, inputs: p.inputs })); } catch (e) {} location.href = "planning.html#calculator"; });
        b2.addEventListener("click", function () { if (confirm("Delete this saved plan?")) sb.rest("DELETE", "saved_plans?id=eq." + encodeURIComponent(p.id), { prefer: "return=minimal" }).then(loadPlans); });
        var act = el("div", "plan-a"); act.appendChild(b1); act.appendChild(b2); row.appendChild(info); row.appendChild(act); box.appendChild(row);
      });
    }).catch(function () { box.appendChild(el("p", "small", "Saved plans are temporarily unavailable.")); });
  }
  var pf = $("#profile-form");
  pf.addEventListener("submit", function (e) {
    e.preventDefault(); var f = pf.elements, st = $(".form-status", pf), btn = $("[type=submit]", pf), s = sb.session();
    if (!f.first_name.value.trim() || !f.last_name.value.trim()) { status(st, "err", C.messages.invalid); return; }
    setBusy(btn, true); status(st, "load", "Saving…");
    sb.rest("PATCH", "profiles?id=eq." + encodeURIComponent(s.user.id), { prefer: "return=minimal", body: { first_name: f.first_name.value.trim().slice(0, 80), last_name: f.last_name.value.trim().slice(0, 80), country: f.country.value || null, currency: f.currency.value, retirement_stage: f.retirement_stage.value || null } })
      .then(function () { status(st, "ok", "Your profile has been saved."); $("[data-dash-name]").textContent = f.first_name.value.trim() + " " + f.last_name.value.trim(); if (f.country.value) LUS.setCountry(f.country.value, f.currency.value); })
      .catch(function () { status(st, "err", C.messages.error); })
      .then(function () { setBusy(btn, false); });
  });
  $$("[data-signout]").forEach(function (b) { b.addEventListener("click", function () { sb.signOut().then(function () { location.href = "account.html#login"; location.reload(); }); }); });

  if (!recoveryToken && sb.session() && sb.session().user) { sb.ensure().then(function (s) { if (s) showDash(); else { /* session expired */ } }); }
})();
