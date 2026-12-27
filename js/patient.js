/* MediLink — espace patient */
document.addEventListener("DOMContentLoaded", function () {
  var user = ML.requireRole("patient");
  if (!user) return;
  ML.bindLogout(document);

  function showToastNotification(flash) {
    var existing = document.querySelector(".ml-cancellation-notification");
    if (existing) existing.remove();
    var title = "Rendez-vous mis à jour";
    var hint = "";
    var text = "";
    if (flash.type === "cancellation") {
      title = "Rendez-vous annulé";
      text = (flash.doctorName || "Votre médecin") + " · " + ML.formatDateFR(flash.date) + " à " + (flash.time || "heure non précisée");
      hint = "Le créneau est maintenant libéré pour les autres patients.";
    } else if (flash.type === "booking") {
      title = "Consultation confirmée";
      text = (flash.doctorName || "Votre médecin") + " · " + ML.formatDateFR(flash.date) + " à " + (flash.time || "heure non précisée");
      hint = "Votre rendez-vous est enregistré dans ce navigateur.";
    } else if (flash.type === "reschedule") {
      title = "Rendez-vous reporté";
      text = (flash.doctorName || "Votre médecin") + " · " + ML.formatDateFR(flash.date) + " à " + (flash.time || "heure non précisée");
      hint = "Votre nouvelle date et heure ont bien été enregistrées.";
    } else if (flash.type === "waitlist") {
      title = "Inscription sur la liste d’attente";
      text = (flash.doctorName || "Votre médecin") + " · " + ML.formatDateFR(flash.date);
      hint = "Simulation : vous serez alerté dès qu’un créneau plus tôt se libère.";
    } else if (flash.type === "error") {
      title = "Action impossible";
      text = flash.message || "Une erreur est survenue.";
      hint = "Veuillez réessayer.";
    } else {
      return;
    }
    var notice = document.createElement("aside");
    notice.className = "ml-cancellation-notification" + (flash.type === "error" ? " is-error" : "");
    notice.setAttribute("role", flash.type === "error" ? "alert" : "status");
    notice.innerHTML = '<span class="ml-cancellation-icon" aria-hidden="true">' + (flash.type === "error" ? "!" : "✓") + '</span><div class="ml-cancellation-copy"><strong></strong><p></p><small></small></div><button type="button" class="ml-cancellation-close" aria-label="Fermer la notification">×</button>';
    notice.querySelector("strong").textContent = title;
    notice.querySelector("p").textContent = text;
    notice.querySelector("small").textContent = hint;
    document.body.appendChild(notice);
    var close = notice.querySelector(".ml-cancellation-close");
    function dismiss() {
      if (!notice.parentNode || notice.classList.contains("is-closing")) return;
      notice.classList.add("is-closing");
      window.setTimeout(function () { notice.remove(); }, 280);
    }
    close.addEventListener("click", dismiss);
    window.setTimeout(dismiss, 6500);
  }

  function showCancellationConfirm(item, trigger, onConfirm) {
    var old = document.querySelector(".ml-cancellation-confirm");
    if (old) old.remove();
    var dialog = document.createElement("div");
    dialog.className = "ml-cancellation-confirm";
    dialog.innerHTML = '<div class="ml-cancellation-backdrop"></div><section class="ml-cancellation-dialog" role="dialog" aria-modal="true" aria-labelledby="ml-cancellation-title"><span class="ml-cancellation-warning" aria-hidden="true">!</span><h2 id="ml-cancellation-title">Avant d’annuler votre réservation</h2><p class="ml-cancellation-question"></p><p class="ml-cancellation-hint">Ce créneau pourra être proposé à un autre patient. Voulez-vous vraiment libérer cette réservation ?</p><div class="ml-cancellation-actions"><button type="button" class="btn btn-outline" data-cancel-keep>Garder ma réservation</button><button type="button" class="danger-btn" data-cancel-confirm>Oui, valider l’annulation</button></div></section>';
    dialog.querySelector(".ml-cancellation-question").textContent = (item.doctorName || "Votre médecin") + " · " + ML.formatDateFR(item.date) + " à " + (item.time || "heure non précisée");
    document.body.appendChild(dialog);
    var keep = dialog.querySelector("[data-cancel-keep]");
    var confirmCancel = dialog.querySelector("[data-cancel-confirm]");
    var closed = false;
    function onKey(event) {
      if (event.key === "Escape") close();
    }
    function close() {
      if (closed) return;
      closed = true;
      document.removeEventListener("keydown", onKey);
      dialog.classList.add("is-closing");
      window.setTimeout(function () {
        dialog.remove();
        if (trigger && trigger.isConnected) trigger.focus();
      }, 250);
    }
    document.addEventListener("keydown", onKey);
    keep.addEventListener("click", close);
    dialog.querySelector(".ml-cancellation-backdrop").addEventListener("click", close);
    confirmCancel.addEventListener("click", function () {
      confirmCancel.disabled = true;
      close();
      onConfirm();
    });
    confirmCancel.focus();
  }

  function showRescheduleDialog(item, doctor, trigger, onSubmit) {
    var old = document.querySelector(".ml-reschedule-confirm");
    if (old) old.remove();
    var dialog = document.createElement("div");
    dialog.className = "ml-reschedule-confirm";
    dialog.innerHTML = '<div class="ml-reschedule-backdrop"></div><section class="ml-reschedule-dialog" role="dialog" aria-modal="true" aria-labelledby="ml-reschedule-title"><div class="ml-reschedule-heading"><span class="ml-reschedule-icon" aria-hidden="true">◷</span><div><span class="eyebrow">Modifier votre visite</span><h2 id="ml-reschedule-title">Reporter le rendez-vous</h2></div></div><p class="ml-reschedule-doctor"></p><form class="ml-reschedule-form"><div class="ml-reschedule-fields"><div class="field"><label for="ml-reschedule-date">Nouvelle date</label><input id="ml-reschedule-date" type="date" required></div><div class="field"><label for="ml-reschedule-time">Nouvel horaire</label><input id="ml-reschedule-time" type="time" required></div></div><div class="reschedule-slots-wrap"><small class="reschedule-slots-label">Créneaux disponibles pour cette date :</small><div class="slot-grid reschedule-slots" id="ml-reschedule-slots"></div></div><p class="ml-reschedule-error" role="alert" hidden></p><div class="ml-reschedule-actions"><button type="button" class="btn btn-ghost" data-reschedule-close>Garder la date actuelle</button><button type="submit" class="btn btn-primary">Confirmer le report</button></div></form></section>';
    dialog.querySelector(".ml-reschedule-doctor").textContent = (item.doctorName || "Votre médecin") + " · rendez-vous actuel : " + ML.formatDateFR(item.date) + " à " + (item.time || "heure non précisée");
    var dateInput = dialog.querySelector("#ml-reschedule-date");
    var timeInput = dialog.querySelector("#ml-reschedule-time");
    var slotsBox = dialog.querySelector("#ml-reschedule-slots");
    var error = dialog.querySelector(".ml-reschedule-error");
    var today = ML.todayISO();
    dateInput.min = today;
    dateInput.value = item.date >= today ? item.date : today;
    timeInput.value = item.time || "";
    var closed = false;

    function onKey(event) {
      if (event.key === "Escape") close();
    }
    function close() {
      if (closed) return;
      closed = true;
      document.removeEventListener("keydown", onKey);
      dialog.classList.add("is-closing");
      window.setTimeout(function () {
        dialog.remove();
        if (trigger && trigger.isConnected) trigger.focus();
      }, 260);
    }
    function showInlineError(message) {
      error.textContent = message;
      error.hidden = false;
    }
    function renderSlotSuggestions() {
      var chosenDate = dateInput.value;
      if (!doctor || !ML.isValidDateISO(chosenDate) || chosenDate < ML.todayISO()) {
        slotsBox.innerHTML = '<span class="muted" style="font-size:12px;grid-column:1/-1">Choisissez une date valide pour afficher les créneaux.</span>';
        return;
      }
      var allSlots = getDoctorSlots(doctor, chosenDate);
      var booked = getBookedTimes(doctor.id, chosenDate, item.id);
      if (!allSlots.length) {
        slotsBox.innerHTML = '<span class="muted" style="font-size:12px;grid-column:1/-1">Aucun créneau configuré pour cette date.</span>';
        return;
      }
      slotsBox.innerHTML = allSlots.map(function (time) {
        var disabled = booked.indexOf(time) !== -1 || ML.isPastSlot(chosenDate, time);
        var selected = !disabled && timeInput.value === time;
        return '<button type="button" class="slot' + (selected ? " selected" : "") + '" data-pick-time="' + ML.esc(time) + '"' + (disabled ? " disabled" : "") + ">" + ML.esc(time) + "</button>";
      }).join("");
      slotsBox.querySelectorAll("[data-pick-time]:not(:disabled)").forEach(function (slotBtn) {
        slotBtn.addEventListener("click", function () {
          timeInput.value = slotBtn.dataset.pickTime;
          error.hidden = true;
          slotsBox.querySelectorAll(".slot").forEach(function (s) { s.classList.toggle("selected", s === slotBtn); });
        });
      });
    }

    dateInput.addEventListener("change", function () {
      error.hidden = true;
      renderSlotSuggestions();
    });
    timeInput.addEventListener("input", function () {
      error.hidden = true;
      slotsBox.querySelectorAll(".slot").forEach(function (s) { s.classList.toggle("selected", s.dataset.pickTime === timeInput.value); });
    });
    document.addEventListener("keydown", onKey);
    dialog.querySelector("[data-reschedule-close]").addEventListener("click", close);
    dialog.querySelector(".ml-reschedule-backdrop").addEventListener("click", close);
    dialog.querySelector(".ml-reschedule-form").addEventListener("submit", function (event) {
      event.preventDefault();
      error.hidden = true;
      if (onSubmit(dateInput.value, timeInput.value, showInlineError)) close();
    });
    document.body.appendChild(dialog);
    renderSlotSuggestions();
    dateInput.focus();
  }

  var flash = ML.consumeFlash();
  if (flash) showToastNotification(flash);

  function myAppointments() {
    return getAppointments().filter(function (appointment) {
      return appointment && ML.normalizeEmail(appointment.patientEmail) === ML.normalizeEmail(user.email);
    });
  }
  function myWaitlist() {
    var list = ML.parseJSON("medilink_waitlist", []);
    return (Array.isArray(list) ? list : []).filter(function (item) {
      return item && ML.normalizeEmail(item.patientEmail) === ML.normalizeEmail(user.email);
    });
  }
  function doctorById(id) {
    return getDoctors().find(function (doctor) { return Number(doctor.id) === Number(id); });
  }
  function upcomingSorted(list) {
    return list.filter(function (item) { return item.status !== "Annulé" && item.date >= ML.todayISO(); })
      .sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });
  }
  function buildPatientNotifications() {
    var items = [];
    myAppointments().forEach(function (item) {
      if (item.status === "Annulé") {
        items.push({
          type: "cancellation",
          at: item.cancelledAt || item.date,
          title: "Rendez-vous annulé",
          badge: "Annulation",
          badgeClass: "cancelled",
          text: item.doctorName + " · " + ML.formatDateFR(item.date) + " à " + item.time,
          href: "appointments.html"
        });
      } else if (item.rescheduledAt) {
        items.push({
          type: "reschedule",
          at: item.rescheduledAt,
          title: "Rendez-vous reporté",
          badge: "Report",
          badgeClass: "pending",
          text: item.doctorName + " · désormais le " + ML.formatDateFR(item.date) + " à " + item.time,
          href: "appointments.html"
        });
      } else {
        items.push({
          type: "booking",
          at: item.createdAt || item.date,
          title: "Consultation confirmée",
          badge: "Confirmé",
          badgeClass: "",
          text: item.doctorName + " · " + ML.formatDateFR(item.date) + " à " + item.time,
          href: "appointments.html"
        });
      }
    });
    myWaitlist().forEach(function (item) {
      var doc = doctorById(item.doctorId);
      items.push({
        type: "waitlist",
        at: item.date,
        title: "Liste d’attente active",
        badge: "Attente",
        badgeClass: "pending",
        text: (doc ? doc.name : "Médecin") + " · " + ML.formatDateFR(item.date),
        href: "waiting-list.html"
      });
    });
    items.sort(function (a, b) { return String(b.at || "").localeCompare(String(a.at || "")); });
    return items;
  }

  function syncBadges() {
    var waitCount = myWaitlist().length;
    var waitBadge = document.getElementById("side-wait-count");
    if (waitBadge) { waitBadge.hidden = waitCount === 0; waitBadge.textContent = waitCount; }
    var waitEl = document.getElementById("wait-count");
    if (waitEl) waitEl.textContent = waitCount;

    var notifCount = buildPatientNotifications().length;
    var notifBadge = document.getElementById("side-notif-count");
    if (notifBadge) { notifBadge.hidden = notifCount === 0; notifBadge.textContent = notifCount; }
    return notifCount;
  }
  function apptCard(item) {
    var doctor = doctorById(item.doctorId) || { name: item.doctorName, specialty: item.specialty, city: "", address: "", emoji: "🩺" };
    var cancelled = item.status === "Annulé";
    var isPast = !cancelled && item.date < ML.todayISO();
    var statusLabel = isPast ? "Passé" : item.status;
    var statusClass = cancelled ? " cancelled" : (isPast ? " past" : "");
    var price = item.price || doctor.price || "—";
    var sub = ML.esc(item.type || "Cabinet") + (item.reason ? " · " + ML.esc(item.reason) : "");
    var actions = (cancelled || isPast)
      ? ""
      : '<div class="appt-actions"><button type="button" class="btn btn-outline btn-small" data-reschedule="' + ML.esc(item.id) + '">Reporter</button><button type="button" class="danger-btn" data-cancel="' + ML.esc(item.id) + '">Annuler la visite</button></div>';
    return '<article class="appt-card"><div class="appt-head">' + doctorAvatarHTML(doctor) + "<div><h3>" + ML.esc(item.doctorName) + '</h3><p>' + ML.esc(item.specialty) + (doctor.city ? " · " + ML.esc(doctor.city) : "") + '</p></div><span class="status' + statusClass + '">' + ML.esc(statusLabel) + '</span></div><div class="appt-meta"><span>▦ <span class="mono">' + ML.esc(item.date) + '</span></span><span>◷ <span class="mono">' + ML.esc(item.time) + '</span></span><span class="mono">' + ML.esc(price) + ' MAD</span><span>' + sub + '</span></div>' + actions + "</article>";
  }

  var welcome = document.getElementById("welcome");
  if (welcome) welcome.textContent = "Bonjour " + user.name;

  var totalNotifCount = syncBadges();

  var activeEl = document.getElementById("active-count");
  if (activeEl) {
    var mine = myAppointments();
    var upcoming = upcomingSorted(mine);
    var cancelledCount = mine.filter(function (item) { return item.status === "Annulé"; }).length;
    activeEl.textContent = upcoming.length;
    var cancelEl = document.getElementById("cancel-count");
    if (cancelEl) cancelEl.textContent = cancelledCount;
    var next = upcoming[0];
    var nextLabel = document.getElementById("next-label");
    if (nextLabel) nextLabel.textContent = next ? ("Prochain : " + ML.formatDateFR(next.date) + " à " + next.time) : "Aucune visite à venir";
    var notifEl = document.getElementById("notif-count");
    var notifSub = document.getElementById("notif-sub");
    if (notifEl) notifEl.textContent = totalNotifCount;
    if (notifSub) notifSub.textContent = totalNotifCount > 0 ? "Alertes enregistrées" : "Aucune alerte";
    var nextEl = document.getElementById("next-appointment");
    if (nextEl) {
      nextEl.innerHTML = upcoming.length
        ? '<div class="appointment-grid">' + upcoming.slice(0, 4).map(apptCard).join("") + "</div>"
        : '<div class="panel empty-state">Vous n\'avez pas encore de consultation. <a href="../doctors.html" style="color:var(--primary);font-weight:600;text-decoration:underline">Trouver un médecin</a></div>';
    }
  }

  var list = document.getElementById("appointments-list");
  if (list) {
    var mine2 = myAppointments().sort(function (a, b) { return (b.date + b.time).localeCompare(a.date + a.time); });
    list.innerHTML = mine2.length
      ? '<div class="appointment-grid">' + mine2.map(apptCard).join("") + "</div>"
      : '<div class="panel empty-state">Aucun rendez-vous pour le moment. <a href="../doctors.html" style="color:var(--primary);font-weight:600;text-decoration:underline">Réserver une consultation</a></div>';
  }

  var notifList = document.getElementById("patient-notifications");
  if (notifList) {
    var allNotifs = buildPatientNotifications();
    var currentFilter = "all";
    function renderNotifications(filter) {
      currentFilter = filter || "all";
      var filtered = currentFilter === "all"
        ? allNotifs
        : allNotifs.filter(function (n) { return n.type === currentFilter; });
      notifList.innerHTML = filtered.length
        ? filtered.map(function (n) {
            return '<div class="notification notif-row"><div><b>' + ML.esc(n.title) + "</b>" + ML.esc(n.text) + '</div><div class="notif-row-meta"><span class="status' + (n.badgeClass ? " " + n.badgeClass : "") + '">' + ML.esc(n.badge) + '</span><a class="text-link" href="' + ML.esc(n.href) + '">Voir →</a></div></div>';
          }).join("")
        : '<div class="empty-state">Aucune notification dans cette catégorie.</div>';
    }
    var filterBar = document.getElementById("notif-filters");
    if (filterBar) {
      filterBar.querySelectorAll("[data-notif-filter]").forEach(function (tab) {
        tab.addEventListener("click", function () {
          filterBar.querySelectorAll("[data-notif-filter]").forEach(function (t) {
            var active = t === tab;
            t.classList.toggle("active", active);
            t.setAttribute("aria-selected", active ? "true" : "false");
          });
          renderNotifications(tab.dataset.notifFilter);
        });
      });
    }
    renderNotifications("all");
  }

  document.querySelectorAll("[data-cancel]").forEach(function (button) {
    button.addEventListener("click", function () {
      var appointments = getAppointments();
      var item = appointments.find(function (appointment) { return String(appointment.id) === String(button.dataset.cancel); });
      if (!item || ML.normalizeEmail(item.patientEmail) !== ML.normalizeEmail(user.email) || item.status === "Annulé") return;
      showCancellationConfirm(item, button, function () {
        var latest = getAppointments();
        var current = latest.find(function (appointment) { return String(appointment.id) === String(item.id); });
        if (!current || ML.normalizeEmail(current.patientEmail) !== ML.normalizeEmail(user.email) || current.status === "Annulé") return;
        current.status = "Annulé";
        current.cancelledAt = new Date().toISOString();
        if (!saveAppointments(latest)) {
          showToastNotification({ type: "error", message: "Impossible d’enregistrer l’annulation dans ce navigateur." });
          return;
        }
        ML.setFlash({
          type: "cancellation",
          doctorName: current.doctorName,
          specialty: current.specialty,
          date: current.date,
          time: current.time
        });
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
      showRescheduleDialog(item, doctor, button, function (choice, timeChoice, showError) {
        choice = String(choice || "").trim();
        timeChoice = String(timeChoice || "").trim();
        if (!ML.isValidDateISO(choice) || choice < ML.todayISO()) {
          showError("Choisissez une date valide, aujourd’hui ou plus tard.");
          return false;
        }
        if (!ML.isValidTimeHHMM(timeChoice)) {
          showError("Choisissez un horaire valide au format HH:MM.");
          return false;
        }
        if (ML.isPastSlot(choice, timeChoice)) {
          showError("Cet horaire est déjà passé. Choisissez un créneau ultérieur.");
          return false;
        }
        if (doctor && getDoctorSlots(doctor, choice).indexOf(timeChoice) === -1) {
          showError("Ce créneau n’est pas disponible chez ce médecin pour cette date.");
          return false;
        }
        var latest = getAppointments();
        var current = latest.find(function (appointment) { return String(appointment.id) === String(item.id); });
        if (!current || ML.normalizeEmail(current.patientEmail) !== ML.normalizeEmail(user.email) || current.status === "Annulé") {
          showError("Cette réservation a déjà été modifiée. Rechargez la page.");
          return false;
        }
        var conflict = latest.some(function (appointment) {
          return String(appointment.id) !== String(current.id) &&
            Number(appointment.doctorId) === Number(current.doctorId) &&
            appointment.date === choice &&
            appointment.time === timeChoice &&
            appointment.status !== "Annulé";
        });
        if (conflict) {
          showError("Ce créneau est déjà réservé. Choisissez-en un autre.");
          return false;
        }
        current.date = choice;
        current.time = timeChoice;
        current.rescheduledAt = new Date().toISOString();
        if (!saveAppointments(latest)) {
          showError("Impossible d’enregistrer ce report dans ce navigateur.");
          return false;
        }
        ML.setFlash({
          type: "reschedule",
          doctorName: current.doctorName,
          date: current.date,
          time: current.time
        });
        location.reload();
        return true;
      });
    });
  });

  var waitForm = document.getElementById("wait-form");
  if (waitForm) {
    var select = document.getElementById("wait-doctor");
    var dateInput = document.getElementById("wait-date");
    var waitResult = document.getElementById("wait-result");
    var waitError = document.getElementById("wait-error");
    select.innerHTML = getDoctors().map(function (doctor) {
      return '<option value="' + ML.esc(doctor.id) + '">' + ML.esc(doctor.name) + " — " + ML.esc(doctor.specialty) + "</option>";
    }).join("");
    dateInput.min = ML.todayISO();

    function renderMyWaitlist() {
      var box = document.getElementById("my-waitlist");
      if (!box) return;
      var mine = myWaitlist().sort(function (a, b) { return String(a.date || "").localeCompare(String(b.date || "")); });
      box.innerHTML = mine.length ? "<h3 style='font:700 15px var(--font-display);margin:18px 0 12px'>Mes inscriptions</h3>" + mine.map(function (item, index) {
        var doctor = doctorById(item.doctorId);
        return '<div class="wait-queue-item"><span><b>' + ML.esc(doctor ? doctor.name : "Médecin") + '</b><small>' + ML.esc(ML.formatDateFR(item.date)) + '</small></span><span class="wait-queue-actions"><span class="rank">#' + (index + 1) + '</span><button type="button" class="danger-btn btn-xs" data-remove-wait="' + ML.esc(item.id) + '">Retirer</button></span></div>';
      }).join("") : '<div class="empty-state" style="padding:18px 0 4px">Vous n’avez aucune inscription en liste d’attente.</div>';
      box.querySelectorAll("[data-remove-wait]").forEach(function (rmBtn) {
        rmBtn.addEventListener("click", function () {
          ML.clearError(waitError);
          var raw = ML.parseJSON("medilink_waitlist", []);
          var allWait = Array.isArray(raw) ? raw : [];
          var email = ML.normalizeEmail(user.email);
          var nextWait = allWait.filter(function (entry) {
            return !(String(entry.id) === String(rmBtn.dataset.removeWait) && ML.normalizeEmail(entry.patientEmail) === email);
          });
          if (!ML.saveJSON("medilink_waitlist", nextWait)) {
            ML.showError(waitError, "Impossible de mettre à jour la liste d’attente.");
            return;
          }
          if (waitResult) waitResult.innerHTML = '<div class="notice">Inscription retirée de la liste d’attente.</div>';
          renderMyWaitlist();
        });
      });
      syncBadges();
    }

    waitForm.addEventListener("input", function () { ML.clearError(waitError); });
    waitForm.addEventListener("submit", function (event) {
      event.preventDefault();
      ML.clearError(waitError);
      if (waitResult) waitResult.innerHTML = "";
      if (!ML.isValidDateISO(dateInput.value) || dateInput.value < ML.todayISO()) {
        ML.showError(waitError, "Choisissez une date valide, aujourd’hui ou plus tard.");
        return;
      }
      var list = ML.parseJSON("medilink_waitlist", []);
      if (!Array.isArray(list)) list = [];
      var email = ML.normalizeEmail(user.email);
      var duplicate = list.some(function (item) {
        return Number(item.doctorId) === Number(select.value) && item.date === dateInput.value && ML.normalizeEmail(item.patientEmail) === email;
      });
      if (duplicate) {
        ML.showError(waitError, "Vous êtes déjà inscrit sur cette liste d'attente pour cette date.");
        return;
      }
      list.push({ id: Date.now(), doctorId: Number(select.value), date: dateInput.value, patient: user.name, patientEmail: email });
      if (!ML.saveJSON("medilink_waitlist", list)) {
        ML.showError(waitError, "Impossible d'enregistrer la liste d'attente.");
        return;
      }
      if (waitResult) waitResult.innerHTML = '<div class="notice">Vous avez été ajouté à la liste d\'attente (simulation).</div>';
      waitForm.reset();
      dateInput.min = ML.todayISO();
      renderMyWaitlist();
    });
    renderMyWaitlist();
  }
});
