/* MediLink — assistant local de démonstration, sans API ni connexion externe */
document.addEventListener("DOMContentLoaded", function () {
  if (document.getElementById("ml-assistant")) return;
  var prefix = window.ML && ML.basePrefix ? ML.basePrefix() : "";
  var root = document.createElement("section");
  root.id = "ml-assistant";
  root.className = "ml-assistant";
  root.innerHTML = '<button class="ml-assistant-toggle" type="button" aria-expanded="false" aria-controls="ml-assistant-panel"><span class="ml-assistant-icon">✦</span><span>Assistant MediLink</span></button><div class="ml-assistant-panel" id="ml-assistant-panel" hidden><div class="ml-assistant-head"><div><strong>Assistant MediLink</strong><small>Démo locale · réponses instantanées</small></div><button class="ml-assistant-close" type="button" aria-label="Fermer">×</button></div><div class="ml-assistant-messages" role="log" aria-live="polite"></div><div class="ml-assistant-suggestions"><button type="button" data-question="Comment prendre un rendez-vous ?">Prendre un rendez-vous</button><button type="button" data-question="Je veux le rendez-vous le plus proche">Créneau le plus proche</button><button type="button" data-question="Quelles assurances acceptez-vous ?">Assurances</button></div><form class="ml-assistant-form"><label class="sr-only" for="ml-assistant-input">Votre question</label><input id="ml-assistant-input" autocomplete="off" placeholder="Écrivez votre question…"><button type="submit" aria-label="Envoyer">➤</button></form><p class="ml-assistant-disclaimer">Assistant de démonstration : il ne remplace pas un professionnel de santé.</p></div>';
  document.body.appendChild(root);
  var toggle = root.querySelector(".ml-assistant-toggle");
  var panel = root.querySelector(".ml-assistant-panel");
  var close = root.querySelector(".ml-assistant-close");
  var messages = root.querySelector(".ml-assistant-messages");
  var form = root.querySelector(".ml-assistant-form");
  var input = root.querySelector("#ml-assistant-input");
  var suggestions = root.querySelectorAll("[data-question]");

  function normalize(text) { return String(text || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function addMessage(text, from, link) {
    var item = document.createElement("div");
    item.className = "ml-assistant-message " + from;
    var bubble = document.createElement("p");
    bubble.textContent = text;
    item.appendChild(bubble);
    if (link) {
      var a = document.createElement("a");
      a.href = link.href;
      a.textContent = link.label;
      a.className = "ml-assistant-link";
      item.appendChild(a);
    }
    messages.appendChild(item);
    messages.scrollTop = messages.scrollHeight;
  }
  function answer(question) {
    var q = normalize(question);
    if (!q) return { text: "Écrivez votre question et je vous aiderai à utiliser MediLink." };
    if (/bonjour|salut|bonsoir|hello/.test(q)) return { text: "Bonjour ! Je peux vous aider à trouver un médecin, comprendre la réservation ou choisir le créneau le plus proche." };
    if (/urgence|grave|douleur intense|danger/.test(q)) return { text: "Si votre situation est urgente ou grave, contactez immédiatement les services d’urgence locaux ou rendez-vous aux urgences. MediLink ne remplace pas un avis médical." };
    if (/plus proche|plus tot|premier creneau|prochain creneau|rapidement/.test(q)) {
      return {
        text: "Ouvrez le profil du médecin choisi, puis cliquez sur « Prendre le rendez-vous le plus proche ». MediLink sélectionnera le premier créneau libre trouvé.",
        link: { href: prefix + "doctors.html", label: "Voir les médecins →" }
      };
    }
    if (/annul|report|deplac|modifi/.test(q)) {
      return {
        text: "Vous pouvez reporter ou annuler un rendez-vous confirmé depuis la page « Mes rendez-vous » de votre espace patient.",
        link: { href: prefix + "patient/appointments.html", label: "Ouvrir mes rendez-vous →" }
      };
    }
    if (/rendez vous|rendez-vous|reserver|reservation|creneau|consultation/.test(q)) {
      return {
        text: "Pour réserver, recherchez un médecin, ouvrez son profil, choisissez un créneau puis connectez-vous avec un compte patient pour confirmer.",
        link: { href: prefix + "doctors.html", label: "Trouver un médecin →" }
      };
    }
    if (/medecin|specialite|dermatolog|dentiste|cardiolog|pediatr|ophtalmolog|generaliste/.test(q)) {
      return {
        text: "Vous pouvez filtrer les médecins par spécialité, ville, note, tarif et disponibilité depuis la page « Trouver un médecin ».",
        link: { href: prefix + "doctors.html", label: "Filtrer les médecins →" }
      };
    }
    if (/assurance|cnss|cnops|axa|mutuelle/.test(q)) {
      return {
        text: "Les assurances acceptées sont indiquées dans chaque profil médecin. Les profils de démonstration affichent notamment CNSS, CNOPS ou AXA selon le praticien.",
        link: { href: prefix + "doctors.html", label: "Comparer les profils →" }
      };
    }
    if (/inscri|compte|connect|connexion|patient/.test(q)) {
      return {
        text: "Cliquez sur « Créer un compte » pour vous inscrire comme patient ou médecin. La connexion est nécessaire pour confirmer un rendez-vous et retrouver vos consultations.",
        link: { href: prefix + "register.html", label: "Créer un compte →" }
      };
    }
    if (/prix|tarif|cout|mad/.test(q)) {
      return {
        text: "Le tarif est affiché en MAD sur chaque carte et chaque profil médecin avant la réservation.",
        link: { href: prefix + "doctors.html", label: "Voir les tarifs →" }
      };
    }
    return { text: "Je peux vous aider avec les médecins, les spécialités, les tarifs, les assurances, l’inscription et les rendez-vous. Essayez : « Je veux le rendez-vous le plus proche »." };
  }
  function ask(question) {
    var value = String(question || "").trim();
    if (!value) return;
    addMessage(value, "user");
    input.value = "";
    window.setTimeout(function () {
      var res = answer(value);
      addMessage(res.text, "bot", res.link);
    }, 180);
  }
  function open() {
    panel.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    if (!messages.children.length) addMessage("Bonjour ! Je suis l’assistant local MediLink. Comment puis-je vous aider ?", "bot");
    input.focus();
  }
  function hide() {
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
  }
  toggle.addEventListener("click", function () { panel.hidden ? open() : hide(); });
  close.addEventListener("click", function () { hide(); toggle.focus(); });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !panel.hidden) {
      hide();
      toggle.focus();
    }
  });
  form.addEventListener("submit", function (event) { event.preventDefault(); ask(input.value); });
  suggestions.forEach(function (button) { button.addEventListener("click", function () { ask(button.dataset.question); }); });
});
