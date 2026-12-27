# Architecture MediLink Maroc

## Architecture technique
MediLink est un site web statique HTML/CSS/JavaScript, sans dépendance de framework ni backend. Les comptes, sessions, médecins, rendez-vous, disponibilités et listes d’attente sont stockés dans `localStorage` via les helpers partagés de `js/utils.js`. Les scripts sont chargés par page avec des chemins relatifs adaptés aux dossiers `patient/` et `doctor/`. Le serveur de développement sert la racine sur le port 3000.

Les profils médecins utilisent un modèle extensible dans `js/data.js` : `education`, `certificates`, `experience`, `languages`, `services`, `consultationModes` et `clinicHours`. `normalizeDoctor()` fournit des valeurs neutres aux profils ajoutés par inscription afin que l’affichage public reste robuste lorsque les champs ne sont pas encore renseignés. `js/booking.js` rend ces blocs avec échappement systématique et affiche une note indiquant le caractère démonstratif des parcours locaux. Le bouton « rendez-vous le plus proche » parcourt localement les 60 jours à venir, croise les créneaux récurrents, les créneaux personnalisés et les réservations stockées, puis sélectionne le premier créneau libre.

Lors du rendu d’une date, `js/booking.js` lit aussi les rendez-vous actifs du navigateur : les créneaux déjà confirmés sont désactivés et un compteur d’indisponibilités est affiché. Une vérification est répétée au moment de confirmer afin de gérer un changement intervenu entre l’affichage et le clic.

Après une annulation, `js/patient.js` enregistre une notification flash locale puis la restitue après le rechargement : elle indique le médecin, la date et l’heure, propose une fermeture manuelle, disparaît automatiquement et désactive ses animations avec `prefers-reduced-motion`.

L’action d’annulation passe d’abord par une fenêtre animée à deux boutons (« Garder ma réservation » et « Oui, valider l’annulation »). Le changement de statut n’est effectué qu’après le second choix et une nouvelle lecture de la réservation est faite pour éviter d’annuler un élément déjà modifié.

Le bouton « Reporter » ouvre `showRescheduleDialog()` dans `js/patient.js`. La modal rappelle le médecin et le rendez-vous courant, préremplit une date et une heure, impose une date minimale correspondant à aujourd’hui et affiche les erreurs directement dans le formulaire. À la soumission, l’application vérifie le format, les disponibilités du médecin et les conflits à partir d’une relecture de `localStorage`, puis enregistre `rescheduledAt`. Les styles `.ml-reschedule-*` de `css/style.css` fournissent l’entrée animée, la fermeture progressive, l’adaptation mobile et le respect de `prefers-reduced-motion`.

`js/assistant.js` ajoute un widget de conversation côté navigateur, sans backend ni clé API. Les réponses sont déterminées par des intentions simples et préprogrammées ; le composant utilise `textContent` pour afficher les messages saisis et rappelle son statut de démonstration médicale.

## Direction design premium choisie

### Design Movement
Médical premium contemporain : surfaces ivoire lumineuses, bleu profond de confiance, accents vert clinique et profondeur légère. L’interface doit évoquer un cabinet fiable et haut de gamme sans devenir froide ni décorative.

### Core Principles
- Clarté clinique : hiérarchie typographique nette et actions immédiatement compréhensibles.
- Confiance progressive : informations de médecin, avis, tarif et créneaux visibles avant l’engagement.
- Chaleur humaine : portraits, microcopies rassurantes et illustrations sobres.
- Continuité : mêmes motifs de navigation entre espace public, patient et médecin.
- Élégance silencieuse : reliefs, bordures et mouvements subtils guident l’attention au lieu de la distraire.

### Color Philosophy
Le bleu profond porte la confiance et la lisibilité des actions médicales ; l’ivoire réduit la froideur institutionnelle ; le vert clinique indique la disponibilité et les états positifs. Les ombres froides et les halos bleutés donnent de la profondeur sans alourdir les écrans.

### Layout Paradigm
Les pages combinent une navigation supérieure respirante pour le public, puis une barre latérale persistante pour les espaces de travail. Les cartes de médecins et panneaux de rendez-vous suivent un flux vertical éditorial plutôt qu’un dashboard surchargé.

### Signature Elements
- Marque plus médicale dans un carré bleu arrondi.
- Créneaux affichés comme des pastilles monospaces faciles à scanner.
- Badges de confiance et de statut placés près de l’information concernée.

### Interaction Philosophy
Chaque action destructive ou engageante explique son résultat. Les filtres, créneaux et rôles ont un état sélectionné explicite. Les redirections suivent l’intention de l’utilisateur et ne laissent pas un état de session incohérent.

### Animation
Les pages utilisent des apparitions douces au chargement, des élévations de cartes au survol, un reflet très discret sur les CTA, un flottement lent du rappel de créneau et un halo sur le créneau sélectionné. Les transitions restent courtes, fonctionnelles et sont entièrement désactivées avec `prefers-reduced-motion`.

La couche de finition ajoutée dans `css/style.css` généralise cette direction à toutes les pages : entrée progressive de la page, halos et gradients de fond, reflets au survol des cartes, micro-interactions des boutons, profondeur des panneaux et navigation latérale plus expressive. Elle reste sans dépendance JavaScript, conserve les classes métier existantes et supprime les mouvements décoratifs lorsque `prefers-reduced-motion` est actif.

### Typography System
Mulish pour les contrôles, labels et informations opérationnelles ; Radio Canada Big pour les titres et la personnalité éditoriale ; Red Hat Mono pour les heures, tarifs et données compactes.

### Brand Essence
MediLink Maroc aide les patients à trouver rapidement un médecin vérifié et un créneau clair, tout en donnant aux praticiens un espace simple pour organiser leur activité. Personnalité : fiable, humaine, directe.

### Brand Voice
Les titres sont rassurants et précis ; les CTA décrivent l’action réelle. Exemples : « Trouvez le bon médecin, au bon moment. » et « Confirmer la consultation ».

### Wordmark & Logo
Un mot-symbole MediLink accompagné d’un carré arrondi bleu contenant une croix médicale simple ; le carré reste le repère de navigation sur toutes les pages.

### Signature Brand Color
Bleu MediLink `#00429d`, utilisé pour les CTA principaux, les repères actifs et les éléments de confiance.
