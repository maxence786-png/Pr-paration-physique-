# Prépa Physique Studio

Application web progressive (PWA) de préparation physique, pensée pour smartphone Android et tablette.

## Version 1.0

### Bibliothèque et séances
- Banque d'exercices avec objectifs, groupes musculaires, matériel, niveau, durée, répétitions, respiration, description, erreurs, variantes et ressource.
- Recherche et filtres multicritères.
- Constructeur manuel de séances, formats Tabata, HIIT, EMOM, AMRAP, circuit, séries classiques, superset, pyramidal et cardio continu.
- Réorganisation des exercices, paramètres individuels, estimation indicative de durée et impression.

### Programmation
- Calendrier des séances avec dates, validation et historique.
- Création de plans multi-semaines : objectif, date de départ, durée, fréquence cible, niveau et consignes.
- Association des séances à un plan et à une semaine.
- Suivi de la réalisation par semaine avec repères de progression.

### Suivi et analyses
- Enregistrement des charges, répétitions, séries, durées et observations par exercice.
- Historique filtrable et records de charge.
- Analyse du volume hebdomadaire lorsque charge, répétitions et séries sont renseignées.
- Chronomètre d'intervalles travail/repos avec tours, pause et réinitialisation.

### Imports, sauvegardes et fonctionnement
- Import CSV, JSON et texte avec aperçu et validation avant ajout.
- Détection simple des doublons par nom.
- Référencement de ressources web.
- Export JSON complet, restauration par remplacement ou fusion (exercices, séances, ressources, performances et plans), export CSV des exercices.
- PWA et cache hors connexion ; les données restent stockées dans le navigateur.
- Migration des anciennes données conservant les exercices, séances, ressources et performances.

## Publication GitHub Pages
Dans Settings > Pages, choisir Deploy from a branch, branche `main`, dossier `/(root)`.

## Données et confidentialité
Pas de compte obligatoire, pas de serveur applicatif et pas de synchronisation automatique. Les données sont stockées localement dans le navigateur. Pour changer d'appareil ou de navigateur, exporter puis restaurer la sauvegarde JSON. Ne pas effacer les données du navigateur sans sauvegarde.

## Limites connues
L'import est une aide au préremplissage, pas une extraction IA garantie. Les PDF complexes, photos, OCR, extraction automatique des vidéos et analyse du contenu des URL ne sont pas pris en charge dans cette version. Les analyses de volume ne comptabilisent que les mesures complètes charge × répétitions × séries. Le chronomètre nécessite de garder la page ouverte ; le navigateur mobile peut ralentir les minuteries en arrière-plan. Les propositions de séances doivent être vérifiées et adaptées par l'utilisateur.

## Contrôles qualité
Le workflow GitHub Actions exécute les contrôles statiques : syntaxe JavaScript intégrée, cohérence des identifiants HTML, manifeste PWA et présence du service worker. Cela ne remplace pas un test manuel sur les navigateurs et appareils cibles.
