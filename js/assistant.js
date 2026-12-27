/* MediLink — assistant local de démonstration, sans API ni connexion externe */
document.addEventListener("DOMContentLoaded", function () {
  if (document.getElementById("ml-assistant")) return;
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
    if (link) { var a = document.createElement("a"); a.href = link.href; a.textContent = link.label; a.className = "ml-assistant-link"; item.appendChild(a); }
    messages.appendChild(item);
    messages.scrollTop = messages.scrollHeight;
  }
  function answer(question) {
    var q = normalize(question);
    if (!q) return "Écrivez votre question et je vous aiderai à utiliser MediLink.";
    if (/bonjour|salut|bonsoir|hello/.test(q)) return "Bonjour ! Je peux vous aider à trouver un médecin, comprendre la réservation ou choisir le créneau le plus proche.";
    if (/urgence|grave|douleur intense|danger/.test(q)) return "Si votre situation est urgente ou grave, contactez immédiatement les services d’urgence locaux ou rendez-vous aux urgences. MediLink ne remplace pas un avis médical.";
    if (/plus proche|plus tot|premier creneau|prochain creneau|rapidement/.test(q)) return "Ouvrez le profil du médecin choisi, puis cliquez sur « Prendre le rendez-vous le plus proche ». MediLink sélectionnera le premier créneau libre trouvé.";
    if (/rendez vous|rendez-vous|reserver|reservation|créneau|creneau|consultation/.test(q)) return "Pour réserver, recherchez un médecin, ouvrez son profil, choisissez un créneau puis connectez-vous avec un compte patient pour confirmer.";
    if (/medecin|specialite|dermatolog|dentiste|cardiolog|pediatr|ophtalmolog|generaliste/.test(q)) return "Vous pouvez filtrer les médecins par spécialité, ville, note, tarif et disponibilité depuis la page « Trouver un médecin ».";
    if (/assurance|cnss|cnops|axa|mutuelle/.test(q)) return "Les assurances acceptées sont indiquées dans chaque profil médecin. Les profils de démonstration affichent notamment CNSS, CNOPS ou AXA selon le praticien.";
    if (/inscri|compte|connect|connexion|patient/.test(q)) return "Cliquez sur « Créer un compte » pour vous inscrire comme patient. La connexion est nécessaire pour confirmer un rendez-vous et retrouver vos consultations.";
    if (/annul/.test(q)) return "Un rendez-vous confirmé peut être retrouvé et annulé depuis l’espace patient, selon les options disponibles dans la démo.";
    if (/prix|tarif|cout|mad/.test(q)) return "Le tarif est affiché en MAD sur chaque carte et chaque profil médecin avant la réservation.";
    return "Je peux vous aider avec les médecins, les spécialités, les tarifs, les assurances, l’inscription et les rendez-vous. Essayez : « Je veux le rendez-vous le plus proche ».";
  }
  function ask(question) {
    var value = String(question || "").trim();
    if (!value) return;
    addMessage(value, "user");
    input.value = "";
    window.setTimeout(function () { addMessage(answer(value), "bot"); }, 180);
  }
  function open() { panel.hidden = false; toggle.setAttribute("aria-expanded", "true"); if (!messages.children.length) addMessage("Bonjour ! Je suis l’assistant local MediLink. Comment puis-je vous aider ?", "bot"); input.focus(); }
  function hide() { panel.hidden = true; toggle.setAttribute("aria-expanded", "false"); }
  toggle.addEventListener("click", function () { panel.hidden ? open() : hide(); });
  close.addEventListener("click", hide);
  form.addEventListener("submit", function (event) { event.preventDefault(); ask(input.value); });
  suggestions.forEach(function (button) { button.addEventListener("click", function () { ask(button.dataset.question); }); });
});
