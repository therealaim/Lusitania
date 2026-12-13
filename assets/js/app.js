/* LUSITÂNIA — core: layout, icons, country/currency, central form handler, analytics. No dependencies. */
(function () {
  "use strict";
  var C = window.LUSITANIA_CONFIG;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var LUS = (window.LUS = { config: C, state: {}, _t0: Date.now() });
  LUS.sb = window.LUS_SB(window.localStorage, "lus_session");

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  LUS.esc = esc; LUS.$ = $; LUS.$$ = $$;
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function sstore(k, v) { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(k)); sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }

  /* ---------- theme colours ---------- */
  (function () { var c = C.colors, r = document.documentElement.style;
    Object.keys(c).forEach(function (k) { r.setProperty("--" + k.replace(/[A-Z]/g, function (m) { return "-" + m.toLowerCase(); }), c[k]); }); })();

  /* ---------- icons ---------- */
  var P = {
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    trending: '<path d="M22 7l-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    menu: '<path d="M3 12h18M3 6h18M3 18h18"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 6L2 7"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    alert: '<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    calc: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01M8 18h8"/>',
    list: '<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10z"/><path d="M2 21c0-3 1.9-5.4 5-6.5"/>',
    coins: '<path d="M20 12V8H6a2 2 0 0 1 0-4h12v4"/><path d="M4 6v12c0 1.1.9 2 2 2h14v-4"/><path d="M18 12a2 2 0 0 0 0 4h4v-4z"/>',
    scale: '<path d="M12 3v18M5 21h14M5 7h14"/><path d="M5 7l-3 8a4 4 0 0 0 6 0L5 7zM19 7l-3 8a4 4 0 0 0 6 0l-3-8z"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
    send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>',
    arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    compass: '<circle cx="12" cy="12" r="10"/><path d="M16.2 7.8l-2 6.3-6.4 2.1 2-6.3z"/>',
    layers: '<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8"/>',
    home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    plane: '<path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
    eyeoff: '<path d="M17.9 17.9A10.1 10.1 0 0 1 12 20c-7 0-11-8-11-8a18.5 18.5 0 0 1 5.1-5.9M9.9 4.2A9.1 9.1 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.2 3.2M1 1l22 22"/>'
  };
  function icon(n, cls) { return '<svg class="ic ' + (cls || "") + '" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (P[n] || "") + "</svg>"; }
  LUS.icon = icon;
  function paintIcons(root) { $$("[data-icon]", root).forEach(function (el) { if (!el.dataset.painted) { el.innerHTML = icon(el.dataset.icon); el.dataset.painted = "1"; } }); }
  LUS.paintIcons = paintIcons;

  /* ---------- countries (always alphabetical A–Z) ---------- */
  var countries = C.countries.map(function (s) { var p = s.split("|"); return { code: p[0], name: p[1], cur: p[2] }; })
    .sort(function (a, b) { return a.name.localeCompare(b.name, "en", { sensitivity: "base" }); });
  LUS.countries = countries;
  function byCode(c) { return countries.filter(function (x) { return x.code === c; })[0]; }
  function flag(code) { return String.fromCodePoint.apply(null, code.split("").map(function (ch) { return 127397 + ch.charCodeAt(0); })); }
  LUS.flag = flag;
  function fillCountrySelect(sel, selected) {
    sel.innerHTML = '<option value="">Select your country</option>' + countries.map(function (c) { return '<option value="' + c.code + '">' + esc(c.name) + "</option>"; }).join("");
    sel.value = selected || "";
  }
  LUS.fillCountrySelect = fillCountrySelect;

  /* ---------- rates / currency ---------- */
  var S = LUS.state;
  S.country = store("lus_country") || C.defaults.country;
  if (!byCode(S.country)) S.country = C.defaults.country;
  S.currency = store("lus_currency") || (byCode(S.country) ? byCode(S.country).cur : "USD");
  S.rates = C.currency.fallbackRates; S.rateSource = "fallback"; S.rateTime = null;

  function loadRates() {
    var ttl = C.currency.cacheHours * 3600 * 1000, cached = store("lus_rates");
    if (cached && cached.rates && Date.now() - cached.fetchedAt < ttl) { setRates(cached.rates, "cache", cached.apiTime || cached.fetchedAt); return Promise.resolve(); }
    if (!C.features.liveCurrency) { useStaleOrFallback(cached); return Promise.resolve(); }
    var ctl = ("AbortController" in window) ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, C.currency.timeoutMs);
    return fetch(C.currency.api, { signal: ctl ? ctl.signal : undefined, cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (j) {
        if (!j || !j.rates || j.result === "error" || typeof j.rates.USD !== "number") throw new Error("bad payload");
        var apiTime = j.time_last_update_unix ? j.time_last_update_unix * 1000 : Date.now();
        store("lus_rates", { rates: j.rates, fetchedAt: Date.now(), apiTime: apiTime });
        setRates(j.rates, "live", apiTime);
      })
      .catch(function () { useStaleOrFallback(cached); })
      .then(function () { clearTimeout(to); });
  }
  function useStaleOrFallback(cached) {
    if (cached && cached.rates) setRates(cached.rates, "stale", cached.apiTime || cached.fetchedAt);
    else setRates(C.currency.fallbackRates, "fallback", null);
  }
  function setRates(r, src, t) { S.rates = r; S.rateSource = src; S.rateTime = t; ensureCurrencyValid(); refreshAll(); }
  function ensureCurrencyValid() { if (!S.rates[S.currency]) { S.currencyNote = S.currency; S.currency = "USD"; } else S.currencyNote = null; }
  LUS.rate = function (cur) { return S.rates[cur || S.currency] || 1; };
  LUS.convert = function (usd) { return usd * LUS.rate(); };
  LUS.formatMoney = function (usd, opts) {
    var v = LUS.convert(usd), o = opts || {};
    return LUS.formatInCurrency(v, o);
  };
  LUS.formatInCurrency = function (v, o) {
    o = o || {};
    var abs = Math.abs(v), digits = o.digits != null ? o.digits : (abs < 100 && abs % 1 !== 0 ? 2 : 0);
    var opt = { style: "currency", currency: S.currency, maximumFractionDigits: digits, minimumFractionDigits: o.digits != null ? o.digits : 0 };
    if (o.compact) { opt.notation = "compact"; opt.maximumFractionDigits = 1; opt.minimumFractionDigits = 0; }
    var loc = "en-" + S.country;
    try { return new Intl.NumberFormat(loc, opt).format(v); } catch (e) { try { return new Intl.NumberFormat("en-US", opt).format(v); } catch (e2) { return S.currency + " " + Math.round(v).toLocaleString(); } }
  };
  function fmtTime(t) { try { return new Date(t).toLocaleString("en-" + S.country, { dateStyle: "medium", timeStyle: "short" }); } catch (e) { return new Date(t).toLocaleString(); } }
  function rateNoteText() {
    if (S.currency === "USD") return "Amounts are shown in US dollars (USD), the default currency.";
    var base = "Amounts are converted from USD to " + S.currency + " for information only. ";
    if (S.rateSource === "live") return base + "Exchange rates are live, last updated " + fmtTime(S.rateTime) + ".";
    if (S.rateSource === "cache") return base + "Exchange rates were fetched live and cached; provider last updated " + fmtTime(S.rateTime) + ".";
    if (S.rateSource === "stale") return base + "Live rates are unavailable right now. Showing previously cached rates from " + fmtTime(S.rateTime) + " — these are NOT live.";
    return base + "Live rates are unavailable right now. Showing approximate built-in reference rates — these are NOT live and may be out of date.";
  }
  function applyMoney(root) {
    $$("[data-money]", root).forEach(function (el) {
      var usd = parseFloat(el.dataset.money); if (isNaN(usd)) return;
      el.textContent = LUS.formatMoney(usd, { compact: el.hasAttribute("data-compact") });
    });
    $$("[data-rate-note]", root).forEach(function (el) { el.textContent = rateNoteText() + (S.currencyNote ? " (" + S.currencyNote + " rates are unavailable, so USD is shown.)" : "") + " " + C.messages.currencyNote; });
  }
  LUS.applyMoney = applyMoney;
  function updateSelectorLabel() {
    var b = $("[data-cs-toggle]"); if (!b) return;
    var c = byCode(S.country);
    $$("[data-cs-toggle]").forEach(function (btn) { btn.innerHTML = '<span class="flag" aria-hidden="true">' + flag(S.country) + '</span><span>' + S.currency + '</span>' + icon("down", "ic-sm"); btn.setAttribute("aria-label", "Country and currency: " + c.name + ", " + S.currency + ". Change."); });
  }
  function refreshAll() { updateSelectorLabel(); applyMoney(document); document.dispatchEvent(new CustomEvent("lus:currency", { detail: { currency: S.currency } })); }
  LUS.refresh = refreshAll;
  LUS.setCountry = function (code, cur) {
    var c = byCode(code); if (!c) return;
    S.country = code; store("lus_country", code);
    S.currency = cur || c.cur; if (!S.rates[S.currency]) { S.currencyNote = S.currency; S.currency = "USD"; } else S.currencyNote = null;
    store("lus_currency", S.currency); refreshAll();
  };
  LUS.setCurrency = function (cur) { if (!S.rates[cur]) return; S.currency = cur; S.currencyNote = null; store("lus_currency", cur); refreshAll(); };

  /* ---------- header / footer ---------- */
  var page = (location.pathname.split("/").pop() || "index.html");
  var nav = [["Home", "index.html"], ["Investment Opportunities", "investments.html"], ["How It Works", "index.html#how"], ["Retirement Planning", "planning.html"], [C.crypto.navLabel, "crypto.html"], [C.loans.navLabel, "loans.html"], ["About Us", "about.html"]];
  function isActive(href) { var h = href.split("#")[0]; return href.indexOf("#") < 0 && (h === page || (page === "" && h === "index.html")); }
  function selectorHTML(where) {
    if (!C.features.countrySelector) return "";
    return '<div class="cs" data-cs="' + where + '"><button type="button" class="cs-btn" data-cs-toggle aria-haspopup="dialog" aria-expanded="false"></button>' +
      '<div class="cs-pop" role="dialog" aria-label="Choose country and currency" hidden>' +
      '<div class="cs-search">' + icon("search", "ic-sm") + '<input type="search" placeholder="Search country…" aria-label="Search country" data-cs-q autocomplete="off"></div>' +
      '<ul class="cs-list" data-cs-list role="listbox" aria-label="Countries A to Z"></ul>' +
      '<div class="cs-cur"><label>Display currency <select data-cs-cur></select></label></div>' +
      '<p class="cs-note">' + esc(C.messages.currencyNote) + "</p></div></div>";
  }
  function buildHeader() {
    var el = $("#site-header"); if (!el) return;
    var act = '<a class="btn btn-gold btn-sm hide-m" href="get-started.html" data-track="cta_get_started">Get Started</a>';
    var dcta = '<a class="btn btn-gold btn-block" href="get-started.html" data-track="cta_get_started">Get Started</a>';
    el.innerHTML = '<header class="hdr"><div class="container hdr-in">' +
      '<a class="brand" href="index.html" aria-label="' + esc(C.brand.short) + ' — home"><img src="' + C.brand.logos.icon + '" alt="" width="52" height="52"><span class="brand-t"><b>' + esc(C.brand.name) + "</b><small>" + esc(C.brand.tagline.toUpperCase()) + "</small></span></a>" +
      '<nav class="nav" aria-label="Main">' + nav.map(function (n) { return '<a href="' + n[1] + '"' + (isActive(n[1]) ? ' aria-current="page"' : "") + ">" + n[0] + "</a>"; }).join("") + "</nav>" +
      '<div class="hdr-act">' + selectorHTML("header") + act +
      '<button class="burger" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="drawer">' + icon("menu") + "</button></div></div></header>" +
      '<div class="drawer" id="drawer" hidden><div class="drawer-bg" data-close></div><aside class="drawer-p" aria-label="Menu"><button class="drawer-x" type="button" data-close aria-label="Close menu">' + icon("x") + "</button>" +
      '<nav aria-label="Mobile">' + nav.map(function (n) { return '<a href="' + n[1] + '">' + n[0] + "</a>"; }).join("") + '<a href="locations.html">Find Lusitânia Near You</a><a href="support.html">Support &amp; FAQ</a></nav>' +
      '<div class="drawer-cta">' + dcta + "</div></aside></div>";
  }
  function buildFooter() {
    var el = $("#site-footer"); if (!el) return;
    function col(t, arr) { return "<div><h4>" + t + "</h4><ul>" + arr.map(function (l) { return '<li><a href="' + l[1] + '">' + esc(l[0]) + "</a></li>"; }).join("") + "</ul></div>"; }
    var soc = C.social.length ? '<ul class="soc">' + C.social.map(function (x) { return '<li><a href="' + esc(x.url) + '" rel="noopener" target="_blank">' + esc(x.name) + "</a></li>"; }).join("") + "</ul>" : "";
    el.innerHTML = '<div class="risk-strip"><div class="container">' + icon("alert", "ic-sm") + "<p><strong>Important:</strong> " + esc(C.messages.riskShort) + ' Illustrative projections are not guaranteed. Eligibility varies by jurisdiction. <a href="legal.html#risk">Read the Investment Risk Disclosure</a>.</p></div></div>' +
      '<footer class="ftr"><div class="container"><div class="ftr-grid"><div class="ftr-brand"><a class="ftr-logo" href="index.html" aria-label="' + esc(C.brand.short) + ' — home"><img src="' + C.brand.logos.full + '" alt="' + esc(C.brand.short) + " — " + esc(C.brand.tagline) + '" width="190" height="190"></a><p>' + esc(C.brand.description) + '</p><p class="foot-hq">' + icon("pin", "ic-sm") + " Headquartered in " + esc(C.hq.display) + "</p>" + soc + "</div>" +
      col("Explore", C.footer.explore) + col("Support", C.footer.support) + col("Legal", C.footer.legal) + "</div>" +
      '<div class="ftr-mid">' + selectorHTML("footer") + '<p class="rate-note" data-rate-note></p></div>' +
      '<div class="ftr-bot"><p>© ' + new Date().getFullYear() + " " + esc(C.brand.short) + ". All rights reserved.</p><p>General information only. Not an offer or solicitation where unlawful, and not financial advice.</p></div></div></footer>";
  }

  function buildSelector() {
    $$("[data-cs]").forEach(function (root) {
      var btn = $("[data-cs-toggle]", root), pop = $(".cs-pop", root), list = $("[data-cs-list]", root), q = $("[data-cs-q]", root), cs = $("[data-cs-cur]", root);
      function renderList(f) {
        var t = (f || "").toLowerCase();
        list.innerHTML = countries.filter(function (c) { return !t || c.name.toLowerCase().indexOf(t) > -1 || c.cur.toLowerCase().indexOf(t) > -1; })
          .map(function (c) { return '<li role="option" aria-selected="' + (c.code === S.country) + '"><button type="button" data-code="' + c.code + '"' + (c.code === S.country ? ' class="on"' : "") + '><span class="flag">' + flag(c.code) + "</span><span>" + esc(c.name) + "</span><em>" + c.cur + "</em></button></li>"; }).join("") || '<li class="cs-empty">No match</li>';
      }
      function renderCur() { var codes = Object.keys(S.rates).sort(); cs.innerHTML = codes.map(function (k) { return '<option value="' + k + '"' + (k === S.currency ? " selected" : "") + ">" + k + "</option>"; }).join(""); }
      function open() { renderList(""); renderCur(); q.value = ""; pop.hidden = false; btn.setAttribute("aria-expanded", "true"); setTimeout(function () { q.focus(); }, 30); }
      function close() { pop.hidden = true; btn.setAttribute("aria-expanded", "false"); }
      btn.addEventListener("click", function () { pop.hidden ? open() : close(); });
      q.addEventListener("input", function () { renderList(q.value); });
      list.addEventListener("click", function (e) { var b = e.target.closest("button[data-code]"); if (b) { LUS.setCountry(b.dataset.code); close(); btn.focus(); } });
      cs.addEventListener("change", function () { LUS.setCurrency(cs.value); });
      document.addEventListener("click", function (e) { if (!pop.hidden && !root.contains(e.target)) close(); });
      root.addEventListener("keydown", function (e) { if (e.key === "Escape") { close(); btn.focus(); } });
      if (root.dataset.cs === "footer") pop.classList.add("up");
    });
  }

  function bindDrawer() {
    var d = $("#drawer"), b = $(".burger"); if (!d || !b) return;
    function set(o) { d.hidden = !o; b.setAttribute("aria-expanded", o); document.body.classList.toggle("noscroll", o); }
    b.addEventListener("click", function () { set(true); $(".drawer-x", d).focus(); });
    $$("[data-close]", d).forEach(function (x) { x.addEventListener("click", function () { set(false); }); });
    $$("a", d).forEach(function (a) { a.addEventListener("click", function () { set(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !d.hidden) set(false); });
  }

  function lazyBackgrounds() {
    var targets = $$("[data-bg-image]");
    function load(el) {
      var source = el.dataset.bgImage;
      if (!source) return;
      el.style.backgroundImage = 'url("' + new URL(source, location.href).href + '")';
      el.removeAttribute("data-bg-image");
    }
    if (!("IntersectionObserver" in window)) {
      targets.forEach(load);
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          load(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "80px 0px" });
    targets.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- analytics ---------- */
  var A = C.analytics, attr = null;
  function clean(v) { v = String(v || "").slice(0, 64); return /^[A-Za-z0-9_.\-+ ]*$/.test(v) ? v : ""; }
  function captureAttribution() {
    attr = sstore("lus_attr");
    if (attr) return;
    attr = {};
    try { var p = new URLSearchParams(location.search); A.campaignParams.forEach(function (k) { var v = clean(p.get(k)); if (v) attr[k] = v; }); } catch (e) {}
    if (document.referrer) { try { var h = new URL(document.referrer).hostname; if (h && h !== location.hostname) attr.referrer_host = h.slice(0, 80); } catch (e) {} }
    attr.landing_path = location.pathname.slice(0, 80);
    sstore("lus_attr", attr);
  }
  function loadBeacon() {
    if (!A.cloudflareToken) return;
    var s = document.createElement("script"); s.defer = true; s.src = A.beaconSrc; s.setAttribute("data-cf-beacon", JSON.stringify({ token: A.cloudflareToken })); document.head.appendChild(s);
  }
  function eventsAllowed() {
    if (!A.events.enabled || !LUS.sb.enabled) return false;
    if (A.events.respectDoNotTrack && (navigator.doNotTrack === "1" || navigator.globalPrivacyControl === true)) return false;
    return true;
  }
  LUS.track = function (name, props) {
    document.dispatchEvent(new CustomEvent("lus:event", { detail: { name: name, props: props || {} } }));
    if (!eventsAllowed()) return;
    var row = { event: String(name).slice(0, 60), page: location.pathname.split("/").pop() || "index.html", country: /^[A-Z]{2}$/.test(S.country) ? S.country : null, props: props || {}, attribution: attr || {} };
    try { LUS.sb.rest("POST", "site_events", { body: row, prefer: "return=minimal", anon: true, keepalive: true }).catch(function () {}); } catch (e) {}
  };
  function bindTracking() {
    document.addEventListener("click", function (e) { var t = e.target.closest("[data-track]"); if (t) LUS.track(t.dataset.track, { label: (t.textContent || "").trim().slice(0, 40), href: (t.getAttribute("href") || "").slice(0, 80) }); });
  }

  /* ---------- CENTRAL FORM SUBMISSION (the only place a form is sent; stored in Supabase "submissions") ---------- */
  var inflight = {};
  LUS.submitForm = function (formType, data, extra) {
    extra = extra || {};
    var M = C.messages;
    // security: never forward credential-like or sensitive keys
    var safe = {}; Object.keys(data).forEach(function (k) { if (!/pass|pwd|secret|card|iban|account_?number|ssn|sin|tax_?id|passport|cvv/i.test(k)) safe[k] = data[k]; });
    var key = formType + ":" + hash(JSON.stringify(safe)), last = sstore("lus_sent") || {};
    if (inflight[key]) return Promise.resolve({ status: "duplicate", message: M.duplicate });
    if (last[key] && Date.now() - last[key] < C.backend.duplicateWindowSeconds * 1000) return Promise.resolve({ status: "duplicate", message: M.duplicate });
    if (!LUS.sb.enabled) return Promise.resolve({ status: "unavailable", message: M.unavailable });
    var cc = String(safe.country || S.country || "").toUpperCase(); if (!/^[A-Z]{2}$/.test(cc)) cc = null;
    var name = safe.full_name || [safe.first_name, safe.last_name].filter(Boolean).join(" ") || null;
    var out = {}; Object.keys(safe).forEach(function (k) { out[k] = safe[k]; }); if (extra.attachment) out.attachment = extra.attachment;
    var row = { form_type: formType, country: cc, name: name ? String(name).slice(0, 200) : null, email: safe.email ? String(safe.email).slice(0, 254) : null, data: out,
      context: { page: location.pathname.split("/").pop() || "index.html", site_country: S.country, display_currency: S.currency, attribution: attr || {} } };
    inflight[key] = true;
    return LUS.sb.rest("POST", "submissions", { body: row, prefer: "return=minimal" })
      .then(function () { last[key] = Date.now(); sstore("lus_sent", last); return { status: "success", message: formType === "eligibility" ? "Thank you. We will review your details and email you at the address provided." : safe.inquiry_type === "loan" ? C.loans.submitSuccess : M.success }; })
      .catch(function (e) { if (formType === "eligibility" && e && (e.status === 409 || e.code === "23505")) return { status: "error", message: "That username is already taken. Please choose another." }; var rl = e && (e.status === 429 || e.code === "PT429" || /rate_limited/.test(e.message || "")); return { status: "error", message: rl ? M.rateLimited : M.error }; })
      .then(function (res) { delete inflight[key]; return res; });
  };
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h); }

  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function setErr(f, msg) {
    var wrap = f.closest(".field"); if (!wrap) return; wrap.classList.toggle("has-err", !!msg);
    var e = $(".err", wrap); if (!e) { e = document.createElement("div"); e.className = "err"; e.id = "e-" + (f.id || f.name); wrap.appendChild(e); }
    e.textContent = msg || ""; f.setAttribute("aria-invalid", msg ? "true" : "false"); if (msg) f.setAttribute("aria-describedby", e.id);
  }
  function validate(form) {
    var ok = true, first = null;
    $$("input,select,textarea", form).forEach(function (f) {
      if (f.type === "hidden" || f.name === "website_url" || f.disabled) return;
      var v = (f.type === "checkbox") ? f.checked : String(f.value || "").trim(), msg = "";
      if (f.required && (f.type === "checkbox" ? !v : !v)) msg = f.type === "checkbox" ? "Please confirm to continue." : "This field is required.";
      else if (f.type === "email" && v && !EMAIL.test(v)) msg = "Please enter a valid email address.";
      else if (f.pattern && v && !new RegExp("^(?:" + f.pattern + ")$").test(v)) msg = "Use 4–24 letters, numbers, dots or underscores.";
      else if (f.maxLength > 0 && String(v).length > f.maxLength) msg = "Too long.";
      setErr(f, msg); if (msg) { ok = false; first = first || f; }
    });
    if (first) first.focus(); return ok;
  }
  function bindForms() {
    $$("form[data-form]").forEach(function (form) {
      var shown = Date.now(), status = $(".form-status", form), btn = $("[type=submit]", form);
      if (!status) { status = document.createElement("div"); status.className = "form-status"; status.setAttribute("role", "status"); status.setAttribute("aria-live", "polite"); form.appendChild(status); }
      function show(kind, msg) { status.className = "form-status show " + kind; status.innerHTML = '<span class="st-ic">' + icon(kind === "ok" ? "check" : kind === "load" ? "clock" : "alert") + "</span><span></span>"; status.lastChild.textContent = msg; }
      $$("input,select,textarea", form).forEach(function (f) { f.addEventListener("blur", function () { if (f.value || f.type === "checkbox") validate1(f); }); });
      $$("input,select,textarea", form).forEach(function (f) { f.addEventListener("input", function () { var w = f.closest(".field"); if (w && w.classList.contains("has-err")) validate1(f, true); }); });
      function validate1(f, live) { var m = ""; if (f.type === "email" && f.value && !EMAIL.test(f.value)) m = "Please enter a valid email address."; else if (f.pattern && f.value && !new RegExp("^(?:" + f.pattern + ")$").test(f.value)) m = "Use 4–24 letters, numbers, dots or underscores."; else if (live && f.required && !String(f.value).trim()) m = "This field is required."; setErr(f, m); }
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (form.dataset.type === "__none") return;
        var hp = form.elements.website_url; if (hp && hp.value) { show("err", C.messages.spam); return; }
        if (!validate(form)) { show("err", C.messages.invalid); return; }
        if ((Date.now() - shown) / 1000 < C.backend.minFillSeconds) { show("err", C.messages.spam); return; }
        var data = {}; new FormData(form).forEach(function (v, k) { if (k !== "website_url" && typeof v === "string") data[k] = v.trim(); });
        $$("input[type=checkbox]", form).forEach(function (c) { data[c.name] = c.checked; });
        var extra = {}; if (form.dataset.attach === "calculator" && data.include_calc && LUS.calcSummary) extra.attachment = { calculator: LUS.calcSummary() };
        delete data.include_calc;
        btn.disabled = true; btn.classList.add("loading"); show("load", C.messages.submitting);
        LUS.submitForm(form.dataset.form, data, extra).then(function (res) {
          btn.disabled = false; btn.classList.remove("loading");
          show(res.status === "success" ? "ok" : res.status === "duplicate" ? "ok" : "err", res.message);
          if (res.status === "success") { LUS.track("form_submitted", { form_type: form.dataset.form }); form.reset(); $$(".field", form).forEach(function (w) { w.classList.remove("has-err"); }); var cs = $("select[data-country-select]", form); if (cs) cs.value = S.country; shown = Date.now(); }
        });
      });
    });
  }

  /* ---------- misc ---------- */
  function reveal() {
    if (!C.features.revealAnimations || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }); }, { threshold: 0, rootMargin: "0px 0px -4% 0px" });
    $$(".reveal").forEach(function (el) { el.classList.add("pre"); io.observe(el); });
    function all() { $$(".reveal.pre").forEach(function (el) { el.classList.add("in"); }); }
    setTimeout(all, 5000); window.addEventListener("beforeprint", all); window.addEventListener("hashchange", function () { setTimeout(all, 400); });
  }
  function fillMsgs() {
    $$("[data-msg]").forEach(function (el) { var k = el.dataset.msg; el.textContent = k === "legalReview" ? C.legal.reviewNote : (C.messages[k] || ""); });
    $$("[data-legal-updated]").forEach(function (el) { el.textContent = "Document status: " + C.legal.lastUpdated + "."; });
  }
  function fillAllCountrySelects() { $$("select[data-country-select]").forEach(function (s) { fillCountrySelect(s, s.dataset.empty ? "" : S.country); }); }
  document.addEventListener("lus:currency", function () { $$("select[data-country-select]").forEach(function (s) { if (!s.dataset.touched && !s.dataset.empty) s.value = S.country; }); });
  document.addEventListener("change", function (e) { if (e.target.matches && e.target.matches("select[data-country-select]")) e.target.dataset.touched = "1"; });

  LUS.ready = function (fn) { if (LUS._ready) fn(); else document.addEventListener("lus:ready", fn); };
  function init() {
    captureAttribution(); buildHeader(); buildFooter(); paintIcons(document);
    if (window.LUS_MODULES) window.LUS_MODULES(LUS);   // portfolios, calculator, assistant (modules.js)
    lazyBackgrounds();
    fillMsgs(); fillAllCountrySelects(); buildSelector(); bindDrawer(); bindForms(); bindTracking(); paintIcons(document);
    refreshAll(); reveal(); loadBeacon(); LUS._ready = true; LUS.track("page_view"); document.dispatchEvent(new CustomEvent("lus:ready"));
    loadRates().then(function () { LUS.ratesLoaded = true; document.dispatchEvent(new CustomEvent("lus:rates")); });
    if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(function () { t.scrollIntoView(); }, 60); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
