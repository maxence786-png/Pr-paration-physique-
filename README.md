# Prépa Physique Studio

Application web progressive (PWA) de préparation physique, pensée pour smartphone Android et tablette.

## Version 1.1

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
- Import intelligent de PDF, photos et vidéos via l'API OpenAI Responses.
- Extraction de plusieurs exercices par support et préremplissage des champs.
- Analyse vidéo par échantillonnage de 3 à 8 images représentatives (sans transcription audio).
- Révision et modification des fiches, indicateur de confiance, provenance et détection de doublons avant validation.
- Clé API enregistrée dans le stockage local du navigateur, hors sauvegarde JSON.
- Import CSV, JSON et texte conservé comme fonction secondaire.
- Référencement de ressources web.
- Export JSON complet, restauration par remplacement ou fusion (exercices, séances, ressources, performances et plans), export CSV des exercices.
- PWA et cache hors connexion ; les données restent stockées dans le navigateur.
- Migration des anciennes données conservant les exercices, séances, ressources et performances.

## Publication GitHub Pages
Dans Settings > Pages, choisir Deploy from a branch, branche `main`, dossier `/(root)`.

## Données et confidentialité
Hors analyse IA, aucun compte ni serveur applicatif n'est nécessaire : les données de l'application restent stockées localement dans le navigateur, sans synchronisation automatique. L'analyse IA est une option qui nécessite le service Cloudflare Worker décrit ci-dessous. Pour changer d'appareil ou de navigateur, exporter puis restaurer la sauvegarde JSON. Ne pas effacer les données du navigateur sans sauvegarde.

## Limites connues
L'analyse IA nécessite une clé API OpenAI, une connexion Internet et un compte API facturé. Les fichiers sélectionnés sont envoyés à OpenAI. La clé est stockée dans le localStorage de l'appareil : elle n'est pas protégée contre une personne ayant accès au navigateur et ne doit pas être utilisée sur un appareil partagé. Les vidéos sont analysées à partir d'images échantillonnées ; l'audio n'est pas transcrit. Les médias d'origine ne sont pas conservés dans la bibliothèque. Vérifier systématiquement les fiches générées par IA avant utilisation. Les analyses de volume ne comptabilisent que les mesures complètes charge × répétitions × séries. Le chronomètre nécessite de garder la page ouverte ; le navigateur mobile peut ralentir les minuteries en arrière-plan. Les propositions de séances doivent être vérifiées et adaptées par l'utilisateur.

## Contrôles qualité
Le workflow GitHub Actions exécute les contrôles statiques : syntaxe JavaScript intégrée, cohérence des identifiants HTML, manifeste PWA et présence du service worker. Cela ne remplace pas un test manuel sur les navigateurs et appareils cibles.


## Service IA sécurisé (Cloudflare Worker)

L'application GitHub Pages est statique : elle ne doit jamais contenir une clé API OpenAI. Le fichier `worker.js` fourni à la racine sert de relais sécurisé.

1. Créer un compte Cloudflare et ouvrir **Workers & Pages**.
2. Créer un Worker, puis copier le contenu de `worker.js` dans son éditeur et déployer.
3. Dans les paramètres du Worker, ajouter un secret nommé `OPENAI_API_KEY` contenant la clé API du projet OpenAI. Ne jamais coller cette clé dans l'application ou dans GitHub.
4. Configurer une règle Cloudflare de limitation de requêtes sur l'adresse du Worker et définir un plafond de dépenses/alertes sur le projet API OpenAI. L'autorisation CORS limite les appels depuis les navigateurs d'autres origines, mais ne constitue pas une authentification.
5. Copier l'adresse HTTPS du Worker dans l'onglet Imports de l'application et l'enregistrer.

Le Worker n'est pas déployé automatiquement par GitHub Pages : cette étape Cloudflare est nécessaire une seule fois. L'application conserve uniquement l'adresse du Worker sur l'appareil.
