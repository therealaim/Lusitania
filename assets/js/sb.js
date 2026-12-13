/* Minimal dependency-free Supabase client (Auth + PostgREST over fetch). */
(function () {
  "use strict";
  window.LUS_SB = function (storage, storageKey) {
    var cfg = window.LUS_SUPABASE || {};
    var url = String(cfg.url || "").replace(/\/+$/, ""), key = String(cfg.anonKey || "");
    var enabled = /^https:\/\/[^\s/]+$/i.test(url) && key.length > 20;
    var sess = null;
    try { sess = JSON.parse(storage.getItem(storageKey)); } catch (e) { sess = null; }
    function save(s) { sess = s; try { s ? storage.setItem(storageKey, JSON.stringify(s)) : storage.removeItem(storageKey); } catch (e) {} }
    function norm(j) {
      if (!j || !j.access_token) return null;
      return { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: j.expires_at || Math.floor(Date.now() / 1000) + (j.expires_in || 3600), user: j.user || null };
    }
    function call(method, path, o) {
      o = o || {};
      if (!enabled) return Promise.reject(Object.assign(new Error("not_configured"), { status: 0, code: "not_configured" }));
      var tok = o.anon ? key : (o.token || (sess && sess.access_token) || key);
      var h = { apikey: key, Authorization: "Bearer " + tok };
      if (o.body !== undefined) h["Content-Type"] = "application/json";
      if (o.prefer) h.Prefer = o.prefer;
      var ctl = ("AbortController" in window) ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, o.timeout || 15000);
      return fetch(url + path, { method: method, headers: h, body: o.body !== undefined ? JSON.stringify(o.body) : undefined, signal: ctl ? ctl.signal : undefined, credentials: "omit", keepalive: !!o.keepalive, referrerPolicy: "no-referrer" })
        .then(function (r) { return r.text().then(function (t) { var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {} return { r: r, j: j, t: t }; }); })
        .then(function (x) {
          clearTimeout(to);
          if (!x.r.ok) {
            var j = x.j || {}, e = new Error(j.msg || j.message || j.error_description || j.error || ("HTTP " + x.r.status));
            e.status = x.r.status; e.code = j.code || j.error_code || ""; e.body = j; throw e;
          }
          return x.j;
        }, function (err) { clearTimeout(to); throw err; });
    }
    function ensure() {
      if (!sess) return Promise.resolve(null);
      if (sess.expires_at - 60 > Math.floor(Date.now() / 1000)) return Promise.resolve(sess);
      return call("POST", "/auth/v1/token?grant_type=refresh_token", { body: { refresh_token: sess.refresh_token }, anon: true })
        .then(function (j) { save(norm(j)); return sess; }, function () { save(null); return null; });
    }
    var redirect = encodeURIComponent(location.origin + location.pathname.replace(/[^/]*$/, "") + "account.html");
    return {
      enabled: enabled, url: url,
      session: function () { return sess; }, user: function () { return sess && sess.user; }, ensure: ensure,
      setSession: function (j) { var s = norm(j); save(s); return s; }, clear: function () { save(null); },
      signUp: function (email, password, meta) { return call("POST", "/auth/v1/signup?redirect_to=" + redirect, { body: { email: email, password: password, data: meta || {} }, anon: true }).then(function (j) { if (j && j.access_token) save(norm(j)); return j; }); },
      signIn: function (email, password) { return call("POST", "/auth/v1/token?grant_type=password", { body: { email: email, password: password }, anon: true }).then(function (j) { save(norm(j)); return sess; }); },
      signOut: function () { var t = sess && sess.access_token; save(null); return t ? call("POST", "/auth/v1/logout", { token: t, body: {} }).catch(function () {}) : Promise.resolve(); },
      recover: function (email) { return call("POST", "/auth/v1/recover?redirect_to=" + redirect, { body: { email: email }, anon: true }); },
      updatePassword: function (password, token) { return call("PUT", "/auth/v1/user", { body: { password: password }, token: token }); },
      getUser: function (token) { return call("GET", "/auth/v1/user", { token: token }); },
      rest: function (method, path, o) { o = o || {}; return (o.anon ? Promise.resolve(null) : ensure()).then(function () { return call(method, "/rest/v1/" + path, o); }); },
      rpc: function (name, args) { return ensure().then(function () { return call("POST", "/rest/v1/rpc/" + name, { body: args || {} }); }); },
      functionCall: function (name, body) {
        return ensure().then(function (s) {
          if (!s || !s.access_token) throw Object.assign(new Error("not_authenticated"), { status: 401 });
          return fetch(url + "/functions/v1/" + encodeURIComponent(name), {
            method: "POST",
            headers: { apikey: key, Authorization: "Bearer " + s.access_token, "Content-Type": "application/json" },
            body: JSON.stringify(body || {}),
            credentials: "omit",
            referrerPolicy: "no-referrer"
          }).then(function (r) {
            return r.text().then(function (t) {
              var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
              if (!r.ok) {
                var err = new Error(j && (j.error || j.message) || ("HTTP " + r.status));
                err.status = r.status;
                err.code = j && j.code || "";
                throw err;
              }
              return j;
            });
          });
        });
      }
    };
  };
})();
