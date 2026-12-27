/* MediLink — barre latérale mobile + identité utilisateur */
document.addEventListener("DOMContentLoaded", function () {
  var user = ML.getCurrentUser();
  var nameEl = document.getElementById("side-name");
  var roleEl = document.getElementById("side-role");
  var avatarEl = document.getElementById("side-avatar");
  var sb = document.getElementById("sidebar");
  var toggles = document.querySelectorAll("[data-menu-toggle]");

  if (user && nameEl) {
    nameEl.textContent = user.name;
    if (roleEl) roleEl.textContent = (user.role === "doctor" ? "Médecin" : "Patient") + " · Maroc";
    if (avatarEl) {
      var parts = String(user.name || "?").trim().split(/\s+/);
      avatarEl.textContent = ((parts[0] || "?")[0] + (parts[1] ? parts[1][0] : "")).toUpperCase();
    }
  }

  if (!sb) return;

  var backdrop = document.createElement("div");
  backdrop.className = "sidebar-backdrop";
  backdrop.hidden = true;
  document.body.appendChild(backdrop);

  function setSidebarOpen(open) {
    sb.classList.toggle("open", open);
    backdrop.hidden = !open;
    document.body.classList.toggle("sidebar-is-open", open);
    toggles.forEach(function (btn) {
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    });
  }

  toggles.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setSidebarOpen(!sb.classList.contains("open"));
    });
  });

  backdrop.addEventListener("click", function () { setSidebarOpen(false); });

  sb.querySelectorAll(".side-link").forEach(function (link) {
    link.addEventListener("click", function () {
      if (window.innerWidth <= 900) setSidebarOpen(false);
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && sb.classList.contains("open")) {
      setSidebarOpen(false);
      if (toggles[0]) toggles[0].focus();
    }
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 900 && sb.classList.contains("open")) {
      setSidebarOpen(false);
    }
  });
});
