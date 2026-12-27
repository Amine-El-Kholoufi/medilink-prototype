/* MediLink — inscription et connexion */
document.addEventListener("DOMContentLoaded", function () {
  var roleSelect = document.getElementById("role");
  var specialtyWrap = document.getElementById("specialty-wrap");
  var addressWrap = document.getElementById("address-wrap");
  var specialtyInput = document.getElementById("specialty");
  var addressInput = document.getElementById("address");
  var authNext = ML.safeNext(new URLSearchParams(location.search).get("next"));

  function refreshRoleFields() {
    if (!roleSelect) return;
    var isDoctor = roleSelect.value === "doctor";
    if (specialtyWrap) specialtyWrap.style.display = isDoctor ? "flex" : "none";
    if (addressWrap) addressWrap.style.display = isDoctor ? "flex" : "none";
    if (specialtyInput) specialtyInput.required = isDoctor;
    if (addressInput) addressInput.required = isDoctor;
  }

  function updateAuthLinks() {
    if (!authNext) return;
    document.querySelectorAll("a[href='register.html'], a[href='login.html']").forEach(function (link) {
      var target = link.getAttribute("href").split("?")[0];
      link.setAttribute("href", target + "?next=" + encodeURIComponent(authNext));
    });
  }

  function redirectAfterAuth(user) {
    if (user && user.role === "patient" && authNext) {
      location.href = authNext;
      return;
    }
    location.href = user && user.role === "doctor" ? "doctor/dashboard.html" : "patient/dashboard.html";
  }

  if (roleSelect) {
    roleSelect.addEventListener("change", refreshRoleFields);
    refreshRoleFields();
  }

  document.querySelectorAll(".role-option").forEach(function (option) {
    option.addEventListener("click", function () {
      document.querySelectorAll(".role-option").forEach(function (item) {
        item.classList.remove("selected");
        item.setAttribute("aria-pressed", "false");
      });
      option.classList.add("selected");
      option.setAttribute("aria-pressed", "true");
      if (roleSelect) {
        roleSelect.value = option.dataset.role || "patient";
        roleSelect.dispatchEvent(new Event("change"));
      }
    });
  });

  var submitBtn = document.getElementById("register-submit");
  if (submitBtn && roleSelect) {
    roleSelect.addEventListener("change", function () {
      submitBtn.textContent = roleSelect.value === "doctor" ? "Créer mon compte médecin" : "Créer mon compte patient";
    });
    submitBtn.textContent = roleSelect.value === "doctor" ? "Créer mon compte médecin" : "Créer mon compte patient";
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
      if (role === "doctor") {
        var doctors = ML.parseJSON("medilink_doctors", []);
        if (!Array.isArray(doctors)) doctors = [];
        var doctorId = Date.now();
        while (doctors.some(function (doctor) { return Number(doctor.id) === doctorId; })) doctorId += 1;
        user.doctorId = doctorId;
        var cityPart = (address.split(",").pop() || "").trim();
        doctors.push({ id: doctorId, name: name, specialty: specialty, city: cityPart || "Maroc", address: address, phone: phone, rating: 0, reviews: 0, price: 200, emoji: "🩺", photo: "", tag: "En cabinet", insurances: "CNSS", description: "Médecin récemment inscrit sur MediLink.", slots: [] });
        if (!ML.saveJSON("medilink_doctors", doctors)) { ML.showError(registerError, "Impossible d'enregistrer le profil médecin dans ce navigateur."); return; }
      }
      var users = ML.getUsers();
      users.push(user);
      if (!ML.saveUsers(users) || !ML.setSession(email)) { ML.showError(registerError, "Impossible d'enregistrer le compte dans ce navigateur."); return; }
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
