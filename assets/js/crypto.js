(function () {
  "use strict";
  var C = window.LUSITANIA_CONFIG, LUS = window.LUS;
  function init() {
  var sb = LUS.sb;
  var form = document.getElementById("crypto-interest-form");
  if (!form) return;

  var T = C.crypto, country = form.elements.country, startedAt = Date.now();
  country.innerHTML = '<option value="">' + LUS.esc(T.countryPlaceholder) + "</option>" +
    LUS.countries.map(function (item) { return '<option value="' + LUS.esc(item.code) + '">' + LUS.esc(item.name) + "</option>"; }).join("");
  country.value = LUS.state.country;
  var statusBox = form.querySelector(".form-status"), button = form.querySelector('[type="submit"]');
  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function show(message, kind) {
    statusBox.className = "form-status show " + kind;
    statusBox.textContent = message;
  }
  function markError(field, message) {
    var wrap = field.closest(".field"), err = wrap.querySelector(".err");
    wrap.classList.toggle("has-err", !!message);
    if (!err) {
      err = document.createElement("div");
      err.className = "err";
      wrap.appendChild(err);
    }
    err.textContent = message;
    field.setAttribute("aria-invalid", message ? "true" : "false");
    if (message) field.setAttribute("aria-describedby", err.id || (err.id = "crypto-error-" + field.name));
  }
  function validate() {
    var valid = true, first = null;
    Array.prototype.forEach.call(form.querySelectorAll("input:not(.hp),select"), function (field) {
      var value = field.value.trim(), message = "";
      if (field.required && !value) message = T.messages.required;
      else if (field.type === "email" && value && !emailPattern.test(value)) message = T.messages.invalidEmail;
      else if (field.maxLength > 0 && value.length > field.maxLength) message = T.messages.tooLong;
      markError(field, message);
      if (message) { valid = false; first = first || field; }
    });
    if (first) first.focus();
    return valid;
  }
  function serverMessage(error) {
    if (error && (error.status === 429 || error.code === "PT429" || /rate_limited/.test(error.message || ""))) return T.messages.rateLimited;
    if (error && (error.status === 409 || error.code === "23505" || /duplicate/i.test(error.message || ""))) return T.messages.duplicate;
    return T.messages.error;
  }

  form.addEventListener("input", function (event) {
    var field = event.target;
    if (field.closest(".field") && field.closest(".field").classList.contains("has-err")) validate();
  });
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var honey = form.elements.website_url;
    if (honey && honey.value) { show(T.messages.spam, "err"); return; }
    if (!validate()) { show(T.messages.invalid, "err"); return; }
    if (Date.now() - startedAt < C.backend.minFillSeconds * 1000) { show(T.messages.tooFast, "err"); return; }
    if (!sb.enabled) { show(T.messages.unavailable, "err"); return; }

    var data = {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim().toLowerCase(),
      country: form.elements.country.value,
      question_interest: form.elements.question_interest.value
    };
    var lastAttempt = 0;
    try { lastAttempt = Number(sessionStorage.getItem("lus_crypto_last_attempt") || 0); } catch (e) {}
    if (lastAttempt && Date.now() - lastAttempt < C.backend.duplicateWindowSeconds * 1000) {
      show(T.messages.duplicate, "err"); return;
    }
    try { sessionStorage.setItem("lus_crypto_last_attempt", String(Date.now())); } catch (e) {}

    button.disabled = true;
    button.classList.add("loading");
    show(C.messages.submitting, "load");
    sb.rest("POST", "crypto_interests", {
      body: data,
      prefer: "return=minimal",
      anon: true
    }).then(function () {
      show(T.messages.success, "ok");
      form.reset();
      country.value = LUS.state.country;
      startedAt = Date.now();
    }).catch(function (error) {
      if (!(error && (error.status === 409 || error.status === 429 || error.code === "23505" || error.code === "PT429"))) {
        try { sessionStorage.removeItem("lus_crypto_last_attempt"); } catch (e) {}
      }
      show(serverMessage(error), "err");
    }).then(function () {
      button.disabled = false;
      button.classList.remove("loading");
    });
  });
  }
  if (LUS && LUS.ready) LUS.ready(init);
  else document.addEventListener("DOMContentLoaded", init);
})();
