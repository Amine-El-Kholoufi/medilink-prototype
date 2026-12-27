/* MediLink — profil médecin et réservation */
document.addEventListener("DOMContentLoaded", function () {
  var params = new URLSearchParams(location.search);
  var id = Number(params.get("id"));
  var preselectedTime = params.get("time") || "";
  var preselectedDate = params.get("date") || "";
  var all = getDoctors();
  var doctor = all.find(function (item) { return Number(item.id) === id; });
  var profile = document.getElementById("doctor-profile");
  var detailsEl = document.getElementById("doctor-details");
  var reviewsPanel = document.getElementById("reviews-panel");
  var reviewsEl = document.getElementById("doctor-reviews");
  var bookingPanel = document.getElementById("booking-panel");
  var breadcrumb = document.getElementById("breadcrumb-name");
  var feeEl = document.getElementById("booking-fee");
  var dateInput = document.getElementById("booking-date");
  var slotsEl = document.getElementById("slots");
  var btn = document.getElementById("book-btn");
  var waitBtn = document.getElementById("waitlist-btn");
  var soonestBtn = document.getElementById("soonest-btn");
  var soonestStatus = document.getElementById("soonest-status");
  var availabilityStatus = document.getElementById("booking-availability-status");
  var feedbackEl = document.getElementById("booking-feedback");
  var reasonInput = document.getElementById("booking-reason");
  var typeOptions = Array.from(document.querySelectorAll(".type-option"));
  var selected = "";
  var consultType = "Cabinet";

  function escList(items) { return (Array.isArray(items) ? items : []).map(function (item) { return ML.esc(item); }).join(" · "); }
  function credentialList(items) {
    return (Array.isArray(items) ? items : []).map(function (item) {
      return '<li><strong>' + ML.esc(item.title || "Diplôme") + '</strong><span>' + ML.esc(item.institution || "Établissement non renseigné") + '</span><small>' + ML.esc(item.period || "Période non renseignée") + '</small></li>';
    }).join("");
  }
  function serviceTags(items) { return (Array.isArray(items) ? items : []).map(function (item) { return '<span class="service-tag">' + ML.esc(item) + '</span>'; }).join(""); }
  function setFeedback(message, isHtml) {
    if (!feedbackEl) return;
    if (!message) {
      feedbackEl.hidden = true;
      feedbackEl.textContent = "";
      return;
    }
    if (isHtml) feedbackEl.innerHTML = message;
    else feedbackEl.textContent = message;
    feedbackEl.hidden = false;
  }

  if (!doctor) {
    if (breadcrumb) breadcrumb.textContent = "Médecin introuvable";
    if (profile) profile.innerHTML = '<div class="empty-state">Ce profil médecin est introuvable. <a href="doctors.html" style="color:var(--primary);font-weight:600;text-decoration:underline">Retourner à la recherche</a></div>';
    if (detailsEl) detailsEl.hidden = true;
    if (reviewsPanel) reviewsPanel.hidden = true;
    if (bookingPanel) {
      bookingPanel.hidden = true;
    } else {
      if (btn) btn.disabled = true;
      if (waitBtn) waitBtn.disabled = true;
      if (soonestBtn) soonestBtn.disabled = true;
      if (dateInput) dateInput.disabled = true;
      if (reasonInput) reasonInput.disabled = true;
      typeOptions.forEach(function (option) { option.disabled = true; });
    }
    return;
  }

  if (!dateInput || !slotsEl || !btn || !profile) return;

  var supportedModes = Array.isArray(doctor.consultationModes) && doctor.consultationModes.length ? doctor.consultationModes : ["Cabinet"];
  function selectMode(mode) {
    consultType = mode;
    typeOptions.forEach(function (item) {
      var active = item.dataset.type === mode;
      item.classList.toggle("selected", active);
      item.setAttribute("aria-checked", active ? "true" : "false");
    });
  }
  typeOptions.forEach(function (option) {
    var mode = option.dataset.type || "Cabinet";
    var allowed = supportedModes.indexOf(mode) !== -1;
    option.disabled = !allowed;
    option.title = allowed ? "" : "Non proposé par ce médecin";
    option.addEventListener("click", function () {
      if (option.disabled) return;
      selectMode(mode);
    });
  });
  selectMode(supportedModes.indexOf("Cabinet") !== -1 ? "Cabinet" : supportedModes[0]);

  var today = ML.todayISO();
  dateInput.min = today;
  dateInput.value = (ML.isValidDateISO(preselectedDate) && preselectedDate >= today) ? preselectedDate : DEMO_DATE;
  if (breadcrumb) breadcrumb.textContent = doctor.name;
  document.title = doctor.name + " — MediLink Maroc";
  if (feeEl) feeEl.textContent = doctor.price + " MAD";

  var ratingLine = doctor.rating > 0
    ? '<p class="stars">★ ' + ML.esc(ML.formatRating(doctor.rating)) + ' <span class="reviews">(' + ML.esc(doctor.reviews) + " avis vérifiés)</span></p>"
    : '<p class="reviews">Nouveau profil · 0 avis vérifié</p>';

  profile.innerHTML = '<div class="profile-head">' + doctorAvatarHTML(doctor, "profile-photo") + "<div><h2>" + ML.esc(doctor.name) + ' <span class="tag">✔ Vérifié CNOM</span></h2><p class="spec">' + ML.esc(doctor.specialty) + "</p>" + ratingLine + '<p class="addr">⌖ ' + ML.esc(doctor.address) + "</p></div></div>" + '<p class="profile-description">' + ML.esc(doctor.description) + "</p>" + '<div class="info-row"><div class="info-item"><small>▤ Tarif de consultation</small><span class="mono">' + ML.esc(doctor.price) + ' MAD</span></div><div class="info-item"><small>🛡 Assurances acceptées</small><span>' + ML.esc(doctor.insurances || "CNSS") + '</span></div><div class="info-item"><small>☎ Téléphone du cabinet</small><span class="mono">' + ML.esc(doctor.phone) + "</span></div></div>";

  if (detailsEl) {
    detailsEl.innerHTML = '<div class="detail-heading"><div><span class="eyebrow">Profil professionnel</span><h2>Parcours, diplômes et expertise</h2></div><span class="demo-note">Informations de démonstration à confirmer</span></div>' +
      '<div class="profile-facts"><div class="profile-fact"><small>Expérience</small><strong>' + ML.esc(doctor.experience) + '</strong></div><div class="profile-fact"><small>Langues parlées</small><strong>' + escList(doctor.languages) + '</strong></div><div class="profile-fact"><small>Consultation</small><strong>' + escList(supportedModes) + '</strong></div><div class="profile-fact"><small>Horaires indicatifs</small><strong>' + ML.esc(doctor.clinicHours) + '</strong></div></div>' +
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

  function findSoonestSlot() {
    var start = ML.todayISO();
    for (var day = 0; day <= 60; day++) {
      var date = ML.addDaysISO(start, day);
      var available = getAvailableSlots(doctor, date);
      if (available.length) return { date: date, time: available[0] };
    }
    return null;
  }

  function selectSlotButton(time) {
    var found = false;
    slotsEl.querySelectorAll(".slot:not(:disabled)").forEach(function (slot) {
      var match = slot.dataset.time === time;
      slot.classList.toggle("selected", match);
      slot.setAttribute("aria-pressed", match ? "true" : "false");
      if (match) found = true;
    });
    if (found) {
      selected = time;
      btn.disabled = false;
    }
    return found;
  }

  function render(targetTime) {
    selected = "";
    btn.disabled = true;
    setFeedback("");
    var chosenDate = dateInput.value;
    if (!ML.isValidDateISO(chosenDate) || chosenDate < ML.todayISO()) {
      if (availabilityStatus) availabilityStatus.textContent = "Choisissez une date d’aujourd’hui ou ultérieure pour voir les créneaux disponibles.";
      slotsEl.innerHTML = '<div class="empty-state" style="grid-column:1/-1">Date invalide ou dépassée.</div>';
      return;
    }
    var booked = getBookedTimes(doctor.id, chosenDate);
    var slots = getDoctorSlots(doctor, chosenDate);
    var pastCount = 0;
    if (!slots.length) {
      if (availabilityStatus) availabilityStatus.textContent = "Aucun créneau configuré pour cette date. Vous pouvez rejoindre la liste d’attente.";
      slotsEl.innerHTML = '<div class="empty-state" style="grid-column:1/-1">Aucun créneau pour ce jour.</div>';
      return;
    }
    slotsEl.innerHTML = slots.map(function (time) {
      var isBooked = booked.indexOf(time) !== -1;
      var isPast = ML.isPastSlot(chosenDate, time);
      if (!isBooked && isPast) pastCount += 1;
      var disabled = isBooked || isPast;
      var label = isBooked ? "Créneau déjà réservé" : (isPast ? "Créneau passé" : "Sélectionner " + time);
      return '<button type="button" class="slot" data-time="' + ML.esc(time) + '" aria-pressed="false"' + (disabled ? ' disabled aria-label="' + label + '" title="' + label + '"' : ' aria-label="' + label + '"') + ">" + ML.esc(time) + "</button>";
    }).join("");
    if (availabilityStatus) {
      var notes = [];
      if (booked.length) notes.push(booked.length + " créneau" + (booked.length > 1 ? "x" : "") + " déjà réservé" + (booked.length > 1 ? "s" : ""));
      if (pastCount) notes.push(pastCount + " créneau" + (pastCount > 1 ? "x" : "") + " dépassé" + (pastCount > 1 ? "s" : ""));
      availabilityStatus.textContent = notes.length ? notes.join(" · ") + " pour cette date." : "Tous les créneaux affichés sont disponibles pour cette date.";
    }
    slotsEl.querySelectorAll(".slot:not(:disabled)").forEach(function (slot) {
      slot.addEventListener("click", function () {
        setFeedback("");
        selectSlotButton(slot.dataset.time);
      });
    });
    if (targetTime) {
      selectSlotButton(targetTime);
    }
  }

  function requirePatient() {
    var user = ML.getCurrentUser();
    if (user && user.role === "patient") return user;
    if (!user) {
      location.href = ML.loginUrlWithNext();
      return null;
    }
    setFeedback(
      'La réservation et la liste d’attente sont réservées aux comptes patient. <a href="doctor/dashboard.html" style="color:var(--primary);font-weight:600;text-decoration:underline">Retour à l’espace médecin</a>',
      true
    );
    return null;
  }

  dateInput.addEventListener("change", function () {
    if (soonestStatus) soonestStatus.textContent = "";
    render("");
  });

  if (soonestBtn) {
    soonestBtn.addEventListener("click", function () {
      setFeedback("");
      var soonest = findSoonestSlot();
      if (!soonest) {
        if (soonestStatus) soonestStatus.textContent = "Aucun créneau libre trouvé dans les 60 prochains jours.";
        return;
      }
      dateInput.value = soonest.date;
      render(soonest.time);
      if (soonestStatus) soonestStatus.textContent = "Premier créneau sélectionné : " + ML.formatDateFR(soonest.date) + " à " + soonest.time + ".";
    });
  }

  btn.addEventListener("click", function () {
    setFeedback("");
    var user = requirePatient();
    if (!user || !selected) return;
    if (!ML.isValidDateISO(dateInput.value) || dateInput.value < ML.todayISO()) {
      setFeedback("Veuillez choisir une date valide, aujourd’hui ou plus tard.");
      render("");
      return;
    }
    if (ML.isPastSlot(dateInput.value, selected)) {
      setFeedback("Cet horaire est déjà passé. Veuillez sélectionner un autre créneau.");
      render("");
      return;
    }
    if (getBookedTimes(doctor.id, dateInput.value).indexOf(selected) !== -1) {
      setFeedback("Ce créneau vient d'être réservé. Veuillez en choisir un autre.");
      render("");
      return;
    }
    var appointments = getAppointments();
    var appointmentId = Date.now();
    while (appointments.some(function (a) { return String(a.id) === String(appointmentId); })) appointmentId += 1;
    appointments.push({
      id: appointmentId,
      doctorId: doctor.id,
      doctorName: doctor.name,
      specialty: doctor.specialty,
      price: doctor.price,
      type: consultType,
      reason: reasonInput ? reasonInput.value.trim() : "",
      patientName: user.name,
      patientEmail: ML.normalizeEmail(user.email),
      phone: user.phone,
      date: dateInput.value,
      time: selected,
      status: "Confirmé",
      createdAt: new Date().toISOString()
    });
    if (!saveAppointments(appointments)) {
      setFeedback("Impossible d'enregistrer la réservation dans ce navigateur.");
      return;
    }
    ML.setFlash({
      type: "booking",
      doctorName: doctor.name,
      specialty: doctor.specialty,
      date: dateInput.value,
      time: selected
    });
    location.href = "patient/appointments.html";
  });

  if (waitBtn) {
    waitBtn.addEventListener("click", function () {
      setFeedback("");
      var user = requirePatient();
      if (!user) return;
      if (!ML.isValidDateISO(dateInput.value) || dateInput.value < ML.todayISO()) {
        setFeedback("Veuillez choisir une date valide avant de rejoindre la liste d’attente.");
        return;
      }
      var list = ML.parseJSON("medilink_waitlist", []);
      if (!Array.isArray(list)) list = [];
      var email = ML.normalizeEmail(user.email);
      var duplicate = list.some(function (item) {
        return Number(item.doctorId) === Number(doctor.id) && item.date === dateInput.value && ML.normalizeEmail(item.patientEmail) === email;
      });
      if (duplicate) {
        setFeedback("Vous êtes déjà inscrit sur cette liste d'attente pour cette date.");
        return;
      }
      list.push({ id: Date.now(), doctorId: doctor.id, date: dateInput.value, patient: user.name, patientEmail: email });
      if (!ML.saveJSON("medilink_waitlist", list)) {
        setFeedback("Impossible d'enregistrer la liste d'attente.");
        return;
      }
      ML.setFlash({
        type: "waitlist",
        doctorName: doctor.name,
        date: dateInput.value
      });
      location.href = "patient/waiting-list.html";
    });
  }

  render(preselectedTime);
});
