/* MediLink — barre latérale mobile + identité utilisateur (design Stitch) */
document.addEventListener("DOMContentLoaded", function () {
  var user = ML.getCurrentUser();
  var nameEl = document.getElementById("side-name");
  var roleEl = document.getElementById("side-role");
  var avatarEl = document.getElementById("side-avatar");
  if (user && nameEl) {
    nameEl.textContent = user.name;
    if (roleEl) roleEl.textContent = (user.role === "doctor" ? "Médecin" : "Patient") + " · Maroc";
    if (avatarEl) {
      var parts = String(user.name || "?").trim().split(/\s+/);
      avatarEl.textContent = ((parts[0] || "?")[0] + (parts[1] ? parts[1][0] : "")).toUpperCase();
    }
  }
  document.querySelectorAll("[data-menu-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var sb = document.getElementById("sidebar");
      if (sb) sb.classList.toggle("open");
    });
  });
});
