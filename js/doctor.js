/* MediLink — espace médecin */
document.addEventListener("DOMContentLoaded", function () {
  var user = ML.requireRole("doctor");
  if (!user) return;
  ML.bindLogout(document);

  function hasValidId(value) {
    return value !== undefined && value !== null && value !== "" && !isNaN(Number(value));
  }
  function isMine(item) {
    return item && hasValidId(user.doctorId) && hasValidId(item.doctorId) && Number(item.doctorId) === Number(user.doctorId);
  }
  function ownAppointments() { return getAppointments().filter(isMine); }
  function sortedAppointments(list) {
    return list.slice().sort(function (a, b) { return String(a.date + a.time).localeCompare(String(b.date + b.time)); });
  }
  function statusPill(item) {
    var cancelled = item.status === "Annulé";
    var isPast = !cancelled && item.date < ML.todayISO();
    var cls = cancelled ? " cancelled" : (isPast ? " past" : "");
    var label = isPast ? "Passé" : item.status;
    return '<span class="status' + cls + '">' + ML.esc(label) + "</span>";
  }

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
    var doctor = hasValidId(user.doctorId) ? getDoctors().find(function (item) { return Number(item.id) === Number(user.doctorId); }) : null;
    var ratingEl = document.getElementById("doc-rating");
    var ratingSub = document.getElementById("doc-rating-sub");
    if (ratingEl) ratingEl.textContent = doctor && doctor.rating > 0 ? ML.formatRating(doctor.rating) : "—";
    if (ratingSub) ratingSub.textContent = doctor && doctor.reviews > 0 ? (doctor.reviews + " avis vérifiés") : "Aucun avis pour le moment";
    var welcome = document.getElementById("doctor-welcome");
    if (welcome) welcome.textContent = "Bonjour " + user.name;
    var profileLink = document.getElementById("public-profile-link");
    if (profileLink) {
      if (doctor) {
        profileLink.href = "../doctor.html?id=" + encodeURIComponent(doctor.id);
      } else {
        profileLink.hidden = true;
      }
    }
  }

  var notifBadge = document.getElementById("side-notif-count");
  function renderNotifications() {
    var cancelled = ownAppointments()
      .filter(function (item) { return item.status === "Annulé"; })
      .sort(function (a, b) { return String(b.cancelledAt || b.date || "").localeCompare(String(a.cancelledAt || a.date || "")); });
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
      return '<div class="cal-row"><span class="cal-time">' + ML.esc(item.time) + "</span><span class=\"cal-info\"><b>" + ML.esc(item.patientName) + "</b><small>" + detail + " · " + ML.esc(ML.formatDateFR(item.date)) + " · " + ML.esc(item.phone) + "</small></span>" + statusPill(item) + "</div>";
    }).join("") + "</div>" : '<div class="panel empty-state">Aucun rendez-vous enregistré.</div>';
  }

  var waitBox = document.getElementById("doctor-waitlist");
  if (waitBox) {
    var rawWait = ML.parseJSON("medilink_waitlist", []);
    var mineWait = (Array.isArray(rawWait) ? rawWait : [])
      .filter(isMine)
      .sort(function (a, b) { return String(a.date || "").localeCompare(String(b.date || "")) || (Number(a.id) || 0) - (Number(b.id) || 0); });
    waitBox.innerHTML = mineWait.length
      ? "<p style='font-size:13px;color:var(--muted);margin:0 0 12px'>" + mineWait.length + " patient" + (mineWait.length > 1 ? "s" : "") + " en attente d'une annulation.</p>" + mineWait.map(function (item, index) {
          return '<div class="wait-queue-item"><span><b>' + ML.esc(item.patient) + "</b><small>" + ML.esc(ML.formatDateFR(item.date)) + "</small></span><span class='rank'>#" + (index + 1) + "</span></div>";
        }).join("")
      : '<div class="empty-state">Aucun patient en liste d\'attente.</div>';
  }

  var patientsEl = document.getElementById("doctor-patients");
  if (patientsEl) {
    var active = sortedAppointments(ownAppointments().filter(function (item) { return item.status !== "Annulé"; }));
    var byEmail = new Map();
    active.forEach(function (item) {
      byEmail.set(ML.normalizeEmail(item.patientEmail), item);
    });
    var unique = Array.from(byEmail.values()).sort(function (a, b) { return String(b.date + b.time).localeCompare(String(a.date + a.time)); });
    patientsEl.innerHTML = unique.length
      ? '<table class="data-table"><thead><tr><th>Nom</th><th>Email</th><th>Téléphone</th><th>Dernier rendez-vous</th></tr></thead><tbody>' + unique.map(function (item) {
          return "<tr><td>" + ML.esc(item.patientName) + "</td><td>" + ML.esc(item.patientEmail) + "</td><td>" + ML.esc(item.phone) + "</td><td>" + ML.esc(ML.formatDateFR(item.date)) + " · " + ML.esc(item.time) + "</td></tr>";
        }).join("") + "</tbody></table>"
      : '<div class="empty-state">Aucun patient pour le moment.</div>';
  }

  var form = document.getElementById("availability-form");
  if (form) {
    var dateInput = document.getElementById("avail-date");
    var timeInput = document.getElementById("avail-time");
    var listEl = document.getElementById("availability-list");
    var errEl = document.getElementById("avail-error");
    var statusEl = document.getElementById("avail-status");
    dateInput.min = ML.todayISO();

    function setStatus(message) {
      if (!statusEl) return;
      if (!message) { statusEl.hidden = true; statusEl.textContent = ""; return; }
      statusEl.textContent = message;
      statusEl.hidden = false;
    }

    function renderAvailability() {
      var raw = ML.parseJSON("medilink_custom_slots", []);
      var slots = (Array.isArray(raw) ? raw : [])
        .filter(isMine)
        .sort(function (a, b) { return String(a.date + a.time).localeCompare(String(b.date + b.time)); });
      if (!listEl) return;
      listEl.innerHTML = slots.length ? slots.map(function (item) {
        var past = ML.isPastSlot(item.date, item.time);
        return '<div class="notification slot-row"><span>' + ML.esc(ML.formatDateFR(item.date)) + " · <span class=\"mono\">" + ML.esc(item.time) + '</span></span><span class="slot-row-actions"><span class="status' + (past ? " past" : "") + '">' + (past ? "Passé" : "Disponible") + '</span><button type="button" class="danger-btn btn-xs" data-remove-date="' + ML.esc(item.date) + '" data-remove-time="' + ML.esc(item.time) + '">Retirer</button></span></div>';
      }).join("") : '<div class="empty-state">Aucun créneau ajouté.</div>';

      listEl.querySelectorAll("[data-remove-date]").forEach(function (rmBtn) {
        rmBtn.addEventListener("click", function () {
          ML.clearError(errEl);
          setStatus("");
          var all = ML.parseJSON("medilink_custom_slots", []);
          var filtered = (Array.isArray(all) ? all : []).filter(function (entry) {
            return !(isMine(entry) && entry.date === rmBtn.dataset.removeDate && entry.time === rmBtn.dataset.removeTime);
          });
          if (!ML.saveJSON("medilink_custom_slots", filtered)) {
            ML.showError(errEl, "Impossible de supprimer ce créneau.");
            return;
          }
          setStatus("Créneau retiré de vos disponibilités.");
          renderAvailability();
        });
      });
    }

    form.addEventListener("input", function () { ML.clearError(errEl); setStatus(""); });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      ML.clearError(errEl);
      setStatus("");
      if (!hasValidId(user.doctorId)) {
        ML.showError(errEl, "Profil médecin non rattaché. Reconnectez-vous ou créez un nouveau compte médecin.");
        return;
      }
      if (!ML.isValidDateISO(dateInput.value) || dateInput.value < ML.todayISO() || !ML.isValidTimeHHMM(timeInput.value)) {
        ML.showError(errEl, "Choisissez une date et une heure valides.");
        return;
      }
      if (ML.isPastSlot(dateInput.value, timeInput.value)) {
        ML.showError(errEl, "Cet horaire est déjà passé. Choisissez un créneau ultérieur.");
        return;
      }
      var raw = ML.parseJSON("medilink_custom_slots", []);
      var slots = Array.isArray(raw) ? raw : [];
      var exists = slots.some(function (item) { return isMine(item) && item.date === dateInput.value && item.time === timeInput.value; });
      if (exists) {
        ML.showError(errEl, "Ce créneau existe déjà dans vos disponibilités.");
        return;
      }
      slots.push({ doctorId: Number(user.doctorId), date: dateInput.value, time: timeInput.value });
      if (!ML.saveJSON("medilink_custom_slots", slots)) {
        ML.showError(errEl, "Impossible d'enregistrer cette disponibilité.");
        return;
      }
      setStatus("Créneau ajouté : " + ML.formatDateFR(dateInput.value) + " à " + timeInput.value + ".");
      renderAvailability();
      form.reset();
      dateInput.min = ML.todayISO();
    });
    renderAvailability();
  }
  renderNotifications();
});
