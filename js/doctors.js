/* MediLink — recherche de médecins (design Stitch : filtres + tri) */
document.addEventListener("DOMContentLoaded", function () {
  var params = new URLSearchParams(location.search);
  var nameInput = document.getElementById("search-name");
  var cityInput = document.getElementById("search-city");
  var specSelect = document.getElementById("search-specialty");
  var ratingSelect = document.getElementById("search-rating");
  var feeInput = document.getElementById("search-maxfee");
  var feeValue = document.getElementById("fee-value");
  var availSelect = document.getElementById("search-availability");
  var sortSelect = document.getElementById("search-sort");
  var resetBtn = document.getElementById("reset-filters");
  var countEl = document.getElementById("results-count");
  var out = document.getElementById("doctor-results");
  if (!nameInput || !cityInput || !specSelect || !out) return;

  function normalizeText(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function addDaysISO(days) { var d = new Date(); d.setDate(d.getDate() + days); return ML.todayISO().replace(/^\d{4}-\d{2}-\d{2}$/, function(){ return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }); }
  function hasAvailability(d, mode) {
    if (mode === "any") return true;
    var until = mode === "today" ? ML.todayISO() : addDaysISO(7);
    var custom = ML.parseJSON("medilink_custom_slots", []);
    var customDates = (Array.isArray(custom) ? custom : []).filter(function(s){ return Number(s.doctorId) === Number(d.id) && s.date >= ML.todayISO() && s.date <= until; });
    if (customDates.length) return true;
    return Array.isArray(d.slots) && d.slots.length > 0;
  }

  nameInput.value = params.get("search") || "";
  cityInput.value = params.get("city") || "";
  var specialtyParam = params.get("specialty");
  if (specialtyParam) {
    var hasOption = Array.from(specSelect.options).some(function (o) { return o.value === specialtyParam; });
    if (hasOption) specSelect.value = specialtyParam;
  }

  function render() {
    var q = normalizeText(nameInput.value);
    var c = normalizeText(cityInput.value);
    var s = specSelect.value;
    var minRating = ratingSelect ? Number(ratingSelect.value || 0) : 0;
    var maxFee = feeInput ? Number(feeInput.value || 400) : 400;
    var avail = availSelect ? availSelect.value : "any";
    var sort = sortSelect ? sortSelect.value : "rating";
    if (feeValue) feeValue.textContent = maxFee + " MAD";
    var list = getDoctors().filter(function (d) {
      var matchesText = normalizeText(d.name).indexOf(q) !== -1 || normalizeText(d.specialty).indexOf(q) !== -1 || normalizeText(d.address).indexOf(q) !== -1;
      var matchesCity = normalizeText(d.city).indexOf(c) !== -1;
      var matchesSpec = !s || d.specialty === s;
      var matchesRating = !d.rating || d.rating >= minRating;
      var matchesFee = !d.price || d.price <= maxFee;
      return matchesText && matchesCity && matchesSpec && matchesRating && matchesFee && hasAvailability(d, avail);
    });
    list.sort(function (a, b) {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "reviews") return b.reviews - a.reviews;
      if (sort === "name") return a.name.localeCompare(b.name);
      return (b.rating || 0) - (a.rating || 0) || b.reviews - a.reviews;
    });
    if (countEl) countEl.innerHTML = list.length ? "<strong>" + list.length + "</strong> médecin" + (list.length > 1 ? "s" : "") + " vérifié" + (list.length > 1 ? "s" : "") : "Aucun médecin trouvé";
    out.innerHTML = list.length ? list.map(function (d) {
      return '<article class="doctor-card"><div class="doctor-top">'+doctorAvatarHTML(d)+"<div><h3>"+ML.esc(d.name)+' <span class="verified" title="Médecin vérifié">✔</span></h3><p class="doctor-specialty">'+ML.esc(d.specialty)+"</p><p>"+ML.esc(d.address)+'</p></div></div><p class="doctor-desc">'+ML.esc(d.description)+'</p><p class="doctor-quick-info"><span>◷ '+ML.esc(d.experience||"Profil à compléter")+'</span><span>◉ '+ML.esc((d.consultationModes||["Cabinet"]).join(" · "))+'</span></p><div class="doctor-meta"><span class="stars">★ '+ML.esc(d.rating)+' <span class="reviews">('+ML.esc(d.reviews)+' avis)</span></span>'+(d.tag?'<span class="tag">'+ML.esc(d.tag)+"</span>":"")+'</div><div class="mini-slots">'+doctorMiniSlots(d,4)+'</div><div class="doctor-foot"><span class="fee"><small>Consultation</small><strong>'+ML.esc(d.price)+' MAD</strong></span><a class="btn btn-primary btn-small" href="doctor.html?id='+ML.esc(d.id)+'">Voir &amp; réserver</a></div></article>';
    }).join("") : '<div class="panel empty-state">Aucun médecin ne correspond à votre recherche. Essayez d\'élargir vos filtres.</div>';
  }

  [nameInput, cityInput].forEach(function (el) { el.addEventListener("input", render); });
  [specSelect, ratingSelect, availSelect, sortSelect].forEach(function (el) { if (el) el.addEventListener("change", render); });
  if (feeInput) feeInput.addEventListener("input", render);
  if (resetBtn) resetBtn.addEventListener("click", function () {
    nameInput.value = ""; cityInput.value = ""; specSelect.value = "";
    if (ratingSelect) ratingSelect.value = "0";
    if (feeInput) feeInput.value = "400";
    if (availSelect) availSelect.value = "any";
    if (sortSelect) sortSelect.value = "rating";
    render();
  });
  render();
});
