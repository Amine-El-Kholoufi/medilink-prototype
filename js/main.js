/* MediLink — page d'accueil */
document.addEventListener("DOMContentLoaded", function () {
  var featured = document.getElementById("featured-doctors");
  if (featured && typeof DEMO_DOCTORS !== "undefined") {
    featured.innerHTML = DEMO_DOCTORS.slice(0, 3).map(function (d) {
      var loc = d.address ? d.address.split(",").slice(-2).join(",").trim() : (d.city || "Maroc");
      var ratingText = d.rating > 0
        ? '<span class="stars">★ ' + ML.esc(ML.formatRating(d.rating)) + ' <span class="reviews">(' + ML.esc(d.reviews) + " avis)</span></span>"
        : '<span class="reviews">Nouveau profil</span>';
      return '<article class="doctor-card"><div class="doctor-top">' + doctorAvatarHTML(d) + "<div><h3>" + ML.esc(d.name) + ' <span class="verified" title="Médecin vérifié">✔</span></h3><p class="doctor-specialty">' + ML.esc(d.specialty) + "</p><p>" + ML.esc(loc) + '</p></div></div><p class="doctor-quick-info"><span>◷ ' + ML.esc(d.experience || "Profil à compléter") + '</span><span>◉ ' + ML.esc((d.consultationModes || ["Cabinet"]).join(" · ")) + '</span></p><div class="doctor-meta">' + ratingText + (d.tag ? '<span class="tag">' + ML.esc(d.tag) + "</span>" : "") + '</div><div class="mini-slots">' + doctorMiniSlots(d, 3, true) + '</div><div class="doctor-foot"><span class="fee"><small>Consultation</small><strong>' + ML.esc(d.price) + ' MAD</strong></span><a class="btn btn-primary btn-small" href="doctor.html?id=' + encodeURIComponent(d.id) + '">Réserver</a></div></article>';
    }).join("");
  }
  var search = document.getElementById("home-search");
  if (search) {
    search.addEventListener("submit", function (e) {
      e.preventDefault();
      var s = document.getElementById("home-specialty").value.trim();
      var c = document.getElementById("home-city").value;
      var query = new URLSearchParams();
      if (s) query.set("search", s);
      if (c) query.set("city", c);
      var qs = query.toString();
      location.href = "doctors.html" + (qs ? "?" + qs : "");
    });
  }
});
