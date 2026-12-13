/* LUSITÂNIA — feature modules: portfolios, fees, FAQ, assistant, calculator, branch/location. */
window.LUS_MODULES = function (LUS) {
  "use strict";
  var C = LUS.config, $ = LUS.$, $$ = LUS.$$, esc = LUS.esc, icon = LUS.icon, S = LUS.state;
  var PALETTE = ["#0F3D2E", "#1F7A5A", "#C9A24B", "#8FB9A3", "#E6D3A3"];
  function pf(id) { return C.portfolios.filter(function (p) { return p.id === id; })[0]; }
  function money(usd, extra) { return '<span class="money" data-money="' + usd + '"' + (extra || "") + ">$" + Number(usd).toLocaleString("en-US") + "</span>"; }
  function qs(k) { try { return new URLSearchParams(location.search).get(k); } catch (e) { return null; } }

  /* ---------- risk dots ---------- */
  function risk(p) {
    var d = ""; for (var i = 1; i <= 5; i++) d += '<i class="' + (i <= p.riskLevel ? "on" : "") + '"></i>';
    return '<span class="risk" title="Risk classification: ' + esc(p.risk) + '"><span class="dots" aria-hidden="true">' + d + '</span><span><span class="sr">Risk level </span>' + esc(p.risk) + "</span></span>";
  }
  /* ---------- donut ---------- */
  function donut(p) {
    var cum = 0, segs = p.allocation.map(function (a, i) {
      var s = '<circle r="15.9155" cx="21" cy="21" fill="none" stroke="' + PALETTE[i % PALETTE.length] + '" stroke-width="6" stroke-dasharray="' + a.pct + " " + (100 - a.pct) + '" stroke-dashoffset="' + (25 - cum) + '"/>'; cum += a.pct; return s; }).join("");
    var tot = p.allocation.reduce(function (s, a) { return s + a.pct; }, 0);
    var legend = p.allocation.map(function (a, i) { return '<li><i style="background:' + PALETTE[i % PALETTE.length] + '"></i><span>' + esc(a.label) + "</span><b>" + a.pct + "%</b></li>"; }).join("");
    return '<div class="alloc"><svg viewBox="0 0 42 42" role="img" aria-label="Target allocation for ' + esc(p.short) + ' totalling ' + tot + ' percent"><circle r="15.9155" cx="21" cy="21" fill="none" stroke="#EDE6D3" stroke-width="6"/>' + segs + '</svg><ul class="legend">' + legend + "</ul></div>";
  }

  /* ---------- portfolio cards ---------- */
  function cards(el) {
    var onInv = /investments\.html$/.test(location.pathname) || document.body.dataset.page === "investments";
    el.innerHTML = C.portfolios.map(function (p) {
      var learn = onInv ? '<button type="button" class="btn btn-outline btn-sm" data-open="' + p.id + '">Learn More</button>' : '<a class="btn btn-outline btn-sm" href="investments.html?p=' + p.id + '#' + p.id + '" data-track="portfolio_learn_more">Learn More</a>';
      var explore = onInv ? '<button type="button" class="btn btn-gold btn-sm" data-explore="' + p.id + '">Choose This Portfolio</button>' : '<a class="btn btn-gold btn-sm" href="get-started.html?p=' + p.id + '" data-track="portfolio_explore">Choose This Portfolio</a>';
      return '<article class="card pf-card reveal"><div class="pf-top"><span class="pf-ic">' + icon(p.icon) + '</span><h3>' + esc(p.name) + "</h3>" + risk(p) + '</div><div class="pf-img" data-bg-image="' + esc(p.image) + '" role="img" aria-label="' + esc(p.name) + '"></div><div class="pf-body">' + "<p>" + esc(p.purpose) + '</p><dl class="mini"><div><dt>Objective</dt><dd>' + esc(p.objective) + "</dd></div><div><dt>Minimum</dt><dd>" + money(p.minUsd) + '</dd></div><div><dt>Horizon</dt><dd>' + esc(p.horizon) + '</dd></div></dl><div class="btn-row">' + learn + explore + "</div></div></article>";
    }).join("");
  }

  /* ---------- portfolio detail panels (investments.html) ---------- */
  function details(el) {
    el.innerHTML = C.portfolios.map(function (p) {
      return '<section class="pf-detail card" id="' + p.id + '" data-pf="' + p.id + '"><button class="pf-head" type="button" aria-expanded="false" aria-controls="pf-' + p.id + '"><span class="pf-ic">' + icon(p.icon) + "</span><span class=\"pf-t\"><b>" + esc(p.name) + "</b><small>" + esc(p.purpose) + "</small></span>" + risk(p) + icon("down", "chev") + '</button>' +
        '<div class="pf-panel" id="pf-' + p.id + '" hidden><div class="pf-grid"><div class="pf-img big" data-bg-image="' + esc(p.image) + '" role="img" aria-label="Scene for ' + esc(p.short) + '"></div><div>' +
        "<h4>Investment objective</h4><p>" + esc(p.objective) + "</p><h4>Target investor</h4><p>" + esc(p.audience) + "</p><h4>Risk classification</h4><p>" + esc(p.risk) + ". " + esc(p.riskNote) + "</p><h4>Investment horizon</h4><p>" + esc(p.horizon) + "</p></div></div>" +
        '<div class="pf-grid pf-grid2"><div><h4>Target allocation</h4>' + donut(p) + '<p class="small">' + esc(C.allocationNote) + '</p></div><div><h4>Key terms</h4><table class="tbl"><tbody>' +
        "<tr><th>Minimum investment</th><td>" + money(p.minUsd) + "</td></tr><tr><th>Management fee</th><td>" + p.mgmtFeePct.toFixed(2) + "% per year</td></tr><tr><th>Other fees</th><td>" + esc(p.otherFees) + "</td></tr><tr><th>Withdrawal terms</th><td>" + esc(p.withdrawal) + "</td></tr><tr><th>Liquidity</th><td>" + esc(p.liquidity) + "</td></tr></tbody></table></div></div>" +
        "<h4>Investment restrictions &amp; eligibility</h4><ul class=\"checks\">" + p.restrictions.map(function (r) { return "<li>" + icon("check", "ic-sm") + esc(r) + "</li>"; }).join("") + "</ul>" +
        '<div class="note warn">' + icon("alert", "ic-sm") + "<p>" + esc(C.messages.riskShort) + "</p></div>" +
        '<div class="btn-row"><button type="button" class="btn btn-gold" data-explore="' + p.id + '">Choose this portfolio</button><a class="btn btn-outline" href="legal.html#risk">Read the risk disclosure</a></div></div></section>';
    }).join("");
    function toggle(sec, open) {
      var head = $(".pf-head", sec), panel = $(".pf-panel", sec); var o = open == null ? head.getAttribute("aria-expanded") !== "true" : open;
      head.setAttribute("aria-expanded", o); panel.hidden = !o; sec.classList.toggle("open", o);
      if (o) { LUS.track("portfolio_view", { portfolio: sec.dataset.pf }); LUS.applyMoney(sec); }
    }
    el.addEventListener("click", function (e) { var h = e.target.closest(".pf-head"); if (h) toggle(h.closest(".pf-detail")); });
    document.addEventListener("click", function (e) {
      var o = e.target.closest("[data-open]"); if (o) { var s = document.getElementById(o.dataset.open); toggle(s, true); s.scrollIntoView({ behavior: "smooth", block: "start" }); }
      var x = e.target.closest("[data-explore]"); if (x) { LUS.track("cta_inquiry_click", { portfolio: x.dataset.explore }); location.href = "get-started.html?p=" + encodeURIComponent(x.dataset.explore); }
    });
    var want = qs("p") || (location.hash && pf(location.hash.slice(1)) ? location.hash.slice(1) : null);
    if (want && pf(want)) { var sec = document.getElementById(want); toggle(sec, true); setTimeout(function () { sec.scrollIntoView(); }, 80); if (qs("explore")) { var sel2 = $("[data-portfolio-select]"); if (sel2) sel2.value = want; } }
  }
  $$("[data-portfolio-select]").forEach(function (s) { s.innerHTML = '<option value="">Select a portfolio (optional)</option>' + C.portfolios.map(function (p) { return '<option value="' + p.id + '">' + esc(p.short) + "</option>"; }).join("") + '<option value="not_sure">Not sure yet</option>'; });
  (function () { var w = qs("p"), s = $("[data-portfolio-select]"); if (w && s && s.querySelector('option[value="' + w.replace(/[^a-z-]/g, "") + '"]')) s.value = w.replace(/[^a-z-]/g, ""); })();
  $$("[data-portfolio-cards]").forEach(cards);
  $$("[data-portfolio-details]").forEach(details);

  /* ---------- crypto guidance card and page ---------- */
  $$("[data-crypto-guidance]").forEach(function (el) {
    var T = C.crypto;
    el.innerHTML = '<article class="card reveal"><span class="ic-wrap">' + icon("shield") + '</span><h3>' + esc(T.cardTitle) + '</h3><p>' + esc(T.cardBody) + '</p><a class="btn btn-outline btn-sm" href="crypto.html">' + esc(T.exploreLabel) + "</a></article>";
  });
  $$("[data-loan-guidance]").forEach(function (el) {
    var T = C.loans;
    el.innerHTML = '<article class="card reveal"><span class="ic-wrap">' + icon("coins") + '</span><h3>' + esc(T.cardTitle) + '</h3><p>' + esc(T.cardBody) + '</p><a class="btn btn-outline btn-sm" href="loans.html">' + esc(T.exploreLabel) + "</a></article>";
  });
  $$("[data-crypto-content]").forEach(function (el) {
    var T = C.crypto;
    document.title = T.pageTitle + " — " + C.brand.short;
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = T.pageDescription;
    el.innerHTML = '<div class="head"><span class="eyebrow">' + esc(T.pageTitle) + '</span><h1>' + esc(T.pageTitle) + '</h1><p class="lead">' + esc(T.intro) + '</p></div>' +
      '<div class="note warn"><span data-icon="alert"></span><p><strong>' + esc(T.highRisk) + '</strong></p></div>' +
      '<div class="grid g2 crypto-risks">' + T.riskItems.map(function (item) { return '<article class="card"><h2>' + esc(item.title) + '</h2><p>' + esc(item.body) + '</p></article>'; }).join("") + '</div>' +
      '<section class="section"><div class="head"><h2>' + esc(T.investmentTitle) + '</h2><p class="lead">' + esc(T.investmentIntro) + '</p></div>' +
      '<div class="grid g3 crypto-risks">' + T.investmentItems.map(function (item) { return '<article class="card"><h3>' + esc(item.title) + '</h3><p>' + esc(item.body) + '</p></article>'; }).join("") + '</div>' +
      '<p class="small">' + esc(T.investmentDisclaimer) + '</p></section>' +
      '<div class="crypto-art-wrap" data-crypto-art-wrap hidden><img alt="" data-crypto-art><p class="small" data-crypto-image-note></p></div>' +
      '<section class="section crypto-form-section"><div class="container"><div class="head"><h2>' + esc(T.formTitle) + '</h2><p>' + esc(T.formIntro) + '</p></div>' +
      '<form class="form-card" id="crypto-interest-form" novalidate><input class="hp" type="text" name="website_url" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<div class="field"><label for="crypto-name">' + esc(T.nameLabel) + '</label><input id="crypto-name" name="name" type="text" required maxlength="100" autocomplete="name"></div>' +
      '<div class="field"><label for="crypto-email">' + esc(T.emailLabel) + '</label><input id="crypto-email" name="email" type="email" required maxlength="254" autocomplete="email"></div>' +
      '<div class="field"><label for="crypto-country">' + esc(T.countryLabel) + '</label><select id="crypto-country" name="country" data-crypto-country required></select></div>' +
      '<div class="field"><label for="crypto-question">' + esc(T.questionLabel) + '</label><select id="crypto-question" name="question_interest" required><option value="">' + esc(T.questionPlaceholder) + '</option>' +
      T.questionOptions.map(function (option) { return '<option value="' + esc(option.value) + '">' + esc(option.label) + '</option>'; }).join("") + '</select></div>' +
      '<button class="btn btn-gold btn-block" type="submit">' + esc(T.submitLabel) + '</button><div class="form-status" role="status" aria-live="polite"></div></form></div></section>';
    var artWrap = $("[data-crypto-art-wrap]", el);
    fetch(T.image, { method: "HEAD", cache: "no-store" }).then(function (response) {
      if (!response.ok) return;
      $("[data-crypto-art]", artWrap).src = T.image;
      $("[data-crypto-image-note]", artWrap).textContent = T.imageNote;
      artWrap.hidden = false;
    }).catch(function () { artWrap.hidden = true; });
  });
  $$("[data-loan-content]").forEach(function (el) {
    var T = C.loans;
    document.title = T.pageTitle + " — " + C.brand.short;
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = T.pageDescription;
    function options(items) {
      return items.map(function (item) { return '<option value="' + esc(item) + '">' + esc(item) + '</option>'; }).join("");
    }
    el.innerHTML = '<div class="head"><span class="eyebrow">' + esc(T.pageTitle) + '</span><h1>' + esc(T.pageTitle) + '</h1><p class="lead">' + esc(T.intro) + '</p></div>' +
      '<div class="note warn"><span data-icon="alert"></span><p>' + esc(T.notice) + '</p></div>' +
      '<section class="section"><div class="head"><h2>' + esc(T.formTitle) + '</h2><p>' + esc(T.formIntro) + '</p></div>' +
      '<form class="form-card" id="loan-interest-form" data-form="contact_request" novalidate>' +
      '<input class="hp" type="text" name="website_url" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<input type="hidden" name="inquiry_type" value="loan">' +
      '<div class="field"><label for="loan-name">' + esc(T.nameLabel) + '</label><input id="loan-name" name="full_name" type="text" required maxlength="100" autocomplete="name"></div>' +
      '<div class="field"><label for="loan-email">' + esc(T.emailLabel) + '</label><input id="loan-email" name="email" type="email" required maxlength="254" autocomplete="email"></div>' +
      '<div class="field"><label for="loan-country">' + esc(T.countryLabel) + '</label><select id="loan-country" name="country" data-country-select required></select></div>' +
      '<div class="field"><label for="loan-type">' + esc(T.loanTypeLabel) + '</label><select id="loan-type" name="loan_type" required><option value="">Select</option>' + options(T.loanTypeOptions) + '</select></div>' +
      '<div class="field"><label for="loan-purpose">' + esc(T.purposeLabel) + '</label><select id="loan-purpose" name="loan_purpose" required><option value="">Select</option>' + options(T.purposeOptions) + '</select></div>' +
      '<div class="field"><label for="loan-amount">' + esc(T.amountLabel) + '</label><select id="loan-amount" name="amount_range"><option value="">Select</option>' + options(T.amountOptions) + '</select></div>' +
      '<div class="field"><label for="loan-term">' + esc(T.termLabel) + '</label><select id="loan-term" name="term_preference"><option value="">Select</option>' + options(T.termOptions) + '</select></div>' +
      '<div class="field"><label for="loan-timeline">' + esc(T.timelineLabel) + '</label><select id="loan-timeline" name="timeline" required><option value="">Select</option>' + options(T.timelineOptions) + '</select></div>' +
      '<div class="field"><label for="loan-compare">' + esc(T.compareLabel) + '</label><select id="loan-compare" name="comparison_priority"><option value="">Select</option>' + options(T.compareOptions) + '</select></div>' +
      '<p class="small">' + esc(T.privacyNote) + '</p>' +
      '<label class="check"><input type="checkbox" name="consent" required><span>' + esc(T.consentLabel) + ' <a href="legal.html#privacy" target="_blank" rel="noopener">Privacy Policy</a>.</span></label>' +
      '<button class="btn btn-gold btn-block" type="submit">' + esc(T.submitLabel) + '</button><div class="form-status" role="status" aria-live="polite"></div></form></section>';
  });

  /* ---------- fees ---------- */
  $$("[data-fees]").forEach(function (el) {
    var F = C.fees, ex = F.example, p = pf(ex.portfolioId), annual = ex.balanceUsd * p.mgmtFeePct / 100;
    el.innerHTML = '<div class="fee-grid">' + F.items.map(function (f) {
      var val = f.usd !== null ? (f.usd === 0 ? money(0) + " <small>target</small>" : money(f.usd)) : esc(f.text);
      return '<div class="card fee reveal"><span class="ic-wrap">' + icon(f.icon) + "</span><h3>" + esc(f.label) + '</h3><p class="fee-v">' + val + "</p><p>" + esc(f.note) + "</p></div>";
    }).join("") + "</div>" +
      '<div class="card fee-table reveal"><h3>Fees and minimums by portfolio</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Portfolio</th><th>Minimum investment</th><th>Management fee (per year)</th></tr></thead><tbody>' +
      C.portfolios.map(function (q) { return "<tr><th>" + esc(q.short) + "</th><td>" + money(q.minUsd) + "</td><td>" + q.mgmtFeePct.toFixed(2) + "%</td></tr>"; }).join("") + "</tbody></table></div>" +
      '<div class="fee-ex"><h4>How a fee works — a hypothetical example</h4><p>If a balance of ' + money(ex.balanceUsd) + " were held in " + esc(p.short) + " at a " + p.mgmtFeePct.toFixed(2) + "% annual management fee, the fee would be about " + money(Math.round(annual)) + " per year, or roughly " + money(Math.round(annual / 12)) + " per month. This is a hypothetical calculation to explain the concept, not a quote.</p></div>" +
      '<p class="small">' + esc(F.status) + " " + esc(F.promise) + "</p></div>";
  });

  /* ---------- FAQ accordion ---------- */
  function tokens(t) { return String(t).replace(/\{\{usd:(\d+(?:\.\d+)?)\}\}/g, function (_, n) { return '<span data-money="' + n + '">$' + n + "</span>"; }); }
  $$("[data-faq]").forEach(function (el) {
    var lim = parseInt(el.dataset.limit, 10) || C.faq.length;
    el.innerHTML = C.faq.slice(0, lim).map(function (f) { return '<details class="faq-i"><summary>' + esc(f.q) + icon("down", "chev") + "</summary><div class=\"faq-a\"><p>" + tokens(esc(f.a)) + "</p></div></details>"; }).join("");
  });

  /* ---------- assistant: floating popup (fades in/out on every page load) ---------- */
  function mountAssistant(el) {
    el.innerHTML = '<div class="asst-log" role="log" aria-live="polite" aria-label="Conversation"></div><div class="asst-chips" aria-label="Suggested questions"></div>' +
      '<form class="asst-in" autocomplete="off"><label class="sr" for="asst-q">Type a question</label><input id="asst-q" type="text" maxlength="120" placeholder="Type a question, e.g. fees"><button class="btn btn-gold btn-sm" type="submit" aria-label="Ask">' + icon("send", "ic-sm") + "</button></form>";
    var log = $(".asst-log", el), chips = $(".asst-chips", el), inp = $("input", el);
    function add(who, html) { var d = document.createElement("div"); d.className = "msg " + who; d.innerHTML = html; log.appendChild(d); LUS.applyMoney(d); log.scrollTop = log.scrollHeight; }
    function answer(f) {
      add("bot", "<p>" + tokens(esc(f.a)) + '</p><p class="more">More help? <a href="support.html#human">Message our team</a>.</p>');
      LUS.track("assistant_question", { id: f.id });
    }
    function ask(q) {
      var t = q.toLowerCase().replace(/[^a-z0-9 ]/g, " "), best = null, bs = 0;
      C.faq.forEach(function (f) { var s = 0; f.keywords.forEach(function (k) { if (t.indexOf(k) > -1) s += k.length > 3 ? 2 : 1; }); if (f.q.toLowerCase() === q.toLowerCase()) s += 10; if (s > bs) { bs = s; best = f; } });
      add("me", "<p>" + esc(q) + "</p>");
      if (best) answer(best); else add("bot", '<p>I don’t have an answer for that. Try a suggested question or <a href="support.html#human">message our team</a>.</p>');
    }
    add("bot", "<p>Hi! I’m an automated assistant with ready-made answers. Pick a question below.</p>");
    C.faq.forEach(function (f) { var b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = f.q; b.addEventListener("click", function () { ask(f.q); }); chips.appendChild(b); });
    $("form", el).addEventListener("submit", function (e) { e.preventDefault(); var v = inp.value.trim(); if (v) { ask(v); inp.value = ""; } });
  }
  (function popup() {
    if (document.body.classList.contains("admin") || document.body.dataset.page === "admin") return;
    var root = document.createElement("div"); root.className = "asst-pop";
    root.innerHTML = '<div class="asst-bubble" role="status"><b>Lusitânia FAQ Assistant</b><span>Questions? Tap the chat button.</span></div>' +
      '<div class="asst-panel" role="dialog" aria-label="Lusitânia FAQ Assistant" hidden><div class="asst-head"><span class="asst-av">' + icon("compass") + '</span><div><b>Lusitânia FAQ Assistant</b><small>Automated · predefined answers</small></div><button type="button" class="asst-x" aria-label="Close assistant">' + icon("x") + '</button></div><div class="asst-body"></div></div>' +
      '<button type="button" class="asst-fab" aria-label="Open FAQ assistant" aria-expanded="false">' + icon("chat") + "</button>";
    document.body.appendChild(root);
    var bub = $(".asst-bubble", root), panel = $(".asst-panel", root), fab = $(".asst-fab", root), mounted = false, opened = false, t1, t2, t3;
    function hideBubble() { bub.classList.remove("show"); }
    function open() {
      opened = true; clearTimeout(t1); clearTimeout(t2); hideBubble();
      if (!mounted) { mountAssistant($(".asst-body", root)); mounted = true; }
      panel.hidden = false; requestAnimationFrame(function () { panel.classList.add("show"); }); fab.setAttribute("aria-expanded", "true");
    }
    function close() { panel.classList.remove("show"); fab.setAttribute("aria-expanded", "false"); clearTimeout(t3); t3 = setTimeout(function () { panel.hidden = true; }, 260); }
    fab.addEventListener("click", function () { if (panel.classList.contains("show")) close(); else open(); });
    $(".asst-x", root).addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && panel.classList.contains("show")) close(); });
    t1 = setTimeout(function () { if (!opened) bub.classList.add("show"); }, 1200);   // fades in on each page load
    t2 = setTimeout(hideBubble, 7000);                                                   // fades out by itself
  })();

  /* ---------- calculator ---------- */
  LUS.calcProject = function (o) {
    var years = Math.max(0, Math.round(o.retire - o.age)), months = years * 12, r = o.growthPct / 100 / 12;
    var mEq = o.freq === "weekly" ? o.contrib * 52 / 12 : o.contrib, bal = o.savings, contributed = o.savings, series = [{ year: 0, age: o.age, balance: bal, contributed: contributed }], contribTotal = 0;
    for (var m = 1; m <= months; m++) {
      bal = bal * (1 + r) + mEq; contributed += mEq; contribTotal += mEq;
      if (m % 12 === 0) { bal += o.annual; contributed += o.annual; contribTotal += o.annual; series.push({ year: m / 12, age: o.age + m / 12, balance: bal, contributed: contributed }); }
    }
    return { years: years, series: series, final: bal, contributions: contribTotal, start: o.savings, growth: bal - o.savings - contribTotal };
  };
  $$("[data-calculator]").forEach(function (root) {
    var compact = root.dataset.mode === "compact", D = C.calculator, dirty = false, used = false, prevCur = S.currency, last = null;
    function fld(id, label, attrs, extra) { return '<div class="field"><label for="c-' + id + '">' + label + '</label><input id="c-' + id + '" name="' + id + '" type="number" inputmode="decimal" ' + attrs + ">" + (extra || "") + "</div>"; }
    root.innerHTML = '<div class="calc"><form class="calc-form" novalidate aria-label="Retirement calculator inputs"><div class="calc-grid">' +
      fld("age", "Current age", 'min="18" max="100" step="1"') + fld("retire", "Planned retirement age", 'min="19" max="100" step="1"') +
      fld("savings", 'Current savings (<span data-cur>USD</span>)', 'min="0" step="any"') +
      '<div class="field"><label for="c-contrib">Contribution (<span data-cur>USD</span>)</label><div class="inline"><input id="c-contrib" name="contrib" type="number" inputmode="decimal" min="0" step="any"><div class="seg" role="radiogroup" aria-label="Contribution frequency"><label><input type="radio" name="freq" value="weekly"><span>Weekly</span></label><label><input type="radio" name="freq" value="monthly" checked><span>Monthly</span></label></div></div></div>' +
      (compact ? "" : fld("annual", 'Optional annual contribution (<span data-cur>USD</span>)', 'min="0" step="any"')) +
      fld("growth", "Estimated annual growth rate (%)", 'min="0" max="20" step="0.1"', '<small class="hint">An assumption, not a promise. Try several rates.</small>') +
      (compact ? "" : fld("target", 'Retirement savings target (<span data-cur>USD</span>)', 'min="0" step="any"')) +
      "</div></form>" +
      '<div class="calc-out" aria-live="polite"><div class="calc-err" hidden></div><div class="calc-main"><span class="lbl">Illustrative projected balance at retirement</span><b class="big" data-o="final"></b><span class="sub" data-o="years"></span></div>' +
      '<dl class="calc-stats"><div><dt>Starting savings</dt><dd data-o="start"></dd></div><div><dt>Total projected contributions</dt><dd data-o="contrib"></dd></div><div><dt>Illustrative growth</dt><dd data-o="growth"></dd></div></dl>' +
      '<div class="meter"><div class="meter-top"><span>Progress toward target <b data-o="target"></b></span><b data-o="pct"></b></div><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="Percentage of target reached"><i data-o="bar"></i></div><p class="small" data-o="remain"></p></div>' +
      '<div class="stack full-only"><div class="stack-bar" aria-hidden="true"><i class="s1"></i><i class="s2"></i><i class="s3"></i></div><ul class="legend inline"><li><i class="s1"></i>Starting savings <b data-o="p1"></b></li><li><i class="s2"></i>Your contributions <b data-o="p2"></b></li><li><i class="s3"></i>Illustrative growth <b data-o="p3"></b></li></ul></div>' +
      '<div class="chart-wrap full-only"><div class="chart" data-o="chart"></div><div class="tip" hidden></div><ul class="legend inline"><li><i class="l1"></i>Projected balance</li><li><i class="l2"></i>Savings + contributions</li><li class="tgt-l"><i class="l3"></i>Target</li></ul></div>' +
      '<p class="disclaimer">' + icon("info", "ic-sm") + " " + esc(C.messages.calcDisclaimer) + " Assumes monthly compounding and a constant growth rate; ignores fees, taxes and inflation.</p>" +
      (compact ? '<a class="btn btn-gold" href="planning.html#calculator" data-track="cta_open_planner">Open the full planner ' + icon("arrow", "ic-sm") + "</a>" : "") + "</div></div>";
    var f = $("form", root), out = function (k) { return $('[data-o="' + k + '"]', root); };
    function seed() {
      var r = function (u) { return Math.round(LUS.convert(u)); };
      f.age.value = D.age; f.retire.value = D.retireAge; f.savings.value = r(D.savingsUsd); f.contrib.value = r(D.contributionUsd);
      if (f.annual) f.annual.value = r(D.annualUsd); f.growth.value = D.growthPct; if (f.target) f.target.value = r(D.targetUsd);
      f.freq.value = D.frequency; $$('input[name=freq]', f).forEach(function (x) { x.checked = x.value === D.frequency; });
    }
    function read() {
      var n = function (el, d) { var v = parseFloat(el && el.value); return isNaN(v) ? d : v; };
      return { age: n(f.age, NaN), retire: n(f.retire, NaN), savings: n(f.savings, 0), contrib: n(f.contrib, 0), freq: $("input[name=freq]:checked", f).value, annual: n(f.annual, 0), growthPct: n(f.growth, 0), target: f.target ? n(f.target, 0) : LUS.convert(D.targetUsd) };
    }
    function fm(v, o) { return LUS.formatInCurrency(v, o); }
    function render() {
      $$("[data-cur]", root).forEach(function (e) { e.textContent = S.currency; });
      var o = read(), err = $(".calc-err", root), msg = "";
      if (isNaN(o.age) || isNaN(o.retire)) msg = "Please enter your current age and planned retirement age.";
      else if (o.age < 18 || o.age > 100 || o.retire > 100) msg = "Please enter ages between 18 and 100.";
      else if (o.retire <= o.age) msg = "Your planned retirement age must be later than your current age.";
      else if (o.savings < 0 || o.contrib < 0 || o.annual < 0 || o.growthPct < 0 || o.growthPct > 20 || o.target < 0) msg = "Please use zero or positive amounts, and a growth rate between 0% and 20%.";
      err.hidden = !msg; err.textContent = msg; root.classList.toggle("has-error", !!msg);
      if (msg) { last = null; return; }
      var p = LUS.calcProject(o); last = { inputs: o, result: p };
      out("final").textContent = fm(p.final); out("years").textContent = "in " + p.years + (p.years === 1 ? " year" : " years") + " (age " + o.retire + ")";
      out("start").textContent = fm(p.start); out("contrib").textContent = fm(p.contributions); out("growth").textContent = fm(p.growth);
      var tgt = o.target, pct = tgt > 0 ? p.final / tgt * 100 : 0;
      out("target").textContent = tgt > 0 ? "(" + fm(tgt) + ")" : ""; out("pct").textContent = tgt > 0 ? pct.toFixed(1) + "%" : "n/a";
      var bar = out("bar"); bar.style.width = Math.min(100, pct) + "%"; bar.parentNode.setAttribute("aria-valuenow", Math.min(100, Math.round(pct)));
      out("remain").textContent = tgt <= 0 ? "Enter a target to see how your projection compares." : (p.final >= tgt ? "On these assumptions the illustration reaches your target, exceeding it by " + fm(p.final - tgt) + "." : "On these assumptions the illustration falls short of your target by " + fm(tgt - p.final) + ".");
      if (!compact) {
        var tot = p.final || 1, a = Math.max(0, p.start / tot * 100), b = Math.max(0, p.contributions / tot * 100), c = Math.max(0, p.growth / tot * 100);
        var bars = $$(".stack-bar i", root); bars[0].style.width = a + "%"; bars[1].style.width = b + "%"; bars[2].style.width = c + "%";
        out("p1").textContent = a.toFixed(0) + "%"; out("p2").textContent = b.toFixed(0) + "%"; out("p3").textContent = c.toFixed(0) + "%";
        chart(p, tgt);
      }
    }
    function chart(p, tgt) {
      var W = 720, H = 320, m = { l: 62, r: 16, t: 14, b: 34 }, pw = W - m.l - m.r, ph = H - m.t - m.b, s = p.series, n = s.length - 1;
      var max = Math.max(p.final, tgt > 0 && tgt < p.final * 3 ? tgt : 0, 1); max *= 1.08;
      var X = function (i) { return m.l + (n ? i / n * pw : 0); }, Y = function (v) { return m.t + ph - v / max * ph; };
      var line = function (k) { return s.map(function (d, i) { return (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(d[k]).toFixed(1); }).join(" "); };
      var g = ""; for (var t = 0; t <= 4; t++) { var v = max * t / 4; g += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#E4DCC6" stroke-width="1"/><text x="' + (m.l - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end" font-size="12" fill="#55655D">' + fm(v, { compact: true }) + "</text>"; }
      var step = n > 20 ? 5 : n > 10 ? 2 : 1, xl = ""; s.forEach(function (d, i) { if (i % step === 0 || i === n) xl += '<text x="' + X(i) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="12" fill="#55655D">' + Math.round(d.age) + "</text>"; });
      var tl = tgt > 0 && tgt <= max ? '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + Y(tgt) + '" y2="' + Y(tgt) + '" stroke="#C9A24B" stroke-width="2" stroke-dasharray="6 5"/>' : "";
      $(".tgt-l", root).style.display = tl ? "" : "none";
      out("chart").innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Chart of projected balance by age. Projected balance reaches ' + fm(p.final) + ' at age ' + Math.round(s[n].age) + '.">' + g + xl +
        '<path d="' + line("balance") + " L" + X(n) + " " + Y(0) + " L" + X(0) + " " + Y(0) + ' Z" fill="#1F7A5A" fill-opacity=".12"/><path d="' + line("contributed") + '" fill="none" stroke="#C9A24B" stroke-width="2.5"/><path d="' + line("balance") + '" fill="none" stroke="#0F3D2E" stroke-width="3"/>' + tl +
        '<text x="' + (W / 2) + '" y="' + (H) + '" font-size="0"></text><g class="hov" style="display:none"><line y1="' + m.t + '" y2="' + (m.t + ph) + '" stroke="#0F3D2E" stroke-opacity=".4"/><circle r="5" fill="#0F3D2E"/></g><rect x="' + m.l + '" y="' + m.t + '" width="' + pw + '" height="' + ph + '" fill="transparent" class="hit"/></svg><div class="ax">Age</div>';
      var svg = $("svg", out("chart")), hit = $(".hit", svg), hov = $(".hov", svg), tip = $(".tip", root);
      function mv(e) {
        var r = svg.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * W, i = Math.max(0, Math.min(n, Math.round((px - m.l) / pw * n))), d = s[i];
        hov.style.display = ""; $("line", hov).setAttribute("x1", X(i)); $("line", hov).setAttribute("x2", X(i)); $("circle", hov).setAttribute("cx", X(i)); $("circle", hov).setAttribute("cy", Y(d.balance));
        tip.hidden = false; tip.innerHTML = "<b>Age " + Math.round(d.age) + "</b><br>Balance " + fm(d.balance) + "<br>Contributed " + fm(d.contributed);
        var left = Math.min(Math.max(8, X(i) / W * r.width - 70), r.width - 150); tip.style.left = left + "px"; tip.style.top = "8px";
      }
      hit.addEventListener("pointermove", mv); hit.addEventListener("pointerleave", function () { hov.style.display = "none"; tip.hidden = true; });
    }
    f.addEventListener("input", function () { dirty = true; render(); if (!used) { used = true; LUS.track("calculator_used", { mode: compact ? "preview" : "full" }); } });
    f.addEventListener("submit", function (e) { e.preventDefault(); });
    document.addEventListener("lus:currency", function () {
      if (S.currency !== prevCur && dirty) { var k = LUS.rate() / LUS.rate(prevCur); ["savings", "contrib", "annual", "target"].forEach(function (id) { if (f[id]) f[id].value = Math.round(parseFloat(f[id].value || 0) * k); }); }
      else if (!dirty) seed();
      prevCur = S.currency; render();
    });
    seed(); render();
    try {
      var lp = JSON.parse(sessionStorage.getItem("lus_load_plan") || "null");
      if (lp && lp.inputs) {
        sessionStorage.removeItem("lus_load_plan");
        if (lp.currency && lp.currency !== S.currency && S.rates[lp.currency]) LUS.setCurrency(lp.currency);
        dirty = true; prevCur = S.currency; var li = lp.inputs;
        f.age.value = li.age; f.retire.value = li.retire; f.savings.value = li.savings; f.contrib.value = li.contrib; if (f.annual) f.annual.value = li.annual; f.growth.value = li.growthPct; if (f.target) f.target.value = li.target;
        $$("input[name=freq]", f).forEach(function (x) { x.checked = x.value === li.freq; }); render();
      }
    } catch (e) {}
    LUS.calcSummary = function () { return last ? { currency: S.currency, inputs: last.inputs, projected_final: Math.round(last.result.final), contributions: Math.round(last.result.contributions), illustrative_growth: Math.round(last.result.growth), illustrative_only: true } : null; };
  });

  /* ---------- branch / location ---------- */
  $$("[data-branches]").forEach(function (el) {
    if (!C.branches.length) { el.innerHTML = '<div class="note">' + icon("info", "ic-sm") + "<p><strong>No branch locations have been published.</strong> We do not display branch addresses until they are verified. Use the form to ask whether Lusitânia has a location or regional assistance near you.</p></div>"; return; }
    el.innerHTML = '<ul class="branch-list">' + C.branches.filter(function (b) { return b.verified; }).map(function (b) { return "<li><b>" + esc(b.name) + "</b><br>" + esc(b.address || "") + " " + esc(b.city || "") + "</li>"; }).join("") + "</ul>";
  });
  $$("[data-geo]").forEach(function (btn) {
    if (!C.features.geolocationButton || !navigator.geolocation) { btn.hidden = true; return; }
    var form = btn.closest("form"), st = $("[data-geo-status]", form);
    btn.addEventListener("click", function () {
      st.textContent = "Waiting for your browser’s permission…";
      navigator.geolocation.getCurrentPosition(function (pos) {
        form.elements.geo_lat.value = pos.coords.latitude.toFixed(2); form.elements.geo_lng.value = pos.coords.longitude.toFixed(2);
        st.textContent = "Approximate location added (rounded to about 1 km). It is sent only if you submit this form.";
      }, function () { st.textContent = "Location was not shared. You can enter your city and postal code instead."; form.elements.geo_lat.value = ""; form.elements.geo_lng.value = ""; }, { timeout: 10000, maximumAge: 600000 });
    });
  });

  /* ---------- show/hide for password-free pages: tabs on account page ---------- */
  $$("[data-tabs]").forEach(function (tabs) {
    var btns = $$("[role=tab]", tabs), panels = btns.map(function (b) { return document.getElementById(b.getAttribute("aria-controls")); });
    function sel(i) { btns.forEach(function (b, j) { b.setAttribute("aria-selected", i === j); b.tabIndex = i === j ? 0 : -1; panels[j].hidden = i !== j; }); }
    btns.forEach(function (b, i) { b.addEventListener("click", function () { sel(i); history.replaceState(null, "", "#" + panels[i].id); }); b.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { var j = (i + (e.key === "ArrowRight" ? 1 : -1) + btns.length) % btns.length; sel(j); btns[j].focus(); } }); });
    var h = location.hash.slice(1), idx = panels.map(function (p) { return p.id; }).indexOf(h); sel(idx > -1 ? idx : 0);
    window.addEventListener("hashchange", function () { var k = panels.map(function (p) { return p.id; }).indexOf(location.hash.slice(1)); if (k > -1) sel(k); });
  });
};
