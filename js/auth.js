/* MediLink — inscription et connexion */
document.addEventListener("DOMContentLoaded", function () {
  var params = new URLSearchParams(location.search);
  var roleSelect = document.getElementById("role");
  var specialtyWrap = document.getElementById("specialty-wrap");
  var addressWrap = document.getElementById("address-wrap");
  var specialtyInput = document.getElementById("specialty");
  var addressInput = document.getElementById("address");
  var authNext = ML.safeNext(params.get("next"));
  var reason = params.get("reason");
  var sessionNotice = document.getElementById("auth-session-notice");
  var roleOptions = Array.from(document.querySelectorAll(".role-option"));

  function dashboardForRole(role) {
    return role === "doctor" ? "doctor/dashboard.html" : "patient/dashboard.html";
  }

  function refreshRoleFields() {
    if (!roleSelect) return;
    var isDoctor = roleSelect.value === "doctor";
    if (specialtyWrap) specialtyWrap.style.display = isDoctor ? "flex" : "none";
    if (addressWrap) addressWrap.style.display = isDoctor ? "flex" : "none";
    if (specialtyInput) specialtyInput.required = isDoctor;
    if (addressInput) addressInput.required = isDoctor;
    roleOptions.forEach(function (item) {
      var active = (item.dataset.role || "patient") === roleSelect.value;
      item.classList.toggle("selected", active);
      item.setAttribute("aria-checked", active ? "true" : "false");
      item.setAttribute("tabindex", active ? "0" : "-1");
    });
  }

  function updateAuthLinks() {
    if (!authNext) return;
    document.querySelectorAll("a[href='register.html'], a[href='login.html']").forEach(function (link) {
      var target = link.getAttribute("href").split("?")[0];
      link.setAttribute("href", target + "?next=" + encodeURIComponent(authNext));
    });
  }

  function redirectAfterAuth(user) {
    if (!user) {
      location.href = "index.html";
      return;
    }
    if (authNext && ML.isNextAllowedForRole(authNext, user.role)) {
      location.href = authNext;
      return;
    }
    location.href = dashboardForRole(user.role);
  }

  var existingUser = ML.getCurrentUser();
  if (sessionNotice && (existingUser || reason === "role")) {
    var html = "";
    if (reason === "role" && existingUser) {
      var expected = existingUser.role === "doctor" ? "patient" : "médecin";
      var ownLabel = existingUser.role === "doctor" ? "Aller à l'espace médecin" : "Aller à l'espace patient";
      html =
        "<p><strong>Accès restreint :</strong> vous êtes connecté comme " +
        ML.esc(existingUser.role === "doctor" ? "médecin" : "patient") +
        ", mais cette page est réservée aux comptes " + expected + ".</p>" +
        '<div class="auth-session-actions"><a class="btn btn-primary btn-small" href="' + dashboardForRole(existingUser.role) + '">' + ownLabel + '</a>' +
        '<button type="button" class="btn btn-outline btn-small" data-logout>Se déconnecter</button></div>';
    } else if (reason === "role") {
      html = "<p><strong>Accès restreint :</strong> connectez-vous avec le type de compte correspondant à cet espace.</p>";
    } else if (existingUser) {
      var dashLabel = existingUser.role === "doctor" ? "Ouvrir l'espace médecin" : "Ouvrir l'espace patient";
      html =
        "<p>Vous êtes déjà connecté en tant que <strong>" + ML.esc(existingUser.name) + "</strong>.</p>" +
        '<div class="auth-session-actions"><a class="btn btn-primary btn-small" href="' + dashboardForRole(existingUser.role) + '">' + dashLabel + '</a>' +
        '<button type="button" class="btn btn-outline btn-small" data-logout>Se déconnecter</button></div>';
    }
    sessionNotice.innerHTML = html;
    sessionNotice.hidden = false;
    ML.bindLogout(sessionNotice);
  }

  if (roleSelect) {
    var roleParam = (params.get("role") || "").toLowerCase();
    if (roleParam === "doctor" || roleParam === "patient") {
      roleSelect.value = roleParam;
    }
    roleSelect.addEventListener("change", refreshRoleFields);
    refreshRoleFields();
  }

  roleOptions.forEach(function (option, index) {
    option.addEventListener("click", function () {
      if (roleSelect) {
        roleSelect.value = option.dataset.role || "patient";
        roleSelect.dispatchEvent(new Event("change"));
      }
    });
    option.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        var nextIdx = (index + (event.key === "ArrowRight" ? 1 : roleOptions.length - 1)) % roleOptions.length;
        roleOptions[nextIdx].click();
        roleOptions[nextIdx].focus();
      }
    });
  });

  var submitBtn = document.getElementById("register-submit");
  if (submitBtn && roleSelect) {
    function syncSubmitLabel() {
      submitBtn.textContent = roleSelect.value === "doctor" ? "Créer mon compte médecin" : "Créer mon compte patient";
    }
    roleSelect.addEventListener("change", syncSubmitLabel);
    syncSubmitLabel();
  }

  var forgotBtn = document.getElementById("forgot-password-btn");
  var loginInfo = document.getElementById("login-info");
  if (forgotBtn && loginInfo) {
    forgotBtn.addEventListener("click", function () {
      loginInfo.hidden = false;
      loginInfo.innerHTML =
        'Ce prototype fonctionne uniquement dans votre navigateur sans envoi d’email. Utilisez le mot de passe défini à l’inscription ou <a href="' +
        ML.esc(authNext ? "register.html?next=" + encodeURIComponent(authNext) : "register.html") +
        '" style="color:var(--primary);font-weight:600;text-decoration:underline">créez un nouveau compte</a>.';
    });
  }

  var registerForm = document.getElementById("register-form");
  if (registerForm) {
    var registerError = document.getElementById("form-error");
    registerForm.addEventListener("input", function () { ML.clearError(registerError); });
    registerForm.addEventListener("submit", function (event) {
      event.preventDefault();
      ML.clearError(registerError);
      var name = document.getElementById("name").value.trim();
      var email = ML.normalizeEmail(document.getElementById("email").value);
      var phone = document.getElementById("phone").value.trim();
      var password = document.getElementById("password").value;
      var role = roleSelect ? roleSelect.value : "patient";
      var specialty = specialtyInput ? specialtyInput.value.trim() : "";
      var address = addressInput ? addressInput.value.trim() : "";

      if (name.length < 2) { ML.showError(registerError, "Veuillez saisir votre nom complet."); return; }
      if (!ML.isValidEmail(email)) { ML.showError(registerError, "Veuillez saisir une adresse email valide."); return; }
      if (!ML.isValidPhone(phone)) { ML.showError(registerError, "Veuillez saisir un numéro de téléphone valide."); return; }
      if (password.length < 4) { ML.showError(registerError, "Le mot de passe doit contenir au moins 4 caractères (démo)."); return; }
      if (role === "doctor" && !specialty) { ML.showError(registerError, "Choisissez une spécialité pour votre compte médecin."); return; }
      if (role === "doctor" && address.length < 4) { ML.showError(registerError, "Indiquez l'adresse de votre cabinet."); return; }
      if (ML.findUserByEmail(email)) { ML.showError(registerError, "Un compte existe déjà avec cet email. Connectez-vous."); return; }

      var user = { name: name, email: email, phone: phone, passwordHash: ML.hashPassword(password), role: role, createdAt: new Date().toISOString() };
      var previousDoctors = null;
      if (role === "doctor") {
        var doctors = ML.parseJSON("medilink_doctors", []);
        if (!Array.isArray(doctors)) doctors = [];
        previousDoctors = doctors.slice();
        var doctorId = Date.now();
        while (doctors.some(function (doctor) { return Number(doctor.id) === doctorId; })) doctorId += 1;
        user.doctorId = doctorId;
        var addressParts = address.split(",").map(function (part) { return part.trim(); }).filter(Boolean);
        var cityPart = addressParts.length ? addressParts[addressParts.length - 1] : "Maroc";
        doctors.push({ id: doctorId, name: name, specialty: specialty, city: cityPart, address: address, phone: phone, rating: 0, reviews: 0, price: 200, emoji: "🩺", photo: "", tag: "En cabinet", insurances: "CNSS", description: "Médecin récemment inscrit sur MediLink.", slots: [] });
        if (!ML.saveJSON("medilink_doctors", doctors)) { ML.showError(registerError, "Impossible d'enregistrer le profil médecin dans ce navigateur."); return; }
      }
      var users = ML.getUsers();
      users.push(user);
      if (!ML.saveUsers(users)) {
        if (previousDoctors !== null) ML.saveJSON("medilink_doctors", previousDoctors);
        ML.showError(registerError, "Impossible d'enregistrer le compte dans ce navigateur.");
        return;
      }
      if (!ML.setSession(email)) { ML.showError(registerError, "Impossible d'ouvrir la session dans ce navigateur."); return; }
      redirectAfterAuth(user);
    });
  }

  var loginForm = document.getElementById("login-form");
  if (loginForm) {
    var loginError = document.getElementById("form-error");
    loginForm.addEventListener("input", function () { ML.clearError(loginError); });
    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();
      ML.clearError(loginError);
      var email = ML.normalizeEmail(document.getElementById("email").value);
      var password = document.getElementById("password").value;
      if (!ML.isValidEmail(email) || !password) { ML.showError(loginError, "Saisissez votre email et votre mot de passe."); return; }
      var user = ML.findUserByEmail(email);
      if (!user) { ML.showError(loginError, "Compte introuvable. Créez d'abord un compte de démonstration."); return; }
      var valid = user.passwordHash ? user.passwordHash === ML.hashPassword(password) : user.password === password;
      if (!valid) { ML.showError(loginError, "Email ou mot de passe incorrect."); return; }
      if (!user.passwordHash) {
        user.passwordHash = ML.hashPassword(password);
        delete user.password;
        var users = ML.getUsers();
        var index = users.findIndex(function (item) { return ML.normalizeEmail(item.email) === email; });
        if (index !== -1) { users[index] = user; ML.saveUsers(users); }
      }
      if (!ML.setSession(email)) { ML.showError(loginError, "Impossible d'ouvrir la session dans ce navigateur."); return; }
      redirectAfterAuth(user);
    });
  }

  updateAuthLinks();
  ML.bindLogout(document);
});
