MEDILINK MAROC — NOUVEAU DESIGN "STITCH"
=========================================

Ce que contient ce zip
----------------------
Le site MediLink entièrement reconstruit avec le design fourni
(stitch_medilink_medical_booking_platform), en français, avec toutes
les corrections de la version précédente conservées.

Design appliqué (fidèle aux maquettes)
--------------------------------------
- Couleurs : bleu médical profond #00429D / #0A58CA, teal #006A61 / #0D9488,
  fond bleu très clair #F8F9FF, cartes blanches, bordures douces.
- Polices : Mulish (titres), Radio Canada Big (textes), Red Hat Mono
  (tarifs en MAD, horaires, chiffres).
- Accueil : grand titre, recherche spécialité + ville, 3 statistiques,
  photo de consultation avec badge "prochain créneau", 6 spécialités,
  médecins en vedette avec photos, tarifs en MAD et créneaux, double
  carte Patients / Médecins.
- Recherche : panneau de filtres (mot-clé, spécialité, ville, note
  minimale, tarif max. avec curseur, disponibilité), compteur de
  résultats et tri (note, avis, tarif, nom).
- Profil médecin : photo, badge "Vérifié CNOM", note et avis vérifiés,
  tarif / assurances / téléphone, avis patients, panneau de réservation
  avec type de consultation (cabinet ou vidéo), date, créneaux, motif
  de visite, confirmation et liste d'attente pour un créneau plus tôt.
- Espaces patient et médecin : barre latérale (260 px) comme dans les
  maquettes, cartes statistiques, rendez-vous en cartes avec boutons
  Reporter / Annuler, calendrier médecin et file de liste d'attente.
- Connexion / Inscription : carte centrée avec onglets Connexion /
  Créer un compte et sélecteur visuel Patient / Médecin.
- Photos fournies intégrées : hero.jpg, salma.jpg, yassine.jpg, lina.jpg
  (dossier assets/img/, optimisées). Les médecins sans photo affichent
  un avatar initiales/emoji propre.

Fonctionnalités ajoutées par rapport à l'ancien design
--------------------------------------------------------
- Filtres avancés de recherche (note, tarif max., disponibilité) et tri.
- Type de consultation (Cabinet / Vidéo) et motif de visite enregistrés
  avec le rendez-vous.
- Bouton "Reporter" dans l'espace patient (avec vérification de conflit).
- Liste d'attente visible côté patient ("Mes inscriptions") et côté
  médecin (file avec rangs #1, #2...).
- Compteurs et badges dans les barres latérales (liste d'attente,
  notifications), note du médecin sur son tableau de bord, lien vers
  son profil public.

Corrections précédentes conservées
-----------------------------------
Comptes multiples, mots de passe hachés, pages privées protégées,
chaque patient/médecin ne voit que ses données, vraie déconnexion,
échappement HTML anti-injection, lecture localStorage protégée,
menu mobile, recherche insensible aux accents, dates en français.

Comment tester
--------------
1. Décompressez le zip, ouvrez le dossier dans VS Code, lancez
   index.html avec Live Server (ou tout serveur statique).
2. Accueil -> Rechercher (essayez "pediatre", "Rabat").
3. Ouvrez un profil -> choisissez Cabinet/Vidéo, une date, un créneau,
   ajoutez un motif -> Confirmer (créez d'abord un compte Patient
   pour retrouver le rendez-vous dans votre espace).
4. Espace patient -> Reporter ou Annuler la visite.
5. Créez un compte Médecin -> ajoutez une disponibilité, consultez
   le calendrier, la liste d'attente et les notifications.

Vérifications effectuées
------------------------
- Syntaxe JavaScript valide sur les 10 scripts.
- 0 lien cassé, balises équilibrées sur les 12 pages.
- Toutes les pages et images répondent en HTTP 200.
- Rendu vérifié dans le navigateur : accueil, recherche, profil médecin.
