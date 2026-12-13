(function () {
  "use strict";
  var sb = window.LUS_SB(window.sessionStorage, "lus_onboarding");
  var access = document.getElementById("onboarding-access");
  var passwordSection = document.getElementById("password-setup");
  var passwordForm = document.getElementById("passwordForm");
  var profileForm = document.getElementById("onboardingForm");
  var message = document.getElementById("message");
  var countries = document.getElementById("country");

  function show(box, kind, text) {
    box.style.display = "block";
    box.className = "form-status show " + kind;
    box.textContent = text;
  }
  function fail(text) {
    access.textContent = text;
    access.className = "notice";
    passwordSection.hidden = true;
    profileForm.hidden = true;
  }
  function field(form, name) { return form.elements[name]; }
  function resetFormValues(profile, user) {
    field(profileForm, "full_name").value = profile.full_name || "";
    field(profileForm, "email").value = user.email || profile.email || "";
    field(profileForm, "country").value = profile.country || "";
    field(profileForm, "age").value = profile.age_range || "";
    field(profileForm, "stage").value = profile.retirement_stage || "";
    field(profileForm, "starting_amount").value = profile.starting_amount || "";
    field(profileForm, "portfolio").value = profile.portfolio || "";
    field(profileForm, "notes").value = profile.notes || "";
  }
  if (countries && window.LUSITANIA_CONFIG) {
    var countryList = window.LUSITANIA_CONFIG.countries.map(function (entry) {
      var parts = entry.split("|");
      return { code: parts[0], name: parts[1] };
    }).sort(function (a, b) { return a.name.localeCompare(b.name, "en"); });
    countryList.forEach(function (item) {
      var option = document.createElement("option");
      option.value = item.code;
      option.textContent = item.name;
      countries.appendChild(option);
    });
  }
  function loadApplication(user) {
    return sb.rest("GET", "onboarding_applications?select=profile,completed_at&user_id=eq." + encodeURIComponent(user.id))
      .then(function (rows) {
        if (!Array.isArray(rows) || rows.length !== 1) throw new Error("onboarding_application_not_found");
        resetFormValues(rows[0].profile || {}, user);
        passwordSection.hidden = true;
        profileForm.hidden = false;
        access.textContent = "Your account is verified. Complete or update your onboarding details below.";
      });
  }
  function identifyRecoverySession() {
    var hash = new URLSearchParams(location.hash.replace(/^#/, ""));
    var accessToken = hash.get("access_token"), refreshToken = hash.get("refresh_token");
    if (accessToken && refreshToken && hash.get("type") === "recovery") {
      sb.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
        expires_in: Number(hash.get("expires_in")) || 3600,
      });
      history.replaceState(null, document.title, location.pathname + location.search);
      return true;
    }
    return false;
  }

  if (!sb.enabled) {
    fail("Secure onboarding is not available because the Supabase connection is not configured.");
    return;
  }
  if (!identifyRecoverySession()) {
    fail("This password setup link is missing, expired, or has already been used. Ask the team for a new secure link.");
    return;
  }

  var session = sb.session();
  sb.getUser(session.access_token).then(function (user) {
    if (!user || !user.id || !user.email) throw new Error("invalid_auth_session");
    session.user = user;
    sb.setSession(session);
    access.textContent = "Your secure link is verified for " + user.email + ". Set a password to continue.";
    passwordSection.hidden = false;
    passwordForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var password = field(passwordForm, "password").value;
      var confirmation = field(passwordForm, "password_confirm").value;
      var statusBox = passwordForm.querySelector(".form-status");
      if (password.length < 10 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        show(statusBox, "err", "Use at least 10 characters, including a letter and a number.");
        return;
      }
      if (password !== confirmation) {
        show(statusBox, "err", "The passwords do not match.");
        return;
      }
      var submit = passwordForm.querySelector('[type="submit"]');
      submit.disabled = true;
      show(statusBox, "load", "Setting your password…");
      sb.updatePassword(password, session.access_token).then(function () {
        field(passwordForm, "password").value = "";
        field(passwordForm, "password_confirm").value = "";
        return loadApplication(user);
      }).then(function () {
        show(statusBox, "ok", "Your password is set. Continue with your onboarding details.");
      }).catch(function () {
        show(statusBox, "err", "The password could not be set. The link may have expired; request a new secure link.");
      }).then(function () { submit.disabled = false; });
    });
  }).catch(function () {
    fail("This secure link has expired or is no longer valid. Ask the team for a new link.");
  });

  profileForm.addEventListener("submit", function (event) {
    event.preventDefault();
    var user = sb.user(), statusBox = message;
    if (!user || !user.id) {
      fail("Your secure session has expired. Ask the team for a new secure link.");
      return;
    }
    if (!profileForm.reportValidity()) return;
    var profile = {
      full_name: field(profileForm, "full_name").value.trim(),
      email: user.email,
      country: field(profileForm, "country").value.trim(),
      age_range: field(profileForm, "age").value,
      retirement_stage: field(profileForm, "stage").value,
      starting_amount: field(profileForm, "starting_amount").value,
      portfolio: field(profileForm, "portfolio").value,
      notes: field(profileForm, "notes").value.trim(),
    };
    var submit = profileForm.querySelector('[type="submit"]');
    submit.disabled = true;
    show(statusBox, "load", "Saving your onboarding information…");
    sb.rpc("complete_my_onboarding", { p_profile: profile }).then(function () {
      show(statusBox, "ok", "Your onboarding information has been securely saved.");
    }).catch(function () {
      show(statusBox, "err", "Your onboarding information could not be saved. Please try again.");
    }).then(function () { submit.disabled = false; });
  });
})();
