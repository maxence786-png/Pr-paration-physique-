# Prépa Physique Studio

Application web progressive (PWA) de préparation physique, pensée pour smartphone et tablette.

## Version 0.3
- Banque d'exercices enrichie : objectif, groupes musculaires, matériel, niveau, durée, répétitions, respiration, description, erreurs fréquentes, variantes et ressource.
- Recherche multicritère et filtres par catégorie, niveau et matériel.
- Constructeur de séances : choix du format, date prévue, échauffement, sélection et réorganisation des exercices, séries, répétitions, repos et consignes individuelles.
- Proposition automatique d'une sélection depuis la bibliothèque (à contrôler et adapter).
- Estimation indicative de durée et impression de séance.
- Programme daté, validation de réalisation, historique et estimation du temps réalisé.
- **Suivi des performances par exercice** : charge, répétitions, séries, durée et observations, avec historique filtrable et repère de charge maximale enregistrée.
- Import CSV/JSON/texte avec aperçu, détection simple de doublons et validation avant ajout.
- Référencement de ressources URL.
- Export JSON complet incluant les performances, restauration par remplacement ou fusion, export CSV des exercices.
- PWA et cache hors connexion.
- Migration des données antérieures : les exercices, séances et ressources existants sont conservés ; le suivi de performance est ajouté sans supprimer les données.

## Publication GitHub Pages
Dans Settings > Pages, choisir Deploy from a branch, branche `main`, dossier `/(root)`.

## Données et confidentialité
Les données sont stockées dans le stockage local du navigateur. Il n'y a pas de compte, de serveur applicatif ni de synchronisation automatique. Pour changer d'appareil ou de navigateur, exporter puis restaurer la sauvegarde JSON. Ne pas effacer les données du navigateur sans sauvegarde.

## Limites connues
L'import CSV/JSON/texte est une aide au préremplissage, pas une extraction IA garantie. L'application ne télécharge pas les vidéos, n'extrait pas le contenu des URL, ne fait pas encore d'OCR d'image ni d'extraction PDF avancée. Les propositions automatiques ne remplacent pas la validation de la séance par l'encadrant.
