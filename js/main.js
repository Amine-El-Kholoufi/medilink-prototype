/* MediLink — page d'accueil (design Stitch) */
document.addEventListener("DOMContentLoaded", function () {
  var featured = document.getElementById("featured-doctors");
  if (featured && typeof DEMO_DOCTORS !== "undefined") {
    featured.innerHTML = DEMO_DOCTORS.slice(0, 3).map(function (d) {
      return '<article class="doctor-card"><div class="doctor-top">'+doctorAvatarHTML(d)+"<div><h3>"+ML.esc(d.name)+' <span class="verified" title="Médecin vérifié">✔</span></h3><p class="doctor-specialty">'+ML.esc(d.specialty)+"</p><p>"+ML.esc(d.address.split(",").slice(-2).join(",").trim())+'</p></div></div><p class="doctor-quick-info"><span>◷ '+ML.esc(d.experience||"Profil à compléter")+'</span><span>◉ '+ML.esc((d.consultationModes||["Cabinet"]).join(" · "))+'</span></p><div class="doctor-meta"><span class="stars">★ '+ML.esc(d.rating)+' <span class="reviews">('+ML.esc(d.reviews)+' avis)</span></span>'+(d.tag?'<span class="tag">'+ML.esc(d.tag)+"</span>":"")+'</div><div class="mini-slots">'+doctorMiniSlots(d,3)+'</div><div class="doctor-foot"><span class="fee"><small>Consultation</small><strong>'+ML.esc(d.price)+' MAD</strong></span><a class="btn btn-primary btn-small" href="doctor.html?id='+ML.esc(d.id)+'">Réserver</a></div></article>';
    }).join("");
  }
  var search = document.getElementById("home-search");
  if (search) {
    search.addEventListener("submit", function (e) {
      e.preventDefault();
      var s = document.getElementById("home-specialty").value;
      var c = document.getElementById("home-city").value;
      location.href = "doctors.html?search=" + encodeURIComponent(s) + "&city=" + encodeURIComponent(c);
    });
  }
  var menu = document.querySelector(".menu-toggle");
  if (menu) {
    menu.addEventListener("click", function () {
      var nav = document.querySelector(".main-nav");
      var actions = document.querySelector(".header-actions");
      if (!nav) return;
      var isOpen = nav.classList.toggle("nav-open");
      menu.setAttribute("aria-expanded", isOpen ? "true" : "false");
      menu.textContent = isOpen ? "✕" : "☰";
      if (actions) actions.classList.toggle("nav-open", isOpen);
    });
  }
});
