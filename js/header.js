/* MediLink — menu mobile de l'en-tête public (design Stitch) */
document.addEventListener("DOMContentLoaded", function () {
  var menu = document.querySelector(".menu-toggle");
  if (!menu) return;
  menu.addEventListener("click", function () {
    var nav = document.querySelector(".main-nav");
    var actions = document.querySelector(".header-actions");
    if (!nav) return;
    var isOpen = nav.classList.toggle("nav-open");
    menu.setAttribute("aria-expanded", isOpen ? "true" : "false");
    menu.textContent = isOpen ? "✕" : "☰";
    if (actions) actions.classList.toggle("nav-open", isOpen);
  });
});
