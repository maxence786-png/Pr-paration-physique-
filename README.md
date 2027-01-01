# Prépa Physique Studio

## Version 6.29 – fiabilisation des imports ZIP

- La limite contradictoire de 150 Mo sur les vidéos a été supprimée ; la limite ZIP32 de 4 Go par entrée reste soumise à l’espace réellement disponible dans le navigateur.
- Identité des fichiers de file intégrant le chemin ZIP : deux fichiers homonymes dans des dossiers différents ne sont plus confondus.
- Contrôle CRC32 de chaque fichier, vérification des en-têtes locaux/centraux, contrôle des chevauchements et limitation du répertoire central pour protéger la mémoire.
- Erreurs isolées par fichier : une entrée endommagée ne fait pas perdre les fichiers valides déjà extraits.
- Pause et arrêt de l’extraction ; les éléments déjà ajoutés à la file restent conservés.
- Reprise après interruption : sélectionner à nouveau le même ZIP ; les fichiers déjà présents dans la file ou déjà traités sont ignorés, les erreurs peuvent être réessayées.
- Rapport par fichier : ajouté, déjà présent, ignoré ou échec, avec conservation du dernier historique local.
- Cache PWA renouvelé en V629.


## Version 6.28 – import ZIP de grande taille en mode progressif

- L’archive complète n’est plus chargée en mémoire : l’application lit uniquement la fin du ZIP, son répertoire central, puis chaque fichier utile au moment de son extraction.
- Les vidéos non compressées dans le ZIP sont référencées par tranches du fichier d’origine ; les vidéos compressées sont décompressées en flux natif navigateur avant leur mise en file.
- Suppression de l’ancienne limite de 200 Mo par archive et de 400 Mo de contenu extrait ; plafond de sécurité porté à 8 Go cumulés, jusqu’à 4 Go par vidéo, 10 000 entrées.
- Les PDF et images conservent leurs limites d’analyse Gemini (20 Mo et 15 Mo) afin d’éviter les envois trop lourds à l’API.
- Affichage d’une progression avec le nombre de fichiers et le volume déjà traité. Chaque élément rejoint la file persistante séparément.
- Compatibilité ZIP standard (ZIP32, jusqu’à environ 4 Go). Les archives ZIP64 de plus de 4 Go et les archives multi-volumes ne sont pas encore prises en charge.
- La capacité réelle reste dépendante de l’espace disponible dans le stockage du navigateur et de l’appareil ; l’import ne peut pas garantir qu’un téléphone accepte plusieurs gigaoctets.
- Cache PWA renouvelé en V628.


## Version 6.27 – import massif par archives ZIP

- Import d’un ou plusieurs fichiers ZIP depuis l’espace « Import intelligent par IA ».
- Extraction locale dans le navigateur, sans serveur ni bibliothèque distante ; prise en charge des entrées ZIP non compressées (STORE) et DEFLATE.
- Détection des PDF, images et vidéos pris en charge ; les autres fichiers sont ignorés et comptabilisés dans le bilan.
- Conservation du chemin de dossier dans le nom de provenance transmis à l’analyse afin d’aider Gemini à catégoriser les exercices selon l’organisation de l’archive.
- Les fiches et vidéos extraites sont ajoutées à la file persistante existante : vidéos stockées localement sans analyse IA, PDF et images analysés par Gemini.
- Limites de sécurité : archive compressée de 200 Mo maximum, contenu extrait cumulé de 400 Mo maximum, 500 entrées maximum, limites par type de fichier, rejet des archives chiffrées et des méthodes inconnues ; aucun fichier n’est extrait vers le système de fichiers.
- L’association vidéo reste une proposition à vérifier dans la fiche avant validation : aucune association automatique incertaine par simple nom de fichier.
- Cache PWA renouvelé en V627.


## Version 6.0 – stabilisation globale de l’import massif

- V5.6 : la clé anti-doublon utilise le type MIME normalisé ; un même fichier Android ne crée plus une seconde entrée simplement parce que son sélecteur fournit un type vide.
- V5.7 : chaque fichier d’une sélection massive est mis en file indépendamment. Un fichier invalide ou une erreur d’écriture n’empêche pas les autres d’être enregistrés et traités.
- V5.8 : contrôle préventif de l’espace local lorsque le navigateur fournit son estimation ; les imports trop volumineux sont signalés avant la copie, sans bloquer les autres fichiers. Vérification également avant le stockage final d’une vidéo.
- V5.9 : le tableau de file affiche les tâches en cours / à récupérer et le cumul des tentatives, en plus des états en attente, terminés et en erreur.
- V6.0 : contrôles statiques renforcés sur les clés anti-doublon, les échecs partiels, la capacité de stockage et la continuité du traitement.
- Cache PWA renouvelé en V60.


## Version 5.5 – reprise après interruption renforcée

- La récupération des tâches restées en cours est désormais isolée fichier par fichier : une écriture qui échoue ne bloque plus les autres reprises.
- Les fichiers dont la remise en attente n’a pas été confirmée restent signalés comme à vérifier ; aucune source n’est supprimée.
- La relance des fichiers en erreur continue même si la remise en attente de l’un d’eux échoue.
- Le bilan indique le nombre de tâches reprises et celles qui nécessitent une nouvelle tentative.
- Cache PWA renouvelé en V55.

## Version 5.4 – file d’import résistante aux erreurs

- Une erreur de sauvegarde sur un fichier ne bloque plus le traitement des fichiers suivants.
- Les écritures de passage en traitement et de résultat sont isolées par fichier ; si une confirmation échoue, le fichier reste récupérable à la prochaine ouverture.
- L’actualisation du compteur ne peut plus interrompre toute la file.
- Le bilan distingue les fichiers en attente, en erreur et encore à récupérer après une écriture non confirmée.
- Cache PWA renouvelé en V54.

## Version 5.3 – intégrité des fichiers et stockage vidéo

- La mise en file vérifie désormais la présence et la taille du fichier source après écriture IndexedDB, pas seulement les métadonnées de la tâche.
- Le stockage vidéo vérifie la relecture du blob après écriture avant de publier sa fiche dans le catalogue local.
- En cas d’échec de vérification ou d’index local saturé, l’ancienne vidéo est restaurée (ou le nouvel objet supprimé) afin d’éviter les entrées orphelines et les remplacements partiels.
- Cache PWA renouvelé en V53.

## Version 5.2 – validation stricte et reprise des imports

- Reconnaissance des PDF et images à partir du type MIME ou de l’extension : évite le rejet de certains fichiers provenant du sélecteur Android.
- Contrôle de la réponse Gemini : une réponse vide, tronquée, mal formée ou sans exercice exploitable ne peut plus être marquée comme terminée.
- Récupération des réponses JSON entourées de texte ou de balises de code lorsque le contenu reste valide.
- Tentative de nommage à partir de la description, de l’objectif ou des groupes musculaires lorsqu’un titre manque.
- Reprise automatique limitée des erreurs réseau et des erreurs serveur temporaires ; les erreurs de clé ou de quota ne sont pas relancées en boucle.
- Délai maximal de 90 secondes par appel : le fichier reste récupérable si Gemini ne répond pas.
- Cache PWA renouvelé en V52.

## Version 5.1 – commandes disponibles après mise en pause

- Après une demande de pause, les commandes « Relancer les erreurs » et « Vider la file » deviennent accessibles sans interrompre brutalement le fichier en cours.
- La relance des erreurs peut être programmée pendant la fin du fichier en cours ; seuls les fichiers en erreur sont remis en attente.
- Le vidage peut être programmé après la fin du fichier en cours et supprime uniquement les fichiers sources de la file IndexedDB.
- Les exercices enregistrés, les vidéos de la bibliothèque et les fiches IA en attente de validation sont conservés.
- Si un vidage et une relance sont demandés simultanément, l’application empêche les deux opérations de se contredire.
- Cache PWA renouvelé en V51.

## Version 5.0 – vérification des écritures de la file d’import

- Chaque modification d’un élément de la file (ajout, passage en traitement, réussite, erreur, pause ou reprise) est relue depuis IndexedDB avant que l’application considère l’écriture confirmée.
- Si la relecture ne retrouve pas le bon statut ou la bonne version de l’élément, l’opération remonte une erreur explicite au lieu d’annoncer un enregistrement réussi.
- Les fichiers sources restent dans la file et peuvent être récupérés après fermeture ou rechargement ; les fiches IA en attente et les exercices déjà validés restent dans leurs stockages séparés.
- Cache PWA renouvelé en V50.

## Version 4.9 – reprise des imports sans doublons

- Chaque fiche issue d’un fichier conserve l’identifiant stable du travail d’import.
- Si l’application est interrompue après la sauvegarde des résultats mais avant le marquage du fichier comme terminé, la reprise remplace les résultats de ce même travail au lieu de les ajouter une seconde fois.
- En cas d’échec de sauvegarde pendant le traitement, la liste précédente des fiches en attente est restaurée intégralement.
- Le message d’échec de sauvegarde finale n’est plus écrasé par le message de fin d’import.
- Cache PWA renouvelé en V49.

## Socle V4.8 – sauvegarde IndexedDB des fiches IA en attente

- Les fiches IA en attente de validation sont désormais stockées dans IndexedDB, séparément de la file des fichiers sources.
- Migration automatique des fiches déjà présentes dans l’ancien stockage local : la copie historique n’est supprimée qu’après lecture de contrôle de la copie IndexedDB.
- En cas d’indisponibilité d’IndexedDB, l’application conserve un repli vers le stockage local historique.
- La validation des fiches attend la fin de la migration et conserve le mécanisme de retour arrière si la sauvegarde échoue.
- Le cache PWA est renouvelé pour garantir le chargement de la nouvelle version.

## Socle V4.7 – imports IA protégés contre la saturation du stockage local

- Les résultats d’un fichier ne sont considérés comme terminés qu’après leur sauvegarde effective.
- Si le stockage local est saturé, les résultats temporaires du fichier courant sont annulés et le document source reste dans la file avec le statut erreur pour une nouvelle tentative.
- Les exercices déjà enregistrés et les autres résultats en attente ne sont pas supprimés.

## Socle V4.6 – fiabilisation des imports IA et de la sauvegarde

- File d'import persistante dans IndexedDB, avec état par fichier, pause, reprise et relance des erreurs.
- Récupération des imports interrompus après fermeture ou rechargement de l'application.
- Import groupé de fiches PDF / images et de vidéos associées ; les vidéos restent stockées localement et ne sont jamais envoyées à Gemini.
- Association automatique des vidéos par nom de fichier, avec correction manuelle avant validation.
- Choix du modèle Gemini Flash ou Flash-Lite selon le besoin et le volume d'import.
- Validation explicite des fiches IA avant ajout à la bibliothèque, détection des doublons et conservation des résultats en cas d'échec d'enregistrement.
- Enregistrement et sauvegarde des exercices analysés avec messages d'erreur plus explicites.
- Bouton de vidage de la file d'import, sans supprimer les exercices déjà enregistrés ni les résultats IA en attente de validation.

## Socle V4.1 – import massif fiches + vidéos sans analyse vidéo

- Import en une seule sélection de fiches PDF / images et de vidéos associées.
- Gemini analyse uniquement les fiches PDF et images. Les fichiers vidéo ne sont jamais envoyés à Gemini : aucune extraction d’images, aucun traitement vidéo et aucun crédit IA consommé pour les vidéos.
- Les vidéos sont enregistrées localement dans IndexedDB, avec une limite de 150 Mo par fichier pour éviter les imports démesurés.
- Association automatique par nom de fichier (nom identique hors extension), puis choix manuel de la vidéo dans l’écran de validation.
- Lecture vidéo intégrée à la fiche de l’exercice, avec contrôles natifs du navigateur.
- Les fiches conservent les champs pédagogiques (nom, catégorie, objectif, muscles, matériel, niveau, respiration, description, vigilance, variantes). Les champs durée et répétitions sont supprimés de la bibliothèque : ils sont définis au moment de construire chaque séance.
- Les anciennes données restent lisibles ; les anciennes valeurs durée/répétitions ne sont plus affichées ni réutilisées comme réglages par défaut de séance.
- Les vidéos importées sont stockées sur l’appareil qui les a importées. Elles ne sont pas incluses dans les sauvegardes JSON et ne sont pas automatiquement transférées vers les appareils élèves : conserver les fichiers vidéo originaux. Pour un affichage sur plusieurs appareils, utiliser une URL vidéo accessible ou prévoir un transfert média séparé.


Application exclusivement web progressive (PWA), pensée pour smartphone Android et tablette. Aucun APK Android n’est généré.

## Orientation du projet

- **Pas de planning ni de programmation EPS** : ces fonctions sont assurées par l’application Carnet EPS.
- Prépa Physique Studio se concentre sur la banque d’exercices, la création d’activités, la pratique côté élève, la publication/synchronisation et le suivi pédagogique.
- L’espace Wukong sera consacré à la préparation physique générale, sans répertoire de techniques martiales (géré par Bibliothèque Wukong).
- Les élèves peuvent accéder aux activités par classe ou directement par activité.
- Le registre publié sur GitHub est public : aucune donnée personnelle d’élève ne doit y être intégrée.

## Version 2.7 – intégration EPS de la souplesse

- L'enseignant peut activer séparément la mobilité dynamique et les étirements statiques pour l'échauffement et pour le corps de séance.
- Les exercices de souplesse restent facultatifs : ils ne sont proposés aux élèves que si l'option correspondante est activée et si leur phase est définie.
- Ajout du type d'activité « Souplesse & mobilité » pour identifier les séances dédiées.
- Les aperçus élèves locaux et les activités publiées affichent désormais une illustration ou un schéma simplifié, le nom, la famille de mouvement et les consignes.
- Le constructeur de séances autonomes permet de filtrer la sélection entre mobilité dynamique et étirements statiques.
- Les activités déjà enregistrées sans réglages de souplesse conservent leur comportement antérieur. Les nouvelles options sont incluses dans les données publiées.

## Version 2.6 – socle Souplesse & Étirements

- Ajout d'un espace dédié à la souplesse, séparant **mobilité dynamique** et **étirements statiques**.
- Bibliothèque commune filtrable selon les contextes EPS, Wukong et Personnel.
- Fiches enrichies : durée, travail gauche/droite, illustration facultative, consignes et contextes d'utilisation.
- Création de séances de souplesse avec chronométrage guidé, durées propres à chaque exercice, alternance automatique gauche/droite et temps de transition.
- Les exercices peuvent être créés manuellement ou extraits via l'import IA existant (PDF, photos et vidéos analysées à partir d'images représentatives), avec relecture et validation avant ajout.
- Les exercices de souplesse restent sélectionnables dans les activités EPS et peuvent être affectés à l'échauffement, au corps de séance ou au retour au calme.
- À défaut d'image, l'application affiche un schéma simplifié généré localement. Les médias d'origine ne sont pas automatiquement conservés.
- Les fiches validées restent accessibles hors connexion ; l'analyse IA nécessite Internet. Les données sont incluses dans la sauvegarde JSON.

## Version 2.0 – suivi local des productions élèves

- L'élève renseigne un code individuel pseudonyme fourni par l'enseignant ; aucun nom complet n'est demandé.
- Chaque restitution JSON contient l'activité, la classe, le code élève, la date et les exercices sélectionnés.
- L'espace enseignant accepte l'import de plusieurs fichiers JSON en une seule fois.
- Les productions importées sont regroupées dans un tableau consultable, filtrable par classe, élève ou activité.
- Le tableau peut être exporté en CSV pour archivage et analyse.
- Les doublons sont détectés et les productions peuvent être supprimées individuellement.
- Les productions sont stockées dans le navigateur enseignant ; elles ne sont pas envoyées sur un serveur.
- Le transfert est manuel (ENT, Pour l'école, AirDrop ou autre moyen de partage). Il n'y a pas de synchronisation automatique entre appareils. Les données locales doivent être sauvegardées par export CSV.

## Version 1.7 – création avancée des activités

- Organisation des exercices en trois phases : échauffement, corps de séance et retour au calme.
- Marquage des exercices obligatoires ; les autres restent au choix de l’élève.
- Paramètres de minimum/maximum d’exercices, quotas cardio, jambes, abdominaux et haut du corps.
- Affichage des activités d’une classe dans l’aperçu élève, avec vérification par activité.
- Export d’une production élève au format JSON, incluant la phase de chaque exercice.
- Le planning et les dates de cours ne sont pas gérés dans Prépa Physique Studio.

## Version 1.6 – publication EPS sans jeton dans le navigateur

- Chaque activité EPS peut être associée à une classe et à un code de classe.
- L'espace enseignant exporte les classes et les activités avec leurs fiches d'exercices dans `data/eps-published.json`.
- Les élèves saisissent leur code pour récupérer les activités de leur classe.
- La dernière publication est conservée localement pour consultation hors connexion après une première synchronisation.
- Aucun jeton GitHub n’est demandé ni stocké dans le navigateur.
- Le registre publié est public et les mises à jour restent manuelles.

## Version 1.5 – préparation de la publication centralisée EPS (étape initiale)

### Registre central GitHub (socle technique)
- Ajout de `data/eps-published.json`, registre public versionné destiné à recevoir les classes, activités et cours publiés par l'enseignant.
- Structure initiale : numéro de schéma, numéro de révision, date de publication, classes, activités et cours.
- Cette première étape prépare la synchronisation par lecture depuis les tablettes ; elle ne publie pas encore les données créées dans l'interface et ne doit pas être présentée comme une synchronisation active.
- La prochaine étape consiste à ajouter l'interface de gestion des classes, la publication sécurisée depuis l'espace enseignant et la récupération du registre par code de classe.

## Version 1.4 – partage des activités EPS par lien

### Mode pédagogique EPS (première étape)
- Espace de préparation d'activités pédagogiques, avec organisation par classe ou par activité.
- Sélection des exercices autorisés depuis la bibliothèque personnelle et possibilité d'imposer certains exercices.
- Paramètres de quotas cardio, jambes, abdominaux et haut du corps, nombre minimal/maximal d'exercices, matériel, format et minutage.
- Partage d'une activité et de ses exercices sous forme de lien autonome : les données de l'activité sont intégrées au lien, sans fichier à importer ni compte élève.
- Ouverture directe du parcours élève depuis le lien, avec affichage limité à l'activité distribuée.
- Vérification de la sélection, prise en compte des exercices imposés et export JSON de la production de l'élève.
- Le lien peut être distribué dans Apple Classroom ou Schoolwork. Ces outils servent à transmettre le lien ; ils ne synchronisent pas la bibliothèque et ne centralisent pas automatiquement les productions.
- Les configurations originales restent enregistrées localement sur l'appareil enseignant. Toute modification d'une activité nécessite de générer et redistribuer un nouveau lien.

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
- Import intelligent de PDF et photos via l'API Gemini ; les vidéos associées sont conservées localement sans analyse IA.
- Extraction de plusieurs exercices par support et préremplissage des champs.
- Les vidéos ne sont pas analysées par l'IA et ne consomment aucun crédit Gemini.
- Révision et modification des fiches, indicateur de confiance, provenance et détection de doublons avant validation.
- Clé API Gemini enregistrée dans le stockage local du navigateur, hors sauvegarde JSON.
- Import CSV, JSON et texte conservé comme fonction secondaire.
- Référencement de ressources web.
- Export JSON complet, restauration par remplacement ou fusion (exercices, séances, ressources, performances et plans), export CSV des exercices.
- PWA et cache hors connexion ; les données restent stockées dans le navigateur.
- Migration des anciennes données conservant les exercices, séances, ressources et performances.

## Choix technique : PWA uniquement

- Le projet ne contient plus de workflow de compilation Android APK ni de configuration Capacitor.
- Les modifications déclenchent uniquement les contrôles utiles à la PWA et sa publication GitHub Pages.
- Installation : ouvrir le site dans le navigateur, puis utiliser « Installer l’application » ou « Ajouter à l’écran d’accueil » selon l’appareil.

## Publication GitHub Pages
Dans Settings > Pages, choisir Deploy from a branch, branche `main`, dossier `/(root)`.

## Données et confidentialité
Hors analyse IA, aucun compte ni serveur applicatif n'est nécessaire : les données de l'application restent stockées localement dans le navigateur, sans synchronisation automatique. L'analyse IA est une option qui nécessite une clé API Gemini personnelle et une connexion Internet. Pour changer d'appareil ou de navigateur, exporter puis restaurer la sauvegarde JSON. Ne pas effacer les données du navigateur sans sauvegarde.

## Limites connues
L'analyse IA nécessite une clé API Google AI Studio, une connexion Internet et le respect des quotas et conditions tarifaires Google. Les fichiers sélectionnés sont envoyés directement à l'API Gemini depuis le navigateur. La clé est stockée dans le localStorage de l'appareil : elle n'est pas protégée contre une personne ayant accès au navigateur et ne doit pas être utilisée sur un appareil partagé. Restreins la clé à l'API Gemini et, si possible, aux sites autorisés correspondant à ton application. Ne partage jamais une capture d'écran contenant la clé. Les vidéos sont analysées à partir d'images échantillonnées ; l'audio n'est pas transcrit. Les médias d'origine ne sont pas conservés dans la bibliothèque. Vérifier systématiquement les fiches générées par IA avant utilisation. Les analyses de volume ne comptabilisent que les mesures complètes charge × répétitions × séries. Le chronomètre nécessite de garder la page ouverte ; le navigateur mobile peut ralentir les minuteries en arrière-plan. Les propositions de séances doivent être vérifiées et adaptées par l'utilisateur.

## Contrôles qualité
Le workflow GitHub Actions exécute les contrôles statiques : syntaxe JavaScript intégrée, cohérence des identifiants HTML, manifeste PWA et présence du service worker. Cela ne remplace pas un test manuel sur les navigateurs et appareils cibles.


## Connexion Gemini

1. Ouvrir [Google AI Studio](https://aistudio.google.com/apikey) et créer une clé API Gemini.
2. Dans l'application, ouvrir **⚙️ Clé API IA**, coller la clé et l'enregistrer.
3. Utiliser **Tester la connexion** avant le premier import.
4. La clé reste dans le stockage local de ce navigateur et n'est jamais incluse dans les sauvegardes JSON ni dans le dépôt GitHub.

L'application appelle directement l'API Gemini depuis le navigateur : aucun Worker, serveur ou hébergeur supplémentaire n'est requis. La clé est néanmoins visible par toute personne ayant accès au navigateur et les fichiers envoyés sont traités par Google selon les conditions de l'API Gemini.


## Version 2.8 – chronométrage guidé de la souplesse

- Le chronomètre affiche les consignes d'exécution de la fiche pendant l'exercice.
- Les consignes de respiration et les points de vigilance sont visibles pendant la pratique lorsqu'ils sont renseignés.
- Les séquences différencient la **mobilité dynamique** et le **maintien des étirements statiques**.
- Lorsqu'un exercice est prévu des deux côtés, le parcours affiche clairement le côté gauche puis le côté droit, avec le temps défini pour chaque côté.
- La phase de repos est présentée comme une transition entre les exercices.
- La reprise après une pause conserve le parcours guidé au lieu de revenir à un chronomètre générique.
- Le fonctionnement du chronomètre EPS classique est conservé.

Ces améliorations réutilisent les fiches déjà enregistrées : aucune ressaisie ni migration des exercices n'est nécessaire.


## Version 2.9 – fiches de souplesse enrichies

- Filtre de bibliothèque par niveau : débutant, intermédiaire ou avancé.
- Chaque carte affiche la famille, la durée, le niveau, la zone travaillée et les contextes d'utilisation.
- Une fiche détaillée repliable regroupe l'objectif, le matériel, la respiration, les erreurs et points de vigilance, les variantes/progressions et le lien vidéo/source lorsqu'ils sont renseignés.
- La recherche prend aussi en compte les erreurs et les variantes.
- Dans l'espace élève EPS, les consignes, la respiration, les points de vigilance et les variantes disponibles sont visibles dans les détails de l'exercice.
- Les données existantes restent compatibles : les champs facultatifs non renseignés ne sont pas inventés.


## Version 3.0 – bibliothèque de souplesse par zone corporelle

- Ajout d'un champ **zone corporelle principale** dans les fiches d'exercices de souplesse et de mobilité (hanches, épaules, chevilles, dos, ischio-jambiers, adducteurs, quadriceps, mollets, tronc ou corps entier).
- Filtre dédié par zone dans la bibliothèque, avec la possibilité d'afficher les fiches dont la zone n'est pas encore renseignée.
- La recherche textuelle prend également en compte la zone corporelle.
- Les anciennes fiches restent compatibles : aucune zone n'est attribuée automatiquement lorsqu'elle n'est pas connue. La zone peut être renseignée en modifiant la fiche.
- Le champ de zone est conservé dans les données locales de chaque exercice et n'impose aucune migration destructive.


## Version 3.1 – objectifs de souplesse et de mobilité

- Ajout d'un objectif spécifique facultatif dans les fiches de souplesse : mobilité générale, grand écart facial ou latéral, coups de pied hauts, positions basses, mobilité des épaules ou du dos, récupération et autre objectif.
- Nouveau filtre par objectif dans la bibliothèque, en complément des filtres par zone, niveau, contexte et type de travail.
- Les cartes affichent l'objectif renseigné pour identifier rapidement les exercices pertinents.
- Les anciens exercices restent compatibles : l'objectif n'est jamais attribué automatiquement et peut être renseigné lors de la modification d'une fiche.


## Versions 3.2 à 4.0 – parcours, suivi, EPS et accès séparés

### V3.2 – parcours de progression personnalisés
- Création de parcours par objectif et par contexte (Personnel, Wukong, EPS).
- Organisation manuelle des exercices en quatre étapes : préparation, fondamentaux, intermédiaire et avancé.
- Lancement chronométré d'une étape depuis le parcours.
- Les exercices proviennent de la bibliothèque existante ; aucune progression technique n'est inventée automatiquement.

### V3.3 – suivi de la souplesse
- Enregistrement local des séances de souplesse terminées depuis le chronomètre guidé.
- Historique avec date, contexte, objectif, exercices et durée écoulée.
- Indicateurs de séances, temps suivi et objectifs travaillés.
- Les données sont incluses dans les sauvegardes JSON.

### V3.4 – chronométrage guidé consolidé
- Conservation de l'alternance gauche/droite pour les exercices bilatéraux.
- Temps d'exercice et transitions paramétrables, affichage des consignes, de la respiration et des points de vigilance.
- Le suivi est enregistré à la fin du parcours guidé.
- Le navigateur peut ralentir un minuteur en arrière-plan : garder l'écran actif pendant la séance.

### V3.5 – validation EPS renforcée
- Le démarrage du chronomètre élève est conditionné à la validation des contraintes de sélection (minimum/maximum et quotas).
- Les élèves doivent corriger leur sélection avant de commencer si les règles ne sont pas respectées.
- Les codes élèves restent pseudonymes ; ne pas inscrire de données personnelles dans les publications publiques.

### V4.0 – séparation des accès
- Ajout d'une page d'entrée distincte pour les élèves : `eleve.html`, qui ouvre directement l'espace élève.
- Ajout d'un code enseignant local (haché avant stockage) pour limiter le retour depuis le mode élève vers l'interface enseignant sur le même appareil.
- Ce verrou est une protection d'interface locale, pas une authentification forte.
- Le projet reste une PWA statique, sans Firebase ni Supabase ; publications EPS transférées par fichier JSON et productions élèves par fichiers.
- Migration compatible : les anciennes sauvegardes conservent leurs données. Les parcours et séances de souplesse sont sauvegardés.


## Version 6.1 – extraction de plusieurs exercices depuis plusieurs documents

- Sélection simultanée de plusieurs PDF et photos depuis le même import.
- Chaque document est analysé individuellement afin d'éviter de mélanger les sources et de faciliter la reprise en cas d'erreur.
- L'analyse demande explicitement de parcourir toutes les pages et de créer une fiche distincte pour chaque exercice visible, y compris lorsque plusieurs exercices figurent sur une seule photo ou une seule page.
- Les exercices issus de tous les documents sont regroupés dans l'écran de vérification, avec une répartition par document source.
- Chaque exercice conserve sa propre case à cocher et ses champs modifiables : l'utilisateur peut enregistrer certains exercices sans ajouter les autres.
- Les vidéos restent stockées localement et ne sont pas envoyées à Gemini.


## V6.1 – validation rapide et aperçu des documents

- Les résultats d'analyse sont présentés sous forme de lignes compactes : nom, catégorie, source et court aperçu.
- Chaque exercice dispose d'une case indépendante ; commandes Tout cocher / Tout décocher et validation groupée.
- Les détails complets (objectif, muscles, matériel, consignes, description, erreurs, variantes et vidéo associée) sont repliés et ne s'ouvrent qu'à la demande.
- Le bouton « Voir le document » ouvre le PDF ou la photo d'origine conservé localement dans IndexedDB, même après la fin de l'analyse.
- Jusqu'à deux documents sont analysés simultanément pour réduire l'attente sur les imports multiples ; les vidéos restent stockées localement sans analyse IA.
- Le stockage local ajoute un espace source dédié ; le cache PWA est renouvelé et la migration IndexedDB crée ce magasin sans supprimer les données existantes.
