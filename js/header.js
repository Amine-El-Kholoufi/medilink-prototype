/* MediLink — en-tête public : menu mobile + état de session connecté */
document.addEventListener("DOMContentLoaded", function () {
  var header = document.querySelector(".site-header");
  var menu = document.querySelector(".menu-toggle");
  var nav = document.querySelector(".main-nav");
  var actions = document.querySelector(".header-actions");
  var prefix = window.ML && ML.basePrefix ? ML.basePrefix() : "";

  if (actions && window.ML && typeof ML.getCurrentUser === "function") {
    var user = ML.getCurrentUser();
    if (user) {
      var spaceUrl = user.role === "doctor" ? prefix + "doctor/dashboard.html" : prefix + "patient/dashboard.html";
      var spaceLabel = user.role === "doctor" ? "Espace médecin" : "Espace patient";
      actions.innerHTML =
        '<a class="btn btn-primary btn-small" href="' + ML.esc(spaceUrl) + '">' + ML.esc(spaceLabel) + "</a>" +
        '<button type="button" class="btn btn-outline btn-small" data-logout>Déconnexion</button>';
      ML.bindLogout(actions);
    }
  }

  if (!menu || !header) return;

  function setMenuOpen(open) {
    header.classList.toggle("menu-open", open);
    if (nav) nav.classList.toggle("nav-open", open);
    if (actions) actions.classList.toggle("nav-open", open);
    menu.setAttribute("aria-expanded", open ? "true" : "false");
    menu.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    menu.textContent = open ? "✕" : "☰";
  }

  menu.addEventListener("click", function (event) {
    event.stopPropagation();
    setMenuOpen(!header.classList.contains("menu-open"));
  });

  if (nav) {
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setMenuOpen(false); });
    });
  }

  document.addEventListener("click", function (event) {
    if (header.classList.contains("menu-open") && !header.contains(event.target)) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && header.classList.contains("menu-open")) {
      setMenuOpen(false);
      menu.focus();
    }
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 900 && header.classList.contains("menu-open")) {
      setMenuOpen(false);
    }
  });
});
