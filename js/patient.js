/* MediLink — espace patient */
document.addEventListener("DOMContentLoaded", function () {
  var user = ML.requireRole("patient");
  if (!user) return;
  ML.bindLogout(document);

  function showCancellationNotification(item) {
    var existing = document.querySelector(".ml-cancellation-notification");
    if (existing) existing.remove();
    var notice = document.createElement("aside");
    notice.className = "ml-cancellation-notification";
    notice.setAttribute("role", "status");
    notice.innerHTML = '<span class="ml-cancellation-icon" aria-hidden="true">✓</span><div class="ml-cancellation-copy"><strong>Rendez-vous annulé</strong><p></p><small>Le créneau est maintenant libéré pour les autres patients.</small></div><button type="button" class="ml-cancellation-close" aria-label="Fermer la notification">×</button>';
    notice.querySelector("p").textContent = (item.doctorName || "Votre médecin") + " · " + ML.formatDateFR(item.date) + " à " + (item.time || "heure non précisée");
    document.body.appendChild(notice);
    var close = notice.querySelector(".ml-cancellation-close");
    function dismiss() { notice.classList.add("is-closing"); window.setTimeout(function () { notice.remove(); }, 280); }
    close.addEventListener("click", dismiss);
    window.setTimeout(dismiss, 6500);
  }

  function showCancellationConfirm(item, onConfirm) {
    var old = document.querySelector(".ml-cancellation-confirm");
    if (old) old.remove();
    var dialog = document.createElement("div");
    dialog.className = "ml-cancellation-confirm";
    dialog.innerHTML = '<div class="ml-cancellation-backdrop"></div><section class="ml-cancellation-dialog" role="dialog" aria-modal="true" aria-labelledby="ml-cancellation-title"><span class="ml-cancellation-warning" aria-hidden="true">!</span><h2 id="ml-cancellation-title">Avant d’annuler votre réservation</h2><p class="ml-cancellation-question"></p><p class="ml-cancellation-hint">Ce créneau pourra être proposé à un autre patient. Voulez-vous vraiment libérer cette réservation ?</p><div class="ml-cancellation-actions"><button type="button" class="btn btn-outline" data-cancel-keep>Garder ma réservation</button><button type="button" class="danger-btn" data-cancel-confirm>Oui, valider l’annulation</button></div></section>';
    dialog.querySelector(".ml-cancellation-question").textContent = (item.doctorName || "Votre médecin") + " · " + ML.formatDateFR(item.date) + " à " + (item.time || "heure non précisée");
    document.body.appendChild(dialog);
    var keep = dialog.querySelector("[data-cancel-keep]");
    var confirmCancel = dialog.querySelector("[data-cancel-confirm]");
    function close() { dialog.classList.add("is-closing"); window.setTimeout(function () { dialog.remove(); }, 250); }
    keep.addEventListener("click", close);
    dialog.querySelector(".ml-cancellation-backdrop").addEventListener("click", close);
    confirmCancel.addEventListener("click", function () { close(); onConfirm(); });
    confirmCancel.focus();
  }

  function showRescheduleDialog(item, doctor, onSubmit) {
    var old = document.querySelector(".ml-reschedule-confirm");
    if (old) old.remove();
    var dialog = document.createElement("div");
    dialog.className = "ml-reschedule-confirm";
    dialog.innerHTML = '<div class="ml-reschedule-backdrop"></div><section class="ml-reschedule-dialog" role="dialog" aria-modal="true" aria-labelledby="ml-reschedule-title"><div class="ml-reschedule-heading"><span class="ml-reschedule-icon" aria-hidden="true">◷</span><div><span class="eyebrow">Modifier votre visite</span><h2 id="ml-reschedule-title">Reporter le rendez-vous</h2></div></div><p class="ml-reschedule-doctor"></p><form class="ml-reschedule-form"><div class="ml-reschedule-fields"><div class="field"><label for="ml-reschedule-date">Nouvelle date</label><input id="ml-reschedule-date" type="date" required></div><div class="field"><label for="ml-reschedule-time">Nouvel horaire</label><input id="ml-reschedule-time" type="time" required></div></div><p class="ml-reschedule-error" role="alert" hidden></p><div class="ml-reschedule-actions"><button type="button" class="btn btn-ghost" data-reschedule-close>Garder la date actuelle</button><button type="submit" class="btn btn-primary">Confirmer le report</button></div></form></section>';
    dialog.querySelector(".ml-reschedule-doctor").textContent = (item.doctorName || "Votre médecin") + " · rendez-vous actuel : " + ML.formatDateFR(item.date) + " à " + (item.time || "heure non précisée");
    var dateInput = dialog.querySelector("#ml-reschedule-date");
    var timeInput = dialog.querySelector("#ml-reschedule-time");
    var error = dialog.querySelector(".ml-reschedule-error");
    dateInput.min = ML.todayISO(); dateInput.value = item.date; timeInput.value = item.time || "";
    function close() { dialog.classList.add("is-closing"); window.setTimeout(function () { dialog.remove(); }, 260); }
    function showError(message) { error.textContent = message; error.hidden = false; }
    dialog.querySelector("[data-reschedule-close]").addEventListener("click", close);
    dialog.querySelector(".ml-reschedule-backdrop").addEventListener("click", close);
    dialog.querySelector(".ml-reschedule-form").addEventListener("submit", function (event) { event.preventDefault(); error.hidden = true; if (onSubmit(dateInput.value, timeInput.value, showError)) close(); });
    document.body.appendChild(dialog);
    dateInput.focus();
  }

  var flash = ML.parseJSON("medilink_flash_notification", null);
  if (flash && flash.type === "cancellation") {
    ML.saveJSON("medilink_flash_notification", null);
    showCancellationNotification(flash);
  }

  function myAppointments() {
    return getAppointments().filter(function (appointment) {
      return ML.normalizeEmail(appointment.patientEmail) === ML.normalizeEmail(user.email);
    });
  }
  function myWaitlist() {
    var list = ML.parseJSON("medilink_waitlist", []);
    return (Array.isArray(list) ? list : []).filter(function (item) {
      return ML.normalizeEmail(item.patientEmail) === ML.normalizeEmail(user.email);
    });
  }
  function doctorById(id) { return getDoctors().find(function (doctor) { return Number(doctor.id) === Number(id); }); }
  function upcomingSorted(list) {
    return list.filter(function (item) { return item.status !== "Annulé" && item.date >= ML.todayISO(); })
      .sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });
  }
  function apptCard(item) {
    var doctor = doctorById(item.doctorId) || { name: item.doctorName, specialty: item.specialty, address: "", emoji: "🩺" };
    var cancelled = item.status === "Annulé";
    var price = item.price || doctor.price || "—";
    var sub = ML.esc(item.type || "Cabinet") + (item.reason ? " · " + ML.esc(item.reason) : "");
    return '<article class="appt-card"><div class="appt-head">' + doctorAvatarHTML(doctor) + "<div><h3>" + ML.esc(item.doctorName) + '</h3><p>' + ML.esc(item.specialty) + " · " + ML.esc(doctor.city || "") + '</p></div><span class="status' + (cancelled ? " cancelled" : "") + '">' + ML.esc(item.status) + '</span></div><div class="appt-meta"><span>▦ <span class="mono">' + ML.esc(item.date) + '</span></span><span>◷ <span class="mono">' + ML.esc(item.time) + '</span></span><span class="mono">' + ML.esc(price) + ' MAD</span><span>' + sub + '</span></div>' + (cancelled ? "" : '<div class="appt-actions"><button type="button" class="btn btn-outline btn-small" data-reschedule="' + ML.esc(item.id) + '">Reporter</button><button type="button" class="danger-btn" data-cancel="' + ML.esc(item.id) + '">Annuler la visite</button></div>') + "</article>";
  }

  var welcome = document.getElementById("welcome");
  if (welcome) welcome.textContent = "Bonjour " + user.name;

  var activeEl = document.getElementById("active-count");
  if (activeEl) {
    var mine = myAppointments();
    var upcoming = upcomingSorted(mine);
    activeEl.textContent = upcoming.length;
    var cancelEl = document.getElementById("cancel-count");
    if (cancelEl) cancelEl.textContent = mine.filter(function (item) { return item.status === "Annulé"; }).length;
    var myWait = myWaitlist();
    var waitEl = document.getElementById("wait-count");
    if (waitEl) waitEl.textContent = myWait.length;
    var sideBadge = document.getElementById("side-wait-count");
    if (sideBadge) { sideBadge.hidden = myWait.length === 0; sideBadge.textContent = myWait.length; }
    var next = upcoming[0];
    var nextLabel = document.getElementById("next-label");
    if (nextLabel) nextLabel.textContent = next ? ("Prochain : " + ML.formatDateFR(next.date) + " à " + next.time) : "Aucune visite à venir";
    var notifEl = document.getElementById("notif-count");
    var notifSub = document.getElementById("notif-sub");
    var cancelledCount = mine.filter(function (item) { return item.status === "Annulé"; }).length;
    if (notifEl) notifEl.textContent = cancelledCount + myWait.length;
    if (notifSub) notifSub.textContent = (cancelledCount + myWait.length) > 0 ? "Alertes récentes" : "Aucune alerte";
    var nextEl = document.getElementById("next-appointment");
    if (nextEl) nextEl.innerHTML = upcoming.length ? '<div class="appointment-grid">' + upcoming.slice(0, 4).map(apptCard).join("") + "</div>" : '<div class="panel empty-state">Vous n\'avez pas encore de consultation. <a href="../doctors.html" style="color:var(--primary);font-weight:600">Trouver un médecin</a></div>';
  }

  var list = document.getElementById("appointments-list");
  if (list) {
    var mine2 = myAppointments().sort(function (a, b) { return (b.date + b.time).localeCompare(a.date + a.time); });
    list.innerHTML = mine2.length ? '<div class="appointment-grid">' + mine2.map(apptCard).join("") + "</div>" : '<div class="panel empty-state">Aucun rendez-vous pour le moment.</div>';
  }

  document.querySelectorAll("[data-cancel]").forEach(function (button) {
    button.addEventListener("click", function () {
      var appointments = getAppointments();
      var item = appointments.find(function (appointment) { return String(appointment.id) === String(button.dataset.cancel); });
      if (!item || ML.normalizeEmail(item.patientEmail) !== ML.normalizeEmail(user.email) || item.status === "Annulé") return;
      showCancellationConfirm(item, function () {
        var latest = getAppointments();
        var current = latest.find(function (appointment) { return String(appointment.id) === String(item.id); });
        if (!current || ML.normalizeEmail(current.patientEmail) !== ML.normalizeEmail(user.email) || current.status === "Annulé") return;
        current.status = "Annulé";
        current.cancelledAt = new Date().toISOString();
        saveAppointments(latest);
        ML.saveJSON("medilink_flash_notification", { type: "cancellation", doctorName: current.doctorName, specialty: current.specialty, date: current.date, time: current.time, createdAt: new Date().toISOString() });
        location.reload();
      });
    });
  });

  document.querySelectorAll("[data-reschedule]").forEach(function (button) {
    button.addEventListener("click", function () {
      var appointments = getAppointments();
      var item = appointments.find(function (appointment) { return String(appointment.id) === String(button.dataset.reschedule); });
      if (!item || ML.normalizeEmail(item.patientEmail) !== ML.normalizeEmail(user.email) || item.status === "Annulé") return;
      var doctor = doctorById(item.doctorId);
      showRescheduleDialog(item, doctor, function (choice, timeChoice, showError) {
        choice = String(choice || "").trim(); timeChoice = String(timeChoice || "").trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(choice) || choice < ML.todayISO()) { showError("Choisissez une date valide, aujourd’hui ou plus tard."); return false; }
        if (!/^\d{2}:\d{2}$/.test(timeChoice)) { showError("Choisissez un horaire valide au format HH:MM."); return false; }
        if (doctor && getDoctorSlots(doctor, choice).indexOf(timeChoice) === -1) { showError("Ce créneau n’est pas disponible chez ce médecin pour cette date."); return false; }
        var latest = getAppointments();
        var current = latest.find(function (appointment) { return String(appointment.id) === String(item.id); });
        if (!current || ML.normalizeEmail(current.patientEmail) !== ML.normalizeEmail(user.email) || current.status === "Annulé") { showError("Cette réservation a déjà été modifiée. Rechargez la page."); return false; }
        var conflict = latest.some(function (appointment) { return String(appointment.id) !== String(current.id) && Number(appointment.doctorId) === Number(current.doctorId) && appointment.date === choice && appointment.time === timeChoice && appointment.status !== "Annulé"; });
        if (conflict) { showError("Ce créneau est déjà réservé. Choisissez-en un autre."); return false; }
        current.date = choice; current.time = timeChoice; current.rescheduledAt = new Date().toISOString();
        saveAppointments(latest);
        location.reload(); return true;
      });
    });
  });

  var waitForm = document.getElementById("wait-form");
  if (waitForm) {
    var select = document.getElementById("wait-doctor");
    var dateInput = document.getElementById("wait-date");
    select.innerHTML = getDoctors().map(function (doctor) { return '<option value="' + ML.esc(doctor.id) + '">' + ML.esc(doctor.name) + " — " + ML.esc(doctor.specialty) + "</option>"; }).join("");
    dateInput.min = ML.todayISO();
    function renderMyWaitlist() {
      var box = document.getElementById("my-waitlist");
      if (!box) return;
      var mine = myWaitlist();
      box.innerHTML = mine.length ? "<h3 style='font:700 15px var(--font-display);margin:18px 0 12px'>Mes inscriptions</h3>" + mine.map(function (item, index) {
        var doctor = doctorById(item.doctorId);
        return '<div class="wait-queue-item"><span><b>' + ML.esc(doctor ? doctor.name : "Médecin") + '</b><small>' + ML.esc(ML.formatDateFR(item.date)) + '</small></span><span class="rank">#' + (index + 1) + "</span></div>";
      }).join("") : "";
      var badge = document.getElementById("side-wait-count");
      if (badge) { badge.hidden = mine.length === 0; badge.textContent = mine.length; }
    }
    waitForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!dateInput.value || dateInput.value < ML.todayISO()) { alert("Choisissez une date valide."); return; }
      var list = ML.parseJSON("medilink_waitlist", []);
      if (!Array.isArray(list)) list = [];
      var email = ML.normalizeEmail(user.email);
      var duplicate = list.some(function (item) { return Number(item.doctorId) === Number(select.value) && item.date === dateInput.value && ML.normalizeEmail(item.patientEmail) === email; });
      if (duplicate) { alert("Vous êtes déjà inscrit sur cette liste d'attente."); return; }
      list.push({ id: Date.now(), doctorId: Number(select.value), date: dateInput.value, patient: user.name, patientEmail: email });
      if (!ML.saveJSON("medilink_waitlist", list)) { alert("Impossible d'enregistrer la liste d'attente."); return; }
      document.getElementById("wait-result").innerHTML = '<div class="notice">Vous avez été ajouté à la liste d\'attente (simulation).</div>';
      waitForm.reset();
      dateInput.min = ML.todayISO();
      renderMyWaitlist();
    });
    renderMyWaitlist();
  }
});
