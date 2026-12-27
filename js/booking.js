/* MediLink — profil médecin et réservation */
document.addEventListener("DOMContentLoaded", function () {
  var id = Number(new URLSearchParams(location.search).get("id"));
  var all = getDoctors();
  var doctor = all.find(function (item) { return Number(item.id) === id; });
  var profile = document.getElementById("doctor-profile");
  var detailsEl = document.getElementById("doctor-details");
  var reviewsEl = document.getElementById("doctor-reviews");
  var breadcrumb = document.getElementById("breadcrumb-name");
  var feeEl = document.getElementById("booking-fee");
  var dateInput = document.getElementById("booking-date");
  var slotsEl = document.getElementById("slots");
  var btn = document.getElementById("book-btn");
  var waitBtn = document.getElementById("waitlist-btn");
  var soonestBtn = document.getElementById("soonest-btn");
  var soonestStatus = document.getElementById("soonest-status");
  var availabilityStatus = document.getElementById("booking-availability-status");
  var reasonInput = document.getElementById("booking-reason");
  var selected = "";
  var consultType = "Cabinet";

  function escList(items) { return (Array.isArray(items) ? items : []).map(function (item) { return ML.esc(item); }).join(" · "); }
  function credentialList(items) {
    return (Array.isArray(items) ? items : []).map(function (item) {
      return '<li><strong>' + ML.esc(item.title || "Diplôme") + '</strong><span>' + ML.esc(item.institution || "Établissement non renseigné") + '</span><small>' + ML.esc(item.period || "Période non renseignée") + '</small></li>';
    }).join("");
  }
  function serviceTags(items) { return (Array.isArray(items) ? items : []).map(function (item) { return '<span class="service-tag">' + ML.esc(item) + '</span>'; }).join(""); }

  if (!doctor) {
    if (profile) profile.innerHTML = '<div class="empty-state">Ce profil médecin est introuvable. <a href="doctors.html">Retourner à la recherche</a></div>';
    if (btn) btn.disabled = true;
    if (waitBtn) waitBtn.disabled = true;
    return;
  }

  dateInput.min = ML.todayISO();
  dateInput.value = DEMO_DATE;
  if (breadcrumb) breadcrumb.textContent = doctor.name;
  if (feeEl) feeEl.textContent = doctor.price + " MAD";
  profile.innerHTML = '<div class="profile-head">' + doctorAvatarHTML(doctor, "profile-photo") + "<div><h2>" + ML.esc(doctor.name) + ' <span class="tag">✔ Vérifié CNOM</span></h2><p class="spec">' + ML.esc(doctor.specialty) + '</p><p class="stars">★ ' + ML.esc(doctor.rating) + ' <span class="reviews">(' + ML.esc(doctor.reviews) + ' avis vérifiés)</span></p><p class="addr">⌖ ' + ML.esc(doctor.address) + "</p></div></div>" + '<p class="profile-description">' + ML.esc(doctor.description) + "</p>" + '<div class="info-row"><div class="info-item"><small>▤ Tarif de consultation</small><span class="mono">' + ML.esc(doctor.price) + ' MAD</span></div><div class="info-item"><small>🛡 Assurances acceptées</small><span>' + ML.esc(doctor.insurances || "CNSS") + '</span></div><div class="info-item"><small>☎ Téléphone du cabinet</small><span class="mono">' + ML.esc(doctor.phone) + "</span></div></div>";

  if (detailsEl) {
    detailsEl.innerHTML = '<div class="detail-heading"><div><span class="eyebrow">Profil professionnel</span><h2>Parcours, diplômes et expertise</h2></div><span class="demo-note">Informations de démonstration à confirmer</span></div>' +
      '<div class="profile-facts"><div class="profile-fact"><small>Expérience</small><strong>' + ML.esc(doctor.experience) + '</strong></div><div class="profile-fact"><small>Langues parlées</small><strong>' + escList(doctor.languages) + '</strong></div><div class="profile-fact"><small>Consultation</small><strong>' + escList(doctor.consultationModes) + '</strong></div><div class="profile-fact"><small>Horaires indicatifs</small><strong>' + ML.esc(doctor.clinicHours) + '</strong></div></div>' +
      '<div class="detail-columns"><div><h3>Études et diplômes</h3><ul class="credential-list">' + credentialList(doctor.education) + '</ul></div><div><h3>Certificats et formations</h3><ul class="credential-list">' + credentialList(doctor.certificates) + '</ul></div></div>' +
      '<div class="services-block"><h3>Domaines de prise en charge</h3><div class="service-tags">' + serviceTags(doctor.services) + '</div></div>';
  }

  var reviews = (typeof DEMO_REVIEWS !== "undefined" && DEMO_REVIEWS[doctor.id]) ? DEMO_REVIEWS[doctor.id] : [];
  if (reviewsEl) {
    reviewsEl.innerHTML = reviews.length ? reviews.map(function (review) {
      var stars = "";
      for (var i = 0; i < 5; i++) stars += i < review.stars ? "★" : "☆";
      return '<div class="review"><div class="review-head"><b>' + ML.esc(review.name) + "</b><span>" + ML.esc(review.when) + '</span></div><div class="stars">' + stars + "</div><p>" + ML.esc(review.text) + "</p></div>";
    }).join("") : '<div class="empty-state">Aucun avis pour le moment.</div>';
  }

  document.querySelectorAll(".type-option").forEach(function (option) {
    option.addEventListener("click", function () {
      document.querySelectorAll(".type-option").forEach(function (item) { item.classList.remove("selected"); item.setAttribute("aria-pressed", "false"); });
      option.classList.add("selected"); option.setAttribute("aria-pressed", "true"); consultType = option.dataset.type || "Cabinet";
    });
  });

  function availableSlots() { return getDoctorSlots(doctor, dateInput.value); }
  function bookedTimes() { return getAppointments().filter(function (appointment) { return Number(appointment.doctorId) === Number(doctor.id) && appointment.date === dateInput.value && appointment.status !== "Annulé"; }).map(function (appointment) { return appointment.time; }); }
  function addDaysISO(iso, days) { var date = new Date(iso + "T00:00:00"); date.setDate(date.getDate() + days); return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0"); }
  function findSoonestSlot() {
    var start = ML.todayISO();
    for (var day = 0; day <= 60; day++) {
      var date = addDaysISO(start, day);
      var booked = getAppointments().filter(function (appointment) { return Number(appointment.doctorId) === Number(doctor.id) && appointment.date === date && appointment.status !== "Annulé"; }).map(function (appointment) { return appointment.time; });
      var slot = getDoctorSlots(doctor, date).find(function (time) { return booked.indexOf(time) === -1; });
      if (slot) return { date: date, time: slot };
    }
    return null;
  }
  function render() {
    selected = ""; btn.disabled = true;
    var booked = bookedTimes(); var slots = availableSlots();
    if (availabilityStatus) availabilityStatus.textContent = booked.length ? booked.length + " créneau" + (booked.length > 1 ? "x" : "") + " déjà validé" + (booked.length > 1 ? "s" : "") + " pour cette date. Ils ne peuvent pas être repris." : "Aucun rendez-vous déjà validé pour cette date.";
    slotsEl.innerHTML = slots.length ? slots.map(function (time) { var disabled = booked.indexOf(time) !== -1; return '<button type="button" class="slot" data-time="' + ML.esc(time) + '"' + (disabled ? " disabled aria-label=\"Créneau déjà réservé\"" : "") + ">" + ML.esc(time) + "</button>"; }).join("") : '<div class="empty-state">Aucun créneau pour ce jour.</div>';
    slotsEl.querySelectorAll(".slot:not(:disabled)").forEach(function (slot) { slot.addEventListener("click", function () { slotsEl.querySelectorAll(".slot").forEach(function (item) { item.classList.remove("selected"); }); slot.classList.add("selected"); selected = slot.dataset.time; btn.disabled = false; }); });
  }
  function requirePatient() {
    var user = ML.getCurrentUser();
    if (user && user.role === "patient") return user;
    if (!user) { location.href = ML.loginUrlWithNext(); return null; }
    alert("La réservation est réservée aux comptes patient.");
    return null;
  }

  dateInput.addEventListener("change", render);
  if (soonestBtn) soonestBtn.addEventListener("click", function () {
    var soonest = findSoonestSlot();
    if (!soonest) { if (soonestStatus) soonestStatus.textContent = "Aucun créneau libre trouvé dans les 60 prochains jours."; return; }
    dateInput.value = soonest.date;
    render();
    slotsEl.querySelectorAll(".slot").forEach(function (slot) { if (slot.dataset.time === soonest.time) slot.click(); });
    if (soonestStatus) soonestStatus.textContent = "Premier créneau sélectionné : " + soonest.date + " à " + soonest.time + ".";
  });
  btn.addEventListener("click", function () {
    var user = requirePatient();
    if (!user || !selected) return;
    if (!dateInput.value || dateInput.value < ML.todayISO()) { alert("Veuillez choisir une date valide."); return; }
    if (bookedTimes().indexOf(selected) !== -1) { alert("Ce créneau vient d'être réservé. Veuillez en choisir un autre."); render(); return; }
    var appointments = getAppointments();
    appointments.push({ id: Date.now(), doctorId: doctor.id, doctorName: doctor.name, specialty: doctor.specialty, price: doctor.price, type: consultType, reason: reasonInput ? reasonInput.value.trim() : "", patientName: user.name, patientEmail: ML.normalizeEmail(user.email), phone: user.phone, date: dateInput.value, time: selected, status: "Confirmé", createdAt: new Date().toISOString() });
    if (!saveAppointments(appointments)) { alert("Impossible d'enregistrer la réservation dans ce navigateur."); return; }
    alert("Votre consultation a été réservée avec succès !");
    location.href = "patient/appointments.html";
  });

  if (waitBtn) waitBtn.addEventListener("click", function () {
    var user = requirePatient();
    if (!user) return;
    if (!dateInput.value || dateInput.value < ML.todayISO()) { alert("Veuillez choisir une date valide."); return; }
    var list = ML.parseJSON("medilink_waitlist", []); if (!Array.isArray(list)) list = [];
    var email = ML.normalizeEmail(user.email);
    var duplicate = list.some(function (item) { return Number(item.doctorId) === Number(doctor.id) && item.date === dateInput.value && ML.normalizeEmail(item.patientEmail) === email; });
    if (duplicate) { alert("Vous êtes déjà inscrit sur cette liste d'attente pour cette date."); return; }
    list.push({ id: Date.now(), doctorId: doctor.id, date: dateInput.value, patient: user.name, patientEmail: email });
    if (!ML.saveJSON("medilink_waitlist", list)) { alert("Impossible d'enregistrer la liste d'attente."); return; }
    alert("Vous avez rejoint la liste d'attente pour un créneau plus tôt (simulation).");
    location.href = "patient/waiting-list.html";
  });
  render();
});
