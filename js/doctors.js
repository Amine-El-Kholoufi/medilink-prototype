/* MediLink — recherche de médecins (filtres + tri) */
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

  function normalizeText(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function hasAvailability(doctor, mode) {
    if (mode === "any") return true;
    var days = mode === "today" ? 1 : 7;
    var today = ML.todayISO();
    for (var offset = 0; offset < days; offset++) {
      var date = ML.addDaysISO(today, offset);
      if (getAvailableSlots(doctor, date).length > 0) return true;
    }
    return false;
  }

  nameInput.value = params.get("search") || "";
  cityInput.value = params.get("city") || "";
  var specialtyParam = params.get("specialty");
  if (specialtyParam) {
    var targetSpec = normalizeText(specialtyParam);
    var matchedOption = Array.from(specSelect.options).find(function (o) {
      return o.value && normalizeText(o.value) === targetSpec;
    });
    if (matchedOption) specSelect.value = matchedOption.value;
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
      var matchesText =
        !q ||
        normalizeText(d.name).indexOf(q) !== -1 ||
        normalizeText(d.specialty).indexOf(q) !== -1 ||
        normalizeText(d.address).indexOf(q) !== -1 ||
        normalizeText(d.city).indexOf(q) !== -1;
      var matchesCity = !c || normalizeText(d.city).indexOf(c) !== -1 || normalizeText(d.address).indexOf(c) !== -1;
      var matchesSpec = !s || d.specialty === s;
      var matchesRating = (Number(d.rating) || 0) >= minRating;
      var matchesFee = (Number(d.price) || 0) <= maxFee;
      return matchesText && matchesCity && matchesSpec && matchesRating && matchesFee && hasAvailability(d, avail);
    });
    list.sort(function (a, b) {
      if (sort === "price-asc") return (Number(a.price) || 0) - (Number(b.price) || 0);
      if (sort === "price-desc") return (Number(b.price) || 0) - (Number(a.price) || 0);
      if (sort === "reviews") return (Number(b.reviews) || 0) - (Number(a.reviews) || 0);
      if (sort === "name") return String(a.name || "").localeCompare(String(b.name || ""), "fr");
      return (Number(b.rating) || 0) - (Number(a.rating) || 0) || (Number(b.reviews) || 0) - (Number(a.reviews) || 0);
    });
    if (countEl) {
      countEl.innerHTML = list.length
        ? "<strong>" + list.length + "</strong> médecin" + (list.length > 1 ? "s" : "") + " vérifié" + (list.length > 1 ? "s" : "")
        : "Aucun médecin trouvé";
    }
    out.innerHTML = list.length ? list.map(function (d) {
      var ratingText = d.rating > 0
        ? '<span class="stars">★ ' + ML.esc(ML.formatRating(d.rating)) + ' <span class="reviews">(' + ML.esc(d.reviews) + " avis)</span></span>"
        : '<span class="reviews">Nouveau profil</span>';
      return '<article class="doctor-card"><div class="doctor-top">' + doctorAvatarHTML(d) + "<div><h3>" + ML.esc(d.name) + ' <span class="verified" title="Médecin vérifié">✔</span></h3><p class="doctor-specialty">' + ML.esc(d.specialty) + "</p><p>" + ML.esc(d.address) + '</p></div></div><p class="doctor-desc">' + ML.esc(d.description) + '</p><p class="doctor-quick-info"><span>◷ ' + ML.esc(d.experience || "Profil à compléter") + '</span><span>◉ ' + ML.esc((d.consultationModes || ["Cabinet"]).join(" · ")) + '</span></p><div class="doctor-meta">' + ratingText + (d.tag ? '<span class="tag">' + ML.esc(d.tag) + "</span>" : "") + '</div><div class="mini-slots">' + doctorMiniSlots(d, 4, true) + '</div><div class="doctor-foot"><span class="fee"><small>Consultation</small><strong>' + ML.esc(d.price) + ' MAD</strong></span><a class="btn btn-primary btn-small" href="doctor.html?id=' + encodeURIComponent(d.id) + '">Voir &amp; réserver</a></div></article>';
    }).join("") : '<div class="panel empty-state">Aucun médecin ne correspond à votre recherche. Essayez d\'élargir vos filtres.</div>';
  }

  [nameInput, cityInput].forEach(function (el) { el.addEventListener("input", render); });
  [specSelect, ratingSelect, availSelect, sortSelect].forEach(function (el) { if (el) el.addEventListener("change", render); });
  if (feeInput) feeInput.addEventListener("input", render);
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      nameInput.value = "";
      cityInput.value = "";
      specSelect.value = "";
      if (ratingSelect) ratingSelect.value = "0";
      if (feeInput) feeInput.value = "400";
      if (availSelect) availSelect.value = "any";
      if (sortSelect) sortSelect.value = "rating";
      if (window.history && history.replaceState && location.search) {
        try { history.replaceState(null, "", location.pathname); } catch (e) {}
      }
      render();
    });
  }
  render();
});
