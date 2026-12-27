# Exigences MediLink Maroc

## Parcours publics
- La page d’accueil doit permettre d’aller vers la recherche, l’inscription et la connexion.
- La recherche doit filtrer les médecins par nom, ville, spécialité, disponibilité, note et tarif.
- Chaque médecin doit avoir un profil public stable avec ses informations, avis et créneaux.

## Comptes et accès
- L’inscription doit fonctionner pour deux rôles : patient et médecin.
- Les champs spécialité et adresse du cabinet ne sont requis et visibles que pour le médecin.
- Un email déjà utilisé doit être refusé clairement.
- La connexion doit rediriger vers l’espace correspondant au rôle.
- Les espaces patient et médecin doivent être protégés : un visiteur non connecté est redirigé vers la connexion.
- Un patient ne doit pas accéder à l’espace médecin, et inversement.
- La déconnexion doit effacer la session et ramener à l’accueil.

## Rendez-vous
- Seul un patient connecté peut confirmer un rendez-vous ou rejoindre une liste d’attente.
- La réservation doit vérifier la date, le créneau et les doublons avant enregistrement.
- Les créneaux correspondant à un rendez-vous déjà confirmé ou actif doivent être détectés, désactivés et signalés comme déjà validés pour éviter une double réservation.
- Après réservation, le patient doit voir son rendez-vous dans son espace et pouvoir l’annuler.
- Avant une annulation, une notification spécifique doit expliquer au patient qu’il peut conserver sa réservation et proposer exactement deux choix : garder la réservation ou valider l’annulation.
- Après validation de l’annulation, une notification spécifique doit confirmer l’action avec le médecin, la date et l’heure du rendez-vous ; elle doit être animée, fermable et accessible sans animation forcée.
- Depuis un profil médecin, un patient peut demander automatiquement le premier créneau libre dans les 60 prochains jours ; la date et l’heure trouvées doivent être sélectionnées avant confirmation.
- Depuis son espace, un patient peut reporter une réservation dans une fenêtre animée et accessible, avec la date et l’heure actuelles rappelées, des champs préremplis, une validation inline sans `prompt()` ni `alert()`, et une vérification du créneau et des conflits avant enregistrement.
- Les données de démonstration restent locales au navigateur ; aucune donnée réelle ou authentification sécurisée n’est promise.

## Espace médecin
- Le médecin doit voir ses rendez-vous, patients, notifications et disponibilités.
- Les liens du tableau de bord, calendrier, patients et disponibilités doivent rester cohérents.

## Navigation
- Toutes les pages HTML et tous les appels principaux doivent avoir des liens relatifs valides.
- Les routes doivent être documentées dans `public/manus-routes.json`.

## Profils professionnels médecins
- Chaque profil public doit pouvoir présenter l’expérience, les années ou périodes d’études, les diplômes avec établissement, les certificats avec organisme et année, les langues, les domaines de prise en charge, les modalités de consultation et les horaires indicatifs.
- Les données de démonstration doivent être clairement identifiées comme telles et ne doivent pas être présentées comme une vérification réelle de diplômes ou de certificats.
- Les médecins créés par inscription, qui ne disposent pas encore de ces champs, doivent conserver un profil fonctionnel avec des valeurs neutres invitant à compléter leur parcours.
- Toutes les nouvelles données insérées dynamiquement dans le HTML doivent être échappées avec `ML.esc`.

## Assistant client
- Un assistant local de démonstration doit être accessible sur les pages publiques principales.
- Il répond à des questions préprogrammées sur les médecins, les rendez-vous, le premier créneau disponible, les assurances, les tarifs et les comptes.
- Il ne doit appeler aucune API externe, demander aucune clé et rappeler qu’il ne remplace pas un professionnel de santé.
