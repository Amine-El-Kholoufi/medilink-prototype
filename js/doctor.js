/* MediLink — espace médecin */
document.addEventListener("DOMContentLoaded", function () {
  var user = ML.requireRole("doctor");
  if (!user) return;
  ML.bindLogout(document);

  function isMine(item) { return Number(item.doctorId) === Number(user.doctorId); }
  function ownAppointments() { return getAppointments().filter(isMine); }
  function sortedAppointments(list) { return list.slice().sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); }); }
  function statusPill(item) { return '<span class="status' + (item.status === "Annulé" ? " cancelled" : "") + '">' + ML.esc(item.status) + "</span>"; }

  var activeEl = document.getElementById("doc-active");
  if (activeEl) {
    var appointments = ownAppointments();
    var activeList = appointments.filter(function (item) { return item.status !== "Annulé" && item.date >= ML.todayISO(); });
    activeEl.textContent = activeList.length;
    var sub = document.getElementById("doc-active-sub");
    if (sub) sub.textContent = activeList.length ? (ML.formatDateFR(sortedAppointments(activeList)[0].date) + " · prochain") : "Aucune visite";
    var cancelEl = document.getElementById("doc-cancel");
    var patientEl = document.getElementById("doc-patients");
    if (cancelEl) cancelEl.textContent = appointments.filter(function (item) { return item.status === "Annulé"; }).length;
    if (patientEl) patientEl.textContent = new Set(appointments.map(function (item) { return ML.normalizeEmail(item.patientEmail); })).size;
    var doctor = getDoctors().find(function (item) { return Number(item.id) === Number(user.doctorId); });
    var ratingEl = document.getElementById("doc-rating");
    var ratingSub = document.getElementById("doc-rating-sub");
    if (ratingEl) ratingEl.textContent = doctor && doctor.rating ? String(doctor.rating).replace(".", ",") : "—";
    if (ratingSub) ratingSub.textContent = doctor ? (doctor.reviews + " avis vérifiés") : "Avis vérifiés";
    var welcome = document.getElementById("doctor-welcome");
    if (welcome) welcome.textContent = "Bonjour " + user.name;
    var profileLink = document.getElementById("public-profile-link");
    if (profileLink && doctor) profileLink.href = "../doctor.html?id=" + encodeURIComponent(doctor.id);
  }

  var notifBadge = document.getElementById("side-notif-count");
  function renderNotifications() {
    var cancelled = ownAppointments().filter(function (item) { return item.status === "Annulé"; });
    if (notifBadge) { notifBadge.hidden = cancelled.length === 0; notifBadge.textContent = cancelled.length; }
    document.querySelectorAll("#doctor-notifications").forEach(function (notes) {
      notes.innerHTML = cancelled.length ? cancelled.map(function (item) {
        return '<div class="notification"><b>Annulation de rendez-vous</b> ' + ML.esc(item.patientName) + " a annulé le " + ML.esc(ML.formatDateFR(item.date)) + " à " + ML.esc(item.time) + ".</div>";
      }).join("") : '<div class="empty-state">Aucune nouvelle notification.</div>';
    });
  }

  var calendar = document.getElementById("doctor-calendar");
  if (calendar) {
    var sorted = sortedAppointments(ownAppointments());
    calendar.innerHTML = sorted.length ? '<div class="calendar-list">' + sorted.map(function (item) {
      var detail = ML.esc(item.type || "Cabinet") + (item.reason ? " · " + ML.esc(item.reason) : "");
      return '<div class="cal-row"><span class="cal-time">' + ML.esc(item.time) + "</span><span><b>" + ML.esc(item.patientName) + "</b><small>" + detail + " · " + ML.esc(item.date) + " · " + ML.esc(item.phone) + "</small></span>" + statusPill(item) + "</div>";
    }).join("") + "</div>" : '<div class="panel empty-state">Aucun rendez-vous enregistré.</div>';
  }

  var waitBox = document.getElementById("doctor-waitlist");
  if (waitBox) {
    var rawWait = ML.parseJSON("medilink_waitlist", []);
    var mineWait = (Array.isArray(rawWait) ? rawWait : []).filter(isMine);
    waitBox.innerHTML = mineWait.length ? "<p style='font-size:13px;color:var(--muted);margin:0 0 12px'>" + mineWait.length + " patient" + (mineWait.length > 1 ? "s" : "") + " en attente d'une annulation cette semaine.</p>" + mineWait.map(function (item, index) {
      return '<div class="wait-queue-item"><span><b>' + ML.esc(item.patient) + "</b><small>" + ML.esc(ML.formatDateFR(item.date)) + "</small></span><span class='rank'>#" + (index + 1) + "</span></div>";
    }).join("") : '<div class="empty-state">Aucun patient en liste d\'attente.</div>';
  }

  var patientsEl = document.getElementById("doctor-patients");
  if (patientsEl) {
    var active = ownAppointments().filter(function (item) { return item.status !== "Annulé"; });
    var unique = Array.from(new Map(active.map(function (item) { return [ML.normalizeEmail(item.patientEmail), item]; })).values());
    patientsEl.innerHTML = unique.length ? '<table class="data-table"><thead><tr><th>Nom</th><th>Email</th><th>Téléphone</th><th>Dernier rendez-vous</th></tr></thead><tbody>' + unique.map(function (item) { return "<tr><td>" + ML.esc(item.patientName) + "</td><td>" + ML.esc(item.patientEmail) + "</td><td>" + ML.esc(item.phone) + "</td><td>" + ML.esc(ML.formatDateFR(item.date)) + " · " + ML.esc(item.time) + "</td></tr>"; }).join("") + "</tbody></table>" : '<div class="empty-state">Aucun patient pour le moment.</div>';
  }

  var form = document.getElementById("availability-form");
  if (form) {
    var dateInput = document.getElementById("avail-date");
    var timeInput = document.getElementById("avail-time");
    dateInput.min = ML.todayISO();
    function renderAvailability() {
      var raw = ML.parseJSON("medilink_custom_slots", []);
      var slots = (Array.isArray(raw) ? raw : []).filter(isMine).sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });
      document.getElementById("availability-list").innerHTML = slots.length ? slots.map(function (item) {
        return '<div class="notification">' + ML.esc(ML.formatDateFR(item.date)) + " · " + ML.esc(item.time) + ' <span class="status">Disponible</span></div>';
      }).join("") : '<div class="empty-state">Aucun créneau ajouté.</div>';
    }
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!dateInput.value || dateInput.value < ML.todayISO() || !timeInput.value) { alert("Choisissez une date et une heure valides."); return; }
      var raw = ML.parseJSON("medilink_custom_slots", []);
      var slots = Array.isArray(raw) ? raw : [];
      var exists = slots.some(function (item) { return isMine(item) && item.date === dateInput.value && item.time === timeInput.value; });
      if (exists) { alert("Ce créneau existe déjà dans vos disponibilités."); return; }
      slots.push({ doctorId: Number(user.doctorId), date: dateInput.value, time: timeInput.value });
      if (!ML.saveJSON("medilink_custom_slots", slots)) { alert("Impossible d'enregistrer cette disponibilité."); return; }
      renderAvailability();
      form.reset();
      dateInput.min = ML.todayISO();
    });
    renderAvailability();
  }
  renderNotifications();
});
