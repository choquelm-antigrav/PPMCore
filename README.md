# PPM Core — lots 0, 1, 2 et 4 (version 0.21.0)

Socle de l'outil de gestion de projets et programmes, et planning graphique. Le Core est une bibliothèque Apps Script qui travaille sur deux classeurs Google Sheets. Il fournit une API JSON, le journal des changements, les droits par périmètre, les calendriers FR/DE/UK/IN, le moteur de règles, le calcul des marges, le Gantt, la page Structure (organigramme OBS et découpage WBS, avec choix des attributs affichés) et, depuis le lot 2, les baselines et leurs écarts, le fil des changements du chef de projet, un agenda et un dossier Drive par projet, un mail récapitulatif par personne et, depuis le lot 4, le copilote : synthèse chiffrée, simulation « et si… », signaux faibles, suggestions à décider et, si la DSI l'autorise, Gemini. L'interface de saisie est une application AppSheet (guide dans `appsheet/`).

Référence fonctionnelle : la spécification (sections 3 à 14).

## Contenu

| Dossier | Rôle |
| --- | --- |
| `src/` | Les sources, modulaires : un fichier par sujet. C'est ici qu'on modifie le code. |
| `dist/` | La version à installer, fabriquée depuis `src/` par `node tools/build.js` : **12 fichiers** (`PPM_Core.gs`, dix pages, le manifeste). Ne jamais la modifier à la main. |
| `tools/` | `build.js`, qui fabrique `dist/` |
| `PREMIERS_PAS.md` | Installation et premiers essais, pas à pas |
| `MISE_A_JOUR.md` | Mettre à jour sans perdre de données : sauvegarde, ce que fait `A1`, pièges, retour en arrière, et qui fait quoi (propriétaire du script, administrateur, utilisateurs) |
| `tests/` | Tests hors ligne (Node 18+) : `node tests/run.js` |
| `appsheet/` | Configuration de l'application AppSheet ; `COLONNES.md` est généré depuis le schéma |
| `client/` | `PpmClient.gs`, bibliothèque cliente pour les futurs addons |
| `GEMINI.md` | Contexte à donner à Gemini pour faire évoluer le Core |

| Fichier | Contenu |
| --- | --- |
| `00_Config.gs` | Version, seuils, rôles et leur rang, matrice des droits, propriétés |
| `01_Schema.gs` | Les 28 tables, contrôles, champs calculés |
| `02_Util.gs` | Erreurs, horloge, identifiants, empreintes, mails |
| `03_Calendar.gs` | Fériés calculés et jours ouvrés |
| `04_Graph.gs` | Cycles et violations de dépendances |
| `05_Rbac.gs` | Droits par périmètre (programme ⊃ projet ⊃ WP ⊃ livrable) |
| `06_Rules.gs` | Contrôles déterministes → Insights |
| `07_Schedule.gs` | Marges totales et chemin critique sur les dates saisies |
| `10_Repository.gs` | Accès Sheets, verrou, versions |
| `11_ChangeLog.gs` | Journal, instantanés, point d'entrée AppSheet `onRowChanged`, contrôles des saisies AppSheet |
| `000_Menu.gs` | Les sept points d'entrée à lancer à la main, placés **en tête** du fichier fabriqué et de la liste des fonctions de l'éditeur : `A1_INSTALLER_PPM`, `A2_SEED_DEMO`, `A3_VERIFIER_INSTALLATION`, `A4_DIAGNOSTIC_ACCES`, `A5_INSTALLER_DECLENCHEURS` |
| `20_Setup.gs` | `installerPpm_()` (installation en une fois), `setupPpm()`, `selfCheck()` (vérifie aussi la version de chaque page), `diagnosticAcces_()` |
| `30_Api.gs` | Web app `doPost` / `doGet` et actions de base |
| `31_Pages.gs` | 0.12.2 : rendu des pages web (tables déduites du registre, données préchargées, assemblage d'une page) |
| `32_Views.gs` | Gantt projet, vue programme, attribution et fin des rôles |
| `33_Structure.gs` | Fonction et organisation des personnes, arbre WBS, catalogue des attributs affichables, préférences par utilisateur (l'organigramme OBS n'existe plus depuis la 0.15.3) |
| `34_Baselines.gs` | Lot 2 : baselines (demande, gel, refus, réactivation), écarts, fil des changements à valider ; `54_Validation.gs` : niveau de l'auteur et règle de validation par le niveau du dessus |
| `35_Workspace.gs` | Lot 2 : agenda Google et dossier Drive par projet, annuaire, import de personnes depuis une feuille |
| `36_Digest.gs` | Lot 2 : mail récapitulatif (un par personne, quotidien ou hebdomadaire), réglages personnels |
| `37_Simulation.gs` | Lot 4 : simulation « et si… », synthèse chiffrée d'un projet, signaux faibles (sans IA) |
| `43_Budget.gs` | 0.9.0 : CPN (projet et sous-projet), parts d'équipe et forfaits externes, étalement, rattachement des livrables à un exercice, bilan par CPN (0.17.1 : plus de taux journalier) |
| `58_ScopeBaselines.gs` | 0.15.5 : baselines par périmètre (projet, workpackage, sous-workpackage), droits de figer, instantané restreint, refus d'une baseline par le niveau du dessus |
| `57_Rights.gs` | 0.15.4 : le tableau des droits par niveau de la page Administration, calculé depuis les règles |
| `56_Import.gs` | 0.16.0 : export et import d'un ou plusieurs projets par classeur Google Sheet (programmes, projets, personnes, découpage, dépendances, budget ; analyse, copie de sécurité, application par lots) |
| `55_Plan.gs` | 0.21.0 : le plan budgétaire (tableau livrable × équipe), ses versions (baselines), `budget.plan.get` |
| `45_Overview.gs` | 0.10.0 : page Overview : création et renommage de projet, indicateurs délais, qualité et coût |
| `46_Resources.gs` | 0.10.0 : page Ressources : personnes, équipes (avec leur pays), rôle de projet |
| `00_Pages.gs` | 0.12.1 : registre des pages, source unique lue par le serveur, la fabrication, les aperçus et les tests |
| `47_Demo.gs` | 0.11.0 : démo complète (`seedDemo_()`), découpée en 17 étapes qui reprennent là où elles se sont arrêtées ; 0.12.0 : réunions, actions et synthèse du fil d'actualités |
| `47_DemoData.gs`, `47_DemoClean.gs` | 0.12.2 : les données de la démo ; `A6_EFFACER_DEMO` (suppression de l'ancienne démo). Les étapes restent dans `47_Demo.gs` |
| `48_NewsText.gs`, `49_NewsCollect.gs` | 0.12.2 : lecture des textes et rattachement des réunions (calcul sans service Google) ; collecteur d'agenda et déclencheur. Le reste du module est dans `48_News.gs` |
| `48_News.gs` | 0.12.0 : fil d'actualités du projet (lecture des comptes rendus, rattachement des réunions, actions, synthèse du matin, journal du projet, collecteur d'agenda) |
| `44_Orders.gs` | 0.9.0 : commandes d'achat (PO) : saisie, statuts, répartition par livrable, constats et rappels de GR |
| `64_ExerciseTracking.gs` | 0.21.0 : suivi par équipe : dotation, plan, valeur acquise, réalisé, atterrissage ; externe face aux PO |
| `63_ExerciseRules.gs` | 0.21.0 : constats du moteur de règles sur l'exercice (clash, équipe sans dotation, équipe sans livrable, équipe hors règle), filtre de lecture |
| `65_Actuals.gs` | 0.21.0 : le réalisé comptable, saisi à la main par CPN, équipe et mois |
| `BACKLOG.md` | Ce qui reste à faire, dans l'ordre proposé, avec les raisons de l'ordre |
| `60_Exercise.gs` | 0.21.0 : l'exercice budgétaire : coût d'un ETP par pays et par an, exercices, dotation par équipe, écarts et clash, vue programme |
| `59_TeamImport.gs` | 0.17.0 : import et export de la structure des équipes par un classeur Google Sheet dédié (analyse, copie de sécurité, application par lots) |
| `42_Org.gs` | 0.8.0 : dépendances d'un élément (`deps.item`), rôles attribuables (`roles.options`), retrait d'une personne, équipes hiérarchiques (`teams.*`) |
| `41_Edit.gs` | 0.7.0 : création, modification, déplacement et suppression sûre du WBS (`wbs.create`, `wbs.update`, `wbs.delete`) |
| `39_Account.gs` | 0.6.0 : Mon compte (`account.get`) et Administration (`admin.*` : réglages validés, santé, journaux, jours fériés) |
| `38_CopilotKey.gs` | 0.13.0 : clé Gemini personnelle de chaque utilisateur (stockage privé, vérification chez Google, test, choix du modèle) |
| `38_Copilot.gs` | Lot 4 : copilote (modes off, manual, api), garde-fou des chiffres, journal AiLog, quota, questions, décisions sur les suggestions |
| `40_Jobs.gs` | Traitement nocturne par tranches (journal, règles, agenda et Drive, annuaire, sauvegardes), récapitulatif de 7 h |
| `Gantt.html` | Page du planning (Frappe Gantt 0.6.1, chargé depuis jsDelivr) |
| `Structure.html` | Page WBS (anciennement OBS/WBS, puis Structure) : mise en page, marquage, découpage dessiné en SVG sans bibliothèque externe, panneau des rôles. 0.12.2 : le code est coupé en morceaux inclus dans l'ordre, voir ci-dessous |
| `StructureState.html`, `StructureDraw.html`, `StructureLoad.html`, `StructureDetail.html`, `StructureEdit.html`, `StructureOrg.html`, `StructureImport.html` | 0.12.2 : morceaux de `Structure.html` (état et choix d'affichage ; mise en page, cartes et dessin ; chargement et sélecteurs ; panneau de détail ; création, édition et panneau des rôles du WBS ; dépendances ; import par classeur (0.15.4)). Ils partagent la fermeture de `createStructure` : un morceau n'est pas un module indépendant |
| `Suivi.html` | Page Suivi : écarts à la baseline, changements à valider, baselines, agenda et Drive, mes notifications |
| `Overview.html` | Page d'accueil : verdict, indicateurs délais, qualité, coût, portefeuille, création de projet |
| `Ressources.html` | Page Ressources : personnes, équipes (celles qui participent au projet, 0.17.0), rôle dans le projet, accès, pays des équipes, import de la structure des équipes |
| `Actualites.html` | Page Actualités : à gauche le **fil du projet** (réunions repliées, dépliées au clic : résumé, décisions, actions, pièces jointes) ; à droite, des **sections repliées sur une ligne de résumé** (synthèse du matin, actions, réunions à trier, ajout d'un compte rendu, repères et journal) qui s'ouvrent d'elles-mêmes quand il y a quelque chose à faire (0.16.2). Sur téléphone, une colonne, le fil d'abord |
| `Budget.html` | Page Budget : bilan par CPN, achats (PO), lignes de budget |
| `Compte.html` | Page Mon compte : fiche, rôles en lecture seule, notifications, affichage (thème, page d'accueil) |
| `Admin.html` | Page Administration (réservée aux administrateurs) : réglages, santé, jours fériés, journaux |
| `Copilote.html` | Page Copilote (0.13.0) : obtenir et enregistrer sa clé Gemini en trois gestes ; masquée tant que le copilote n'est pas activé par un administrateur. Les synthèses, questions et suggestions reviendront sur cette page |
| `Header.html` | Bannière commune (navigation, bouton jour/nuit), données préchargées et fenêtres d'information (inclus par `include('Header')`) |
| `Style.html` | Charte graphique commune, thèmes jour et nuit, composants CSS communs (inclus par `include('Style')`) |
| `CommonForms.html` | 0.12.3 : formulaire générique et fenêtre de confirmation (`ppm.forms`), inclus par les seules pages qui en ont (Budget, Overview, Ressources, Structure ; champ `shared` du registre) |
| `21_LiveTest.gs` | 0.12.3 : `A7_TESTER_DANS_APPS_SCRIPT`, test de contrôle en lecture seule avec les vrais services Google ; 0.13.2 : `A8_VERIFIER_ECRITURE`, test d'écriture dans une feuille temporaire |
| `Common.html` | 0.12.1 : outils JavaScript communs à toutes les pages (`ppm.el`, `ppm.call`, `ppm.toast`, `ppm.frDate`…), inclus par `include('Common')` |

## Déploiement (compte propriétaire : Max, environ 15 minutes)

Le pas à pas détaillé est dans `PREMIERS_PAS.md`. En résumé :

1. **Ranger dans un Drive partagé** : créer un Drive partagé « PPM » et y placer le projet Apps Script, les classeurs, les sauvegardes et un dossier « PPM Sources ». L'outil n'est alors pas lié à un compte personnel.
2. **Créer le projet** : sur script.google.com, *Nouveau projet* nommé **PPM Core**, puis cocher « Afficher le fichier manifeste » dans *Paramètres du projet*.
3. **Copier les 12 fichiers de `dist/`** : `PPM_Core.gs` (à la place de `Code.gs`), les pages `Gantt`, `Structure`, `Suivi`, `Copilote`, `Compte`, `Admin`, `Budget`, `Overview`, `Ressources`, `Actualites` (fichiers *HTML*, sans l'extension) et `appsscript.json` (il active le service avancé « Google Calendar API », qui sert à partager l'agenda d'un projet à ses membres). Ou bien les envoyer d'un coup avec `clasp` (voir `PREMIERS_PAS.md`).
4. **Installer** : dans la liste des fonctions de l'éditeur, **la première** est `A1_INSTALLER_PPM` : l'exécuter et accepter les autorisations. Il règle le domaine et l'administrateur d'après ton compte (propriétés `PPM_DOMAIN`, `PPM_ADMINS`, sans rien écraser s'ils existent), crée les classeurs **PPM Données** et **PPM Historique**, installe les déclencheurs (nuit à 2 h, récapitulatif à 7 h) et vérifie l'installation. Ajouter ensuite un second administrateur dans `PPM_ADMINS` (adresses séparées par des virgules) et déplacer les classeurs dans le Drive partagé.
5. **Données d'essai** (facultatif) : exécuter `A2_SEED_DEMO`, la deuxième de la liste. La démo est complète (voir « Démo complète » plus bas) ; elle représente plusieurs centaines d'écritures et s'arrête avant la limite de 6 minutes d'Apps Script : **relancer `A2_SEED_DEMO` jusqu'à « Démo complète »**, elle reprend à l'étape suivante. Une démo déjà complète n'est jamais recréée.
6. **Publier** : *Déployer → Nouveau déploiement → Application Web*, « Exécuter en tant que : moi », « Accès : tous les utilisateurs du domaine ». Noter l'URL `/exec`.
7. **Ouvrir les pages** : `<URL /exec>?view=gantt`, `?view=structure`, `?view=suivi`, `?view=copilote`, `?view=compte`, `?view=admin`, `?view=budget`, `?view=overview` (page d'accueil), `?view=ressources` (avec `&project=<id>` pour un projet précis ; `&tab=…` pour un onglet).
8. **AppSheet** : suivre `appsheet/APPSHEET_SETUP.md` (sections 1 à 9, puis 10 et 11 pour le lot 1, 12 pour le lot 2). `PPM_APPSHEET_URL` (propriété facultative) = l'URL de l'application, une fois créée.

**Pourquoi un fichier unique ?** Apps Script n'a pas de modules : tous les fichiers `.gs` partagent le même espace et sont chargés dans l'ordre où ils apparaissent dans l'éditeur. Réunir les sources dans `PPM_Core.gs` ne change rien au fonctionnement (la suite de tests tourne à l'identique sur les deux : `PPM_BUNDLE=dist/PPM_Core.gs node tests/run.js`), supprime le risque d'un mauvais ordre de fichiers (qui empêche tout le script de se charger) et ramène l'installation à 6 copier-coller. La modularité reste entière dans `src/`, où l'on travaille.

Facultatif (lot 2) :

- `PPM_PROJECTS_FOLDER_ID` (propriété du script) = l'identifiant d'un dossier du Drive partagé « PPM » où ranger les dossiers des projets. Sans elle, un dossier « PPM Projets » est créé dans ton Drive.
- `PPM_REMINDER_ON` (`oui` par défaut, `non` pour tout désactiver) et `PPM_REMINDER_DAYS` (10 par défaut) (0.9.1) : rappels avant livraison ; se règlent plutôt dans Administration → Réglages.
- `PPM_LOGO_URL` (0.5.1) = adresse `https://…` du logo de l'entreprise (champ « Logo de l'entreprise » de la page Administration, qui dit le format attendu et montre un **aperçu** sur la barre bleue). **Format attendu** : l'adresse https:// (500 caractères au plus, sans espace) d'une image en ligne, en **SVG de préférence**, sinon PNG, WebP ou JPEG ; elle s'affiche à **22 px de haut**, largeur automatique, sur la **barre bleue foncée** : prendre la **version claire ou blanche, sur fond transparent**, plutôt large que haute (300 × 70 px au minimum pour rester net sur écran haute résolution) ; l'image doit être accessible sans connexion depuis le navigateur des utilisateurs (un lien Drive privé ne marche pas). Sans elle, la bannière affiche seulement « PPM ». Le logo n'est pas fourni avec l'outil.
- `PPM_AI_MODE` (lot 4) = `off` (par défaut : aucune IA), `manual` (le copilote prépare des textes à coller dans Gemini) ou `api` (appel direct). Pour `api`, avec l'accord de la DSI seulement (H12) : chaque personne enregistre **sa propre clé** dans la page Copilote (jamais dans le code ; **il n'y a plus de clé commune** depuis la 0.15.0), `PPM_GEMINI_MODEL` (facultatif : le nom du modèle validé), `PPM_AI_DAILY_QUOTA` (30 demandes par personne et par jour par défaut), et ajouter `"https://www.googleapis.com/auth/script.external_request"` dans `oauthScopes` du manifeste. Le premier branchement réel est à vérifier sur une question simple : il n'a pu être testé qu'avec un faux modèle.
- **Annuaire** : pour qu'une adresse suffise à créer une personne (nom, fonction, service repris de l'annuaire), ajouter le service avancé « Admin SDK API » dans l'éditeur et la ligne `"https://www.googleapis.com/auth/admin.directory.user.readonly"` dans `oauthScopes`. À ne faire qu'avec l'accord de la DSI : si le domaine bloque cette autorisation, tout le script reste bloqué. Sinon, importer une liste depuis une feuille : `importPeopleFromSheet("https://docs.google.com/spreadsheets/d/…")` (colonnes reconnues : Nom, E-mail, Fonction, Organisation, Pays, Type, Fournisseur, Équipe).

Ne jamais partager les classeurs avec les utilisateurs : ils passent par AppSheet, le Gantt ou l'API.

Comme la web app s'exécute sous ton compte, les notifications partent de ton adresse et consomment tes quotas (1 500 destinataires par jour). Le récapitulatif s'arrête avant d'épuiser le quota et prévient les administrateurs s'il a dû en reporter. Les agendas de projet sont aussi créés sous ton compte.

## Mettre à jour le code (avec Git)

Le dépôt Git est la référence du code ; Apps Script n'en est que le lieu d'exécution.

1. Travailler sur une branche : `git switch -c ma-modification`.
2. Modifier `src/`, tester hors ligne : `node tests/run.js` doit rester entièrement vert.
3. Changer `PPM_VERSION` (`00_Config.gs`) et la balise `ppm-version` des neuf pages, puis fabriquer : `node tools/build.js` (il refuse une page dont la version ne correspond pas). `dist/` est versionné : il doit toujours correspondre aux sources.
4. Valider et pousser : `git add -A && git commit -m "…" && git push`, puis fusionner la branche.
5. Mettre en production : remplacer le contenu des 12 fichiers du dossier `dist/` dans le projet Apps Script (ou `clasp push -f` depuis `dist/`), puis exécuter `A1_INSTALLER_PPM`.
6. *Déployer → Gérer les déploiements → Modifier (crayon) → Version : nouvelle version*. L'URL `/exec` ne change pas, AppSheet continue de fonctionner.
7. Poser une étiquette sur la version publiée : `git tag v0.5.1 && git push --tags`. Elle remplace l'archive déposée dans « PPM Sources » (on peut en garder une copie).
8. Retour arrière : même écran Apps Script, choisir la version précédente ; côté code, `git revert`.

**Ce qui ne doit jamais entrer dans le dépôt** : clé Gemini, identifiants de classeurs, adresses de personnes, données réelles. Tout cela vit dans les propriétés du script (`PPM_DATA_ID`, `PPM_HISTORY_ID`, les clés personnelles `PPM_UK_…`…), jamais dans le code. Le fichier `.gitignore` écarte aussi `node_modules/` et `.clasp.json`.

## Vérifier l'API

Depuis un autre projet Apps Script du domaine, avec `client/PpmClient.gs` et la propriété `PPM_CORE_URL` :

```js
function essai() {
  Logger.log(ppmCall('ping', {}));
  Logger.log(ppmCall('me.roles', {}));
}
```

Actions disponibles :

| Domaine | Actions |
| --- | --- |
| Général | `ping`, `me.roles` |
| Structure | `programs.list/create`, `projects.list/get/create/update`, `workpackages.list/create/update/delete`, `planitems.list/get/create/update/delete`, `dependencies.list/create/delete` |
| Planning (lot 1) | `planning.catalog`, `gantt.project`, `gantt.program` |
| Rôles (0.15.3) | `roles.of` (rôles d'un objet), `roles.options`, `roles.assign`, `roles.end` |
| Structure (lot 1) | `wbs.tree`, `views.config`, `prefs.set` |
| Personnes (lot 1) | `resources.list`, `resources.create`, `resources.update` |
| Avancement et alertes | `progress.declare`, `milestone.pass`, `changes.since`, `insights.list` |
| Baselines (lot 2) | `baselines.list`, `baselines.request`, `baselines.create`, `baselines.activate`, `baselines.refuse`, `baselines.diff` (tous avec un périmètre facultatif : `scopeType: 'workpackage'` + `scopeId`), `changes.reject` (0.15.5) |
| Fil des changements (lot 2) | `changes.feed`, `changes.ack` |
| Workspace (lot 2) | `workspace.status`, `workspace.enable`, `workspace.sync` |
| Notifications (lot 2) | `settings.get`, `settings.set`, `digest.preview` |
| Budget et achats (0.9.0) | `cpn.set`, `budget.access`, `budget.plan.get`, `budget.plan.versions`, `budget.cell.set`, `budget.balance`, `budget.line.save`, `budget.line.delete`, `budget.deliverable.exercise`, `actuals.get`, `actuals.set`, `po.options`, `po.list`, `po.save`, `po.status`, `po.delete` |
| Organisation (0.8.0) | `deps.item`, `dependencies.update`, `roles.options`, `people.remove`, `teams.create`, `teams.update`, `teams.delete` (avec `dependencies.create/delete`, `roles.assign/end`, `resources.*`) |
| Édition du WBS (0.7.0) | `wbs.create`, `wbs.update`, `wbs.delete` (les actions `workpackages.*` et `planitems.*` restent disponibles pour l'API) |
| Compte et administration (0.6.0) | `account.get`, `ui.set` ; réservées aux administrateurs : `admin.get`, `admin.set`, `admin.health`, `admin.logs`, `admin.holidays`, `admin.holidays.seed`, `admin.holidays.set` |
| Copilote (lot 4, refusées tant que le copilote est en suspens) | `copilot.status`, `copilot.brief`, `simulations.run`, `copilot.ask`, `copilot.feedback`, `copilot.suggestions`, `insights.decide` |

## Tests

```bash
node tests/run.js                    # 177 tests : calendriers, graphe, droits, journal, règles, API, marges, vues, personnes, OBS, WBS,
                                     # préférences, baselines, écarts, fil des changements, agenda, Drive, annuaire, récapitulatif,
                                     # simulation, synthèse, copilote (faux modèle), signaux faibles, fabrication, installation
node tools/build.js                  # fabrique dist/ (12 fichiers)
PPM_BUNDLE=dist/PPM_Core.gs node tests/run.js   # la même suite, sur le fichier unique
node tests/gen_appsheet_columns.js   # régénère appsheet/COLONNES.md après une évolution du schéma

# Essai des pages dans un navigateur simulé (demande des paquets npm) :
npm i --no-save jsdom@24 frappe-gantt@0.6.1
node tests/ui_smoke.js        # page Gantt
node tests/ui_structure.js    # page WBS : découpage, panneau des rôles à chaque niveau, lecture seule du Reader
node tests/ui_suivi.js        # page Suivi et baseline du Gantt
node tests/ui_copilote.js     # page Copilote : clé Gemini (coller, enregistrer, tester, supprimer, refus de Google)
node tests/test_copilot_key.js  # (inclus dans run.js) clé personnelle : empreinte, isolation, jamais renvoyée ni journalisée
node tests/ui_compte.js       # pages Mon compte et Administration
node tests/ui_edit.js         # création et édition du WBS dans la page Structure
node tests/ui_budget.js       # page Budget : bilan, PO, lignes de budget
node tests/ui_overview.js     # page Overview : indicateurs, création et renommage de projet
node tests/ui_ressources.js   # page Ressources : personnes, équipes, rôles, accès
node tests/test_pages.js        # (inclus dans run.js) cohérence du registre des pages, de la barre du haut et des fichiers
node tests/test_livetest.js     # (inclus dans run.js) le test A7 lui-même : lecture seule, détection de vrais défauts
node tests/test_sheets_layer.js # (inclus dans run.js) la vraie couche d'écriture sur un faux Sheets fidèle aux conversions de saisie ; A8
node tests/ui_news.js         # page Actualités, carte de l'Overview, « Mes actions » de Mon compte
node tests/ui_nav.js          # barre du haut : pas de menu d'onglets, projet courant d'une page à l'autre, lien du copilote

# Aperçu visuel des pages avec un jeu de données fourni, Agenda et Drive simulés (hors production) :
node tests/preview_demo.js 8124     # aperçu de la démo complète, puis http://localhost:8124/?view=overview
node tests/preview_server.js 8123   # puis http://localhost:8123/?view=suivi&project=p1 (ou view=gantt, view=structure)
```

Les tests chargent les fichiers `.gs` tels quels, avec des tables en mémoire à la place de Sheets et de faux services Agenda, Drive et annuaire. Tout changement du Core doit les garder verts.

## Démo complète et points d'entrée de l'éditeur (0.11.0)

- **Remplacer l'ancienne démo** (`A6_EFFACER_DEMO`, `47_Demo.gs`) : l'ancienne démo (jusqu'en 0.10.0) était le programme `DEMO`, projet `PILOTE`, avec deux personnes fictives ; elle n'empêche pas la nouvelle de se créer, mais elle reste à côté (et une homonyme « Camille Durand » en double). A6 la supprime avec tout ce qui s'y est rattaché en l'essayant : découpage, planning, dépendances, budget et étalements, commandes d'achat, baselines, risques, rôles, et les deux personnes fictives si plus rien d'autre ne les cite. **Deux lancements** : le premier annonce ce qui serait supprimé et ne touche à rien (propriété `PPM_DEMO_CLEAN`), le second, dans les 10 minutes, supprime. Suppression douce, réversible dans les feuilles (colonne `deleted`) ; seul un administrateur la lance ; les personnes avec adresse, les autres programmes et les projets réels ne sont jamais touchés. Les éventuels agenda et dossier Drive créés pour le projet PILOTE ne sont pas supprimés. `A2_SEED_DEMO` signale à la fin si l'ancienne démo est toujours là.
- **A7_TESTER_DANS_APPS_SCRIPT** (`21_LiveTest.gs`, 0.12.3) : les tests de développement tournent hors de Google, avec de faux services. A7 se lance **dans** Apps Script et contrôle ce qu'ils ne voient pas : moteur JavaScript, services présents, fuseau horaire et changements d'heure, installation réelle, autorisation, déclencheurs, lecture réelle de l'agenda, quota de mails, et les appels de chaque page avec le compte qui l'exécute, chronométrés. **Lecture seule** : il n'écrit aucune ligne, ne crée aucun document, n'envoie aucun mail (vérifié par un test). Chaque contrôle rend OK, ATTENTION ou ÉCHEC ; le rapport est dans le journal d'exécution. Un refus de droits est normal pour un simple membre ; un service absent hors Apps Script est une attention.
- **Points d'entrée en tête de liste** : la liste des fonctions de l'éditeur Apps Script en compte plus de cent (presque toutes internes). Les six à connaître commencent par `A` et un numéro, donc passent devant quel que soit le tri, et sont aussi définies en premier dans le fichier : `A1_INSTALLER_PPM`, `A2_SEED_DEMO`, `A3_VERIFIER_INSTALLATION`, `A4_DIAGNOSTIC_ACCES`, `A5_INSTALLER_DECLENCHEURS`, `A6_EFFACER_DEMO`. Les anciens noms `installerPpm`, `seedDemo` et `diagnosticAcces` n'existent plus comme fonctions publiques (leurs implémentations finissent par `_` : elles sont privées, donc absentes de la liste). Un test vérifie cet ordre sur le fichier fabriqué.
- **Démo complète** (`A2_SEED_DEMO`) : un programme **NAC** et un seul projet, depuis la 0.14.2 (il y en avait quatre avant ; la démo est ainsi plus courte). **NAC-1 « Nacelle moteur A »** est complexe : 4 workpackages et 12 sous-workpackages, 39 livrables et 9 jalons, 43 dépendances de tous types (dont des décalages négatifs), 3 CPN, du retard (livrables en retard, dépendances non respectées, jalons menacés, glissement critique sur le chemin critique, fin du plan après la fin visée), trois baselines du projet (B0 archivée, B1 active, une demande en attente) avec des évolutions entre elles (retards, ajouts, retrait, changement de responsable), plus deux baselines de workpackage depuis la 0.15.5 (WP 2 Essais : une référence locale ; WP 1 Conception : une B0 figée à un niveau de Workpackage leader, donc à valider par le chef de projet), un historique d'avancement avec commentaires, 9 risques et opportunités, 39 lignes de budget (internes en jours, externes en jours ou au forfait), 10 commandes d'achat (GR en retard, PO à lancer en retard, dépassement du budget externe d'un CPN, PO sans livrable, PO hors outil). **NAC-2 « Systèmes embarqués »** est sain (avec son budget et une commande d'achat ; une PO d'un autre projet, hors de l'outil, complète le jeu), **NAC-3 « Industrialisation moteur »** est en préparation (un élément sans responsable ni date), **NAC-4 « Essais en vol »** est clos.
- **Autour** : 11 équipes sur trois niveaux, 38 personnes plus le compte qui lance la démo (30 internes, 8 externes de 4 fournisseurs, 4 pays) (le nom d'une équipe est son code : 3 caractères = porte le budget, 4 = détail rattaché), plus de 80 rôles à tous les niveaux (programme, projet, workpackage), et **trois personnes sans aucun rôle** pour montrer la zone « Ressources à positionner ». Les dates se calculent à partir d'aujourd'hui.
- **Sûreté** : aucune personne fictive n'a d'adresse e-mail. Rien n'est envoyé, aucune invitation ne part, personne ne peut s'y connecter. Seul le compte qui lance la démo y figure, avec son adresse.
- **Reprise** : chaque étape est enregistrée dans la propriété `PPM_DEMO_STEP`. Si une étape échoue, le message dit laquelle, les précédentes sont conservées, et il suffit de relancer. **Limite** : il n'y a pas de fonction pour effacer la démo ; pour repartir de zéro, installer sur de nouveaux classeurs (les noms de la démo, retrouvés par leur plus récent homonyme, ne se mélangent pas à de vraies fiches).
- **Aperçu** : `node tests/preview_demo.js 8124` sert toutes les pages sur la démo complète.
- **Overview, repère « Personnes »** : il compte maintenant les membres du projet (il comptait les adresses joignables, ce qui est trompeur pour des personnes sans adresse). **Indicateur de coût** : un dépassement du budget externe sur un seul CPN le met en alerte, même si le total du projet reste sous son budget (les analyses se font par CPN).

## Rôles par niveau (0.15.3)

**Huit niveaux de responsabilité.** Le numéro le plus bas est le niveau le plus haut ; un niveau a les droits de ceux du dessous (règle 2), et on peut en cumuler plusieurs, chacun là où il est posé (règle 3).

| Niv. | Rôle | Se pose sur | Peut agir sur |
|---|---|---|---|
| 0 | Program Leader | un programme | tout le programme |
| 1 | Domain Program Leader (DPL) | plusieurs projets | ces projets et tout en dessous ; crée et supprime des projets |
| 2 | Chef de projet (CP) | un projet | le projet et tout en dessous ; crée et supprime workpackages et sous-workpackages ; baselines, CPN, personnes, saisie de l'exercice budgétaire |
| 3 | Workpackage leader (WPL) | un workpackage | ce workpackage, ses sous-workpackages, leurs livrables et jalons ; budget de son périmètre |
| 4 | Sub-workpackage leader (SWPL) | un sous-workpackage | ce sous-workpackage et ce qu'il contient |
| 5 | Deliverable owner (DO) | un livrable ou un jalon | dates, avancement, modification, suppression de son livrable |
| 6 | Contributor | un livrable ou un jalon | l'avancement de ce livrable |
| 7 | Reader | — (par défaut) | rien : il lit |

**Qui pose quoi.** Chaque objet n'accepte que **ses** rôles : pas de chef de projet sur un livrable, pas de Deliverable owner sur un workpackage. Un rôle est posé par un niveau **strictement supérieur**, détenu sur l'objet ou au-dessus (un livrable reçoit son Deliverable owner d'un Sub-workpackage leader ou au-dessus ; ses Contributors du Deliverable owner ou au-dessus ; le Program Leader est désigné par l'administrateur). Plusieurs personnes peuvent détenir le même rôle sur un objet. **Reader** ne se pose pas : c'est le rôle de toute personne sans autre rôle.

**Création, modification, suppression** : le niveau de l'objet le modifie ; le niveau du dessus le crée et le supprime (un Workpackage leader supprime ses sous-workpackages, pas son propre workpackage ; le Deliverable owner supprime son livrable, mais n'en crée pas : il n'a pas de rôle sur le workpackage qui le contient). Les droits « en profondeur » (demander une baseline, créer un risque, bons de commande, vues consolidées du programme) comptent un rôle détenu n'importe où dans le projet ou le programme.

**Lecture : tout est ouvert à tous, sauf** l'**exercice budgétaire** et les **comptes rendus de réunion** (à partir du Workpackage leader, sur son projet) et le **budget** (à partir du Workpackage leader, **sur son workpackage seulement** ; le chef de projet et au-dessus voient tout). La synthèse du matin par mail ne part qu'à ceux qui peuvent lire les comptes rendus ; chacun garde la liste de ses propres actions. Lire l'exercice n'est pas le saisir : saisir l'attendu et l'accordé reste au chef de projet et au-dessus.

**Où ça se fait.** Les personnes se **créent dans la page Ressources**, et seulement là (équipes comprises) ; ses colonnes de rôles sont en lecture seule. Les rôles se **posent dans la page WBS**, section **Rôles** de chaque carte : les rôles de cet objet avec leurs titulaires, « × » pour retirer, et « Poser le rôle » pour les niveaux autorisés. L'organigramme **OBS est supprimé**.

**Le responsable principal est conservé.** `owner_resource_id` (workpackage, livrable, jalon) et `manager_resource_id` (projet) sont lus partout (synthèse du matin, Copilote, baselines, agenda, constats « sans responsable ») : ils deviennent le « principal » de l'objet, **la première personne qui détient son rôle** (vide s'il n'y en a plus). Poser ou retirer un rôle les met à jour ; écrire la colonne par l'ancien chemin (API, `planitems.update`) pose le rôle, avec les mêmes règles de niveau. Un DPL qui crée un projet en devient le DPL.

**Reprendre l'existant : `A9_MIGRER_ROLES`** (`A9_MIGRER_ROLES_SIMULATION` compte d'abord, sans rien écrire). À lancer **après une copie de sauvegarde des classeurs** :
- le DPL posé sur le programme est posé sur chacun de ses projets ;
- un responsable de workpackage (RWP) devient Workpackage leader, ou Sub-workpackage leader sur un sous-workpackage ;
- un membre (posé sur un projet, un workpackage ou un programme) devient Contributor de chaque livrable et jalon de ce périmètre ;
- chaque responsable d'élément ou de workpackage devient Deliverable owner ou leader, le chef de projet de la fiche projet devient Chef de projet, et une personne qui a une ligne de budget sur un livrable en devient Contributor.

**ATTENTION AU VOLUME : un « membre » posé sur un projet devient Contributor de CHAQUE livrable et jalon.** 27 membres × 50 livrables font 1 350 lignes (près de 600 Ko) dans la feuille Rôles, que toutes les pages relisent ; 100 membres × 500 livrables en feraient 50 000, ce qui dépasse ce que Google Sheets et le cache de l'outil tiennent bien. **Lancez toujours `A9_MIGRER_ROLES_SIMULATION` d'abord** : elle chiffre les lignes à écrire et **avertit au-delà de 500 Contributors** (la même alerte accompagne la migration). Si le chiffre est élevé, ne lancez pas la migration en l'état : les anciens codes continuent de fonctionner avec leurs droits, et une règle plus sobre (par exemple Contributor seulement des livrables dont la personne est responsable ou qu'elle budgète) reste à décider.

Additive et relançable, elle **termine** les anciennes lignes sans les supprimer. **Un lancement écrit au plus 300 lignes** (Apps Script coupe un script au bout de six minutes ; sur la démo, 27 membres × 50 livrables font 1 350 écritures) : si elle est partielle, elle le dit, et **il faut la relancer jusqu'à « Migration faite »**. Tant que ce n'est pas fini, les anciens codes gardent leurs droits comme avant, et `A7_TESTER_DANS_APPS_SCRIPT` signale qu'il reste des anciens rôles. On ne peut plus poser les anciens codes (ni par l'outil, ni dans AppSheet : l'ajout est annulé).

**Changements de comportement à connaître** : le Program Leader peut maintenant déclarer l'avancement ; un Workpackage leader ne supprime pas son propre workpackage ; la ligne de budget ne donne plus de droit (le Contributor la remplace) ; un chef de projet ne désigne pas son remplaçant ni un autre chef de projet (le DPL le fait).

**Pas encore fait** : les règles du moteur de constats pour un dépassement d'enveloppe, les dépendances dans l'import, le sélecteur de référence dans le Gantt et les badges « référence locale non validée » (voir plus bas, baselines par périmètre). La démo est aux huit niveaux depuis la 0.15.5 : ses rôles de workpackage sont semés avec les anciens codes puis migrés par trois étapes de `A2_SEED_DEMO` (donc `A9` n'a plus rien à faire sur elle), ses membres sont posés Contributors de trois livrables chacun, et `A6_EFFACER_DEMO` efface aussi les rôles du livrable que la démo supprime à dessein.

## Validation par le niveau du dessus (0.15.3)

**Règle.** Une création, une modification ou une suppression d'un objet du WBS part **tout de suite** (comme avant) et reste **à valider** dans la page **Suivi** (zone « Changements à valider ») jusqu'à ce qu'un niveau **strictement supérieur** à celui de son auteur, **sur cet objet**, la valide. **Une seule validation suffit** : l'événement disparaît alors pour tous les niveaux. On ne valide pas ses propres changements, ni ceux d'un niveau égal ou supérieur au sien.

**Ce qui se valide** : les données figées par les baselines (dates, noms, responsables, rattachement, dépendances, lignes de budget, créations et suppressions) **et l'avancement déclaré** d'un livrable.

**Le niveau de l'auteur** est écrit dans chaque événement du journal au moment du changement (colonne `actor_level` du journal des changements) : son meilleur rang sur l'objet ou au-dessus (0 Program Leader … 6 Contributor, 99 sans rôle). Le fil, la validation et les compteurs lisent tous cette même valeur : ils ne peuvent pas se contredire.
- **Rien à valider** pour un administrateur, un Program Leader et le système (installation, migration, traitements de nuit) : personne n'est au-dessus. Les changements de la démo sont faits « au niveau 5 » pour qu'il en reste à valider.
- Un événement **d'avant la 0.15.3** n'a pas de niveau : toute personne qui a un rôle sur l'objet peut le valider (on ne sait plus qui était au-dessus de qui). La colonne s'ajoute toute seule à l'installation (`A1_INSTALLER_PPM`, relançable).

**Ce que chacun voit dans Suivi.**
- **La liste de ce qu'il peut valider**, avec le niveau de l'auteur, et « Valider la sélection » ou « Tout valider (n) » (ce que la personne peut valider, pas plus). Une liste d'identifiants qui en contient un interdit est refusée en entier.
- **« Vos modifications en attente de validation »** : ses propres changements, avec le niveau qui doit les valider (le niveau présent juste au-dessus dans la chaîne de l'objet : un Contributor attend le Deliverable owner ; un Workpackage leader, le chef de projet ; un chef de projet, le DPL).
- La zone s'affiche pour **toute personne qui a un rôle dans le projet** ; un Reader (aucun rôle) ne la voit pas. Elle remonte à la baseline active, ou aux **soixante derniers jours** s'il n'y en a pas.

**Mail du matin** : chacun y compte ce qu'il peut valider (section « Changements à valider »), qu'il pilote le projet ou non.

## Plan budgétaire : un seul tableau (0.21.0)

**Principe.** Le budget d'un exercice est UN tableau : une ligne par livrable (sous leur workpackage et sous-workpackage, qui en font la somme), une colonne par équipe et une colonne **Externe** (forfaits). La première ligne est la **dotation** de chaque équipe, un seul montant annuel. Tout le reste en est calculé : écart et **clash** (plan > dotation), suivi par équipe, atterrissage, indicateur de coût de l'Overview, bilan par CPN, outil `get_budget`, constats, baselines. Aucune dimension de temps.

- **Qui saisit** : une cellule, le responsable du livrable, du sous-workpackage, du workpackage et le chef de projet (`budget.edit`, sur son périmètre) ; la dotation, le chef de projet et au-dessus (`exercise.edit`). Les montants se saisissent en **brouillon** (champ marqué) puis **Valider** ; une écriture refusée reste en brouillon avec son message. Rien n'est bloqué : les écarts s'affichent.
- **Équipes** : 3 caractères = porte la dotation ; 4 caractères = détail rattaché à une équipe de 3, qui s'additionne dans sa parente. Une colonne d'équipe s'ajoute depuis la liste sous le tableau.
- **Externe** : les forfaits se saisissent par le bouton **€** du livrable ; ils se comparent aux PO engagées au niveau du projet et du CPN, jamais par équipe.
- **Versions** : une baseline fige la matrice et les dotations ; plusieurs versions par exercice, onglets V0, V1… ; le suivi lit la **version de référence** (dernière baseline validée), jamais le brouillon. Colonnes « Depuis P1_0 » (livrables) et « Dotation à la P1_0 » (équipes).
- **Suivi par équipe** : dotation · plan · valeur acquise (parts × avancement) · réalisé à ce jour · **atterrissage** (réalisé + reste à faire) · reste sur la dotation.
- **Réalisé** : **saisi à la main** par le chef de projet et au-dessus, par CPN × équipe × mois (une saisie par combinaison, la même combinaison remplace, un avoir en négatif, historique conservé). Comparé uniquement à l'équipe et au CPN ; pas de lien avec un fichier extérieur dans cette version. Sans réalisé, l'atterrissage n'est pas calculé.
- **Retiré** (anciennes sections ci-dessous, conservées pour l'historique) : enveloppes, budget autorisé, échéancier par mois, projection et graphique mensuels, import et export de l'exercice par Google Sheet, import mensuel du réalisé, « attendu » et « accordé ».
- Actions : `budget.plan.get`, `budget.plan.versions`, `budget.cell.set`, `budget.line.save` / `budget.line.delete` (forfaits), `exercise.set` (dotation), `exercise.tracking`, `exercise.program`, `actuals.get`, `actuals.set`, `baselines.plan`.
- **Limites** : les totaux du tableau se recalculent à la validation (pas en direct) ; jamais essayé dans un vrai Apps Script ; le passage d'un exercice à l'autre reste manuel.

## [REMPLACÉ en 0.21.0] Budget par workpackage : l'enveloppe, de haut en bas (0.15.3)

**Principe.** Le chef de projet fixe l'**enveloppe autorisée** du projet et la **répartit entre les workpackages** ; un Workpackage leader répartit la sienne entre ses sous-workpackages. Les lignes de budget des livrables (bouton € de la **Décomposition du Budget**, fenêtre « Coût du livrable ») restent la mesure du **coût prévu** : la page les met en regard de l'enveloppe, workpackage par workpackage (le coût d'un workpackage comprend celui de ses sous-workpackages). Où : page **Budget**, zone **Décomposition du Budget** (voir plus bas, 0.19.2).

**Règles.**
- Les sous-workpackages d'un workpackage ne dépassent pas son enveloppe ; les workpackages de premier niveau ne dépassent pas celle du projet. Un sous-workpackage ne reçoit rien tant que son parent n'a pas d'enveloppe. Tout est vérifié sur l'état final, avant la moindre écriture (tout ou rien).
- **Dépasser l'enveloppe avec des lignes de budget n'est pas bloqué** : c'est signalé (« Dépassée de … € », cartes en rouge). Le coût d'un livrable est une information vraie qu'on ne refuse pas de saisir.
- **Vide ne veut pas dire zéro** : une enveloppe vide signifie « pas de plafond ».
- Le montant se saisit en euros, positif ou nul ; la virgule décimale est comprise ; un montant avec des espaces est refusé plutôt que deviné.

**Qui.** L'enveloppe du projet et celles des workpackages de premier niveau : le chef de projet et au-dessus (droit `budget.authorize`). Celle d'un sous-workpackage : son Workpackage leader et au-dessus. Un Workpackage leader ne fixe donc pas sa propre enveloppe : elle lui est donnée par le niveau du dessus. **Chacun ne voit que son budget** : un Workpackage leader, son workpackage et ses sous-workpackages ; ni le budget autorisé du projet, ni la réserve, ni les autres workpackages. Un Contributor ne voit pas la zone.

**Validation.** Chaque changement d'enveloppe est un **changement à valider** par le niveau du dessus (page Suivi, voir plus haut), avec les libellés « budget autorisé » et « enveloppe budgétaire ».

**Protection.** Les enveloppes ne s'écrivent que par `budget.envelope.set` : les mises à jour ordinaires d'un projet ou d'un workpackage (`projects.update`, `workpackages.*`, `wbs.*`) les ignorent. Actions : `budget.envelope.get` (lecture) et `budget.envelope.set` (`authorized`, `allocations: [{ wpId, amount }]`).

**Limites.** Pas de règle du moteur de constats pour un dépassement d'enveloppe (seulement l'affichage) ; pas de graphique de consommation dans le temps ; l'enveloppe n'est pas figée par les baselines (elle est suivie par la validation). Vérifié sur les faux services et dans un aperçu, pas dans votre Apps Script. La démo reçoit une enveloppe (un workpackage dépassé pour l'illustrer) à l'étape « Enveloppe budgétaire de NAC-1 ».

## [REMPLACÉ en 0.21.0] Réalisé comptable et assistant Gemini (0.20.1)

- **Import mensuel du réalisé** (page **Administration**, zone « Réalisé comptable : import mensuel », **administrateur seul**) : chaque mois, la finance fournit un **nouveau classeur Google Sheet**, onglet **« CUC Total Cost »** : **CPN en colonne J** (« WBS élément » : le CPN d'un projet ou d'un workpackage de l'outil), **équipe en L** (« cost center group » : son nom ou son centre de coût), **mois en T**, **année en U**, **montant en W** (« Actuals »). On obtient la **consommation réelle par projet, équipe et mois** : le réalisé **n'est pas suivi au livrable**. Les lignes du fichier sont additionnées par (CPN, équipe, mois) ; un **nouveau fichier remplace** le montant d'une ligne déjà importée (un fichier qui reprend les mois précédents ne double rien), ajoute les nouvelles, **ne supprime rien** ; le même fichier importé deux fois ne change rien. **Analyser** (rien n'est écrit) signale : CPN inconnus (lignes non importées), équipes inconnues (réalisé gardé au projet, sans équipe), lignes ignorées (mois, année ou montant illisible), en-têtes absents. L'import se reprend par lots. Actions : `actuals.import.analyze`, `actuals.import.run`, `actuals.imports` ; table `ActualLine` (feuille protégée).
- **Dans le suivi budgétaire** : cartes « **Réalisé à ce jour** » et « **Projection sur le réalisé** » (réalisé à ce jour + reste à faire de l'année) à côté de la projection à l'avancement ; **courbe verte du réalisé cumulé** sur le graphique (et dans l'infobulle) ; colonne « **Réalisé à ce jour** » dans « Par équipe » (une équipe à 4 caractères compte dans sa parente ; une équipe qui a consommé sans part de livrable apparaît aussi). Étanche : le réalisé d'un exercice est celui de son année. Réalisé non versionné (c'est un fait comptable).
- **Assistant Gemini (entreprise) et budget** : outil **`get_budget`** de l'assistant du projet : exercice en exécution, budget autorisé, prévu, valeur acquise, projections, **réalisé par équipe et par mois**, par workpackage, version de référence du suivi. **Agrégats seulement** (aucune ligne de coût, aucun nom de personne), **désactivé par défaut** : l'administrateur l'active par la propriété du script **`PPM_AI_BUDGET` = `on`** ; **mode API seulement** (jamais dans le texte à copier du mode manuel) ; réservé à ceux qui **voient le budget de tout le projet**. Les chiffres cités par le modèle restent vérifiés (garde-fou des chiffres) et les appels journalisés.

## [REMPLACÉ en 0.21.0] Versions de la décomposition du budget : V0, V1… et version de référence du suivi (0.20.0)

- **La version en cours** est la décomposition qu'on édite (brouillon, bouton « Valider »). **Chaque baseline du projet la fige** : elle devient une **version** (V0, V1…, nommée comme la baseline : `P1_0`, `P1_1`).
- **Onglets de version** en tête de la Décomposition du Budget (suivi budgétaire) : **« Suivi · P1_0 »** ✓ (la version lue par le suivi), **« Version en cours »** (modifiable) et un onglet par version figée (**⏳ à valider**, validée, archivée). Les versions figées sont en **lecture seule** et montrent ce qui a été figé (enveloppes par exercice, coûts, échéanciers), pas la saisie du jour.
- **Le suivi ne lit pas le brouillon** : il lit la **version de référence = la dernière baseline VALIDÉE** (ou qui n'avait pas à l'être : figée au niveau le plus haut). **Projection de fin d'année, graphique, bilan par CPN et « Par équipe » (parts d'équipe)** sont calculés sur cette version (`version: 'ref'`) ; l'avancement des livrables et les commandes d'achat restent ceux d'aujourd'hui. L'accordé et l'attendu par équipe ne sont pas versionnés.
- **« Figer une nouvelle version »** (bouton, chef de projet et au-dessus ; motif obligatoire) crée la baseline. Tant qu'elle n'est **pas validée** par le niveau du dessus, la page affiche : « La version P1_1 est **en attente de validation** par <nom complet> : tant qu'elle n'est pas validée, elle n'est **pas prise en compte dans le suivi**, qui continue de lire P1_0 ». Une fois validée, elle devient la référence.
- **Sans aucune baseline validée**, le suivi lit la version en cours, et la page le dit (« Aucune version validée… »). Actions : `budget.envelope.get`, `budget.balance`, `exercise.tracking` avec `version` (`live`, `ref` ou l'identifiant d'une baseline) ; réponse : `versions`, `reference_id`, `pending_version`, `fallback_live`, `can_version`.

## [REMPLACÉ en 0.21.0] Budget : étanchéité par exercice, projection, graphique, baselines (0.19.3)

- **Étanche** : le suivi de l'année en cours et l'OP de l'année suivante n'ont **aucune donnée financière en commun**, parce que ce sont deux années et des livrables différents. Un livrable n'a qu'un exercice ; **l'enveloppe du projet et celle de chaque workpackage sont par exercice** (`envelopes_json` { année:identifiant : montant }) ; la **décomposition** d'un exercice ne montre que **ses livrables** (et les jalons de son année) et ne compte que **leurs coûts** ; le **bilan par CPN** (livrables de l'exercice, commandes **lancées dans son année**) et la **liste des achats** (commandes de son année) aussi. Un livrable sans exercice ne compte nulle part : un bouton propose de le rattacher. Un exercice clos est en lecture seule. Les anciennes valeurs `budget_authorized` / `budget_allocated` (enveloppes d'avant qu'elles soient par exercice) ne comptent dans aucun calcul, mais la décomposition les **reprend en brouillon** là où l'exercice n'a pas encore de valeur : **rien à ressaisir**, il suffit de cliquer sur « Valider » ; l'**écart avec ces valeurs d'avant** s'affiche **en direct** à côté du champ (« +500 € vs avant (2 500 €) ») ; une fois la valeur de l'exercice enregistrée, l'écart se lit contre elle. L'import et l'export de projets portent l'enveloppe de l'exercice en exécution, à défaut de celui en préparation.
- **Onglet « Suivi budgétaire N »**, de haut en bas : **Décomposition du Budget** (en haut, **non rétractable**), **Projection de fin d'année**, **graphique** du prévisionnel par mois et par workpackage, puis, **rétractables**, **Bilan par CPN**, **Achats (PO)** et « Par équipe ». **Supprimés** : « Synthèse et projection », « Livrables en cours », « Accordé et révisions », « Versions figées et révisions » (l'accordé de l'exercice en exécution ne se saisit plus que par l'import Google Sheet de l'exercice).
- **Projection de fin d'année** (entre le tableau et le graphique) : budget de l'exercice, prévu de l'année, valeur acquise, **projection**, engagé, puis par workpackage (enveloppe, prévu, valeur acquise, projection, écart, état). **Méthode « à l'avancement »** (le réalisé comptable n'est pas importé) : valeur acquise à ce jour (parts × avancement) + reste à faire de chaque livrable, étalé jusqu'à sa date de fin, au plus jusqu'à la fin de l'année ; un livrable à cheval sur deux années n'est projeté que pour la part qui tient dans l'année. L'écart se lit contre le budget autorisé de l'exercice.
- **Graphique** : histogramme **empilé par workpackage de premier niveau** (une couleur chacun), **courbe de cumul** (axe de droite), **budget** en pointillé, repère « aujourd'hui », mois à venir plus clairs, **infobulle** au survol (prévu par workpackage, total du mois, cumul, engagé) ; les **pastilles** de la légende masquent ou montrent un workpackage (le cumul suit). Thème clair et sombre.
- **Les baselines gèrent les versions du budget** : elles figent la décomposition (budget autorisé et enveloppes par exercice, exercice des livrables, lignes de coût). **Nom automatique** : `<code projet>_<code WP>_<code sous-WP>_<numéro>`, le numéro partant de 0 dans chaque périmètre : `P1_0` (projet), `P1_1_0` (workpackage 1), `P1_1_1.2_0` (sous-workpackage 1.2) ; plus de champ de nom. **État** dans la liste : « À valider par : <nom complet> » (celui ou ceux qui tiennent le niveau juste au-dessus de l'auteur, à défaut l'administrateur) et, pour la baseline active, le nombre de changements en attente avec le nom de ceux qui doivent les valider.
- **Écarts à la baseline : la carte des baselines** remplace le double menu « référence » / « périmètre » : un **arbre de périmètres** (projet, workpackages, sous-workpackages), sur chaque ligne ses baselines **dans l'ordre où elles ont été figées**, puis « **Aujourd'hui** » (l'état actuel de ce périmètre). On clique la **référence**, puis ce qu'on lui **compare** : une autre baseline **du même périmètre** ou « Aujourd'hui ». **Ce qui n'est pas comparable est grisé**, avec la raison (seul cas entre deux périmètres : « Aujourd'hui » d'un workpackage contre la baseline **active du projet**). Une phrase résume : « Je compare la baseline P1_0 (…) à l'état d'aujourd'hui du même périmètre ». « Changer la référence » repart de zéro ; ⚠ marque une baseline à valider.

## [REMPLACÉ en 0.21.0] Décomposition du Budget, brouillon et « Valider », baselines (0.19.2)

- **Décomposition du Budget** (ancienne « Enveloppe par workpackage », page Budget, **dans les trois onglets**) : un seul tableau, comme le WBS : **workpackages, sous-workpackages, puis leurs livrables et jalons**. Colonnes : Élément · Enveloppe (€) · Coût prévu · Reste · À répartir · État (et, avec une baseline active, **Depuis la baseline Bn**).
  - **Un livrable n'a pas de champ « enveloppe »** (elle se fixe sur un workpackage). Dans **Coût prévu**, un bouton **€** ouvre la fenêtre **« Coût du livrable »** : les lignes du livrable (parts d'équipe et forfaits, avec jours équivalents et échéancier ; modifier, échéancier, supprimer) et le formulaire pour **ajouter une part ou un forfait** (mêmes champs qu'avant). Un livrable sans ligne est signalé « Sans coût ». Les jalons figurent dans l'arbre, sans coût.
  - La zone « **Parts des livrables** » **n'existe plus** : tout passe par le bouton €. Le rattachement groupé des livrables sans exercice est un bouton en tête de la décomposition (« Rattacher les livrables sans exercice à l'exercice N »).
  - **Dépassements permis** : on peut écrire des enveloppes qui dépassent la somme autorisée (sous-workpackages au-delà de leur workpackage, workpackages au-delà du budget du projet, coût au-delà d'une enveloppe). L'état devient **« En dépassement »** (badge rouge, avec le montant au-delà). Une seule règle reste : pas d'enveloppe de sous-workpackage tant que son parent n'en a pas.
- **Enregistrement explicite** : dans la décomposition et dans le **budget par équipe** (attendu, accordé), rien ne s'enregistre à la frappe. Les modifications restent en brouillon (champ marqué) ; le bouton **« Valider »** en bas de la zone, **grisé sans modification, devient bleu** quand il y a quelque chose à enregistrer, et un seul clic enregistre tout. « Annuler les modifications » rétablit les valeurs enregistrées. Changer d'onglet ou de projet, ou quitter la page, avec un brouillon demande confirmation.
- **Une baseline fige aussi la décomposition du budget** : budget autorisé du projet, enveloppe de chaque workpackage, exercice de chaque livrable et lignes de coût (déjà figées). Les changements qui suivent (budget autorisé, enveloppes, lignes de coût, rattachement à un exercice) entrent dans le **fil « Changements à valider »**, validés par le niveau du dessus comme ceux du planning.
- **Suivre l'évolution** : (1) la décomposition montre, pour chaque workpackage et livrable, ce qu'il valait à la baseline active (« enveloppe 2 000 € → 2 500 € · coût −300 € », « Nouveau ») ; (2) page **Suivi › écarts de baseline**, section dépliable **« Décomposition du budget »** : budget autorisé, enveloppe et coût de chaque workpackage, **lignes de coût ajoutées, retirées ou modifiées**, avec les mêmes choix de référence que l'écart du planning, donc aussi **d'une baseline à l'autre** (action `baselines.decomposition`, lue à la demande). Réservée à ceux qui voient le budget.
- **Baselines antérieures à la 0.19.2** : elles n'ont pas le budget autorisé ni les enveloppes ; l'écart le dit (« non figé à l'époque ») au lieu d'inventer une valeur ; les lignes de coût, elles, étaient déjà figées.

## Planning, avancement hérité, WBS (0.19.1)

- **Depuis le planning** (page Planning, panneau de détail d'une barre) : un **livrable** a « Marquer terminé (100 %) » d'un clic, la déclaration d'un pourcentage avec commentaire, et la **correction** d'un livrable terminé ; un **jalon** a « Marquer le jalon passé » (confirmation en deux temps) et « Rouvrir le jalon », réservés à son responsable et au-dessus. Les mises à jour sont optimistes (l'écran bouge tout de suite, se défait si le serveur refuse) et le workpackage se met à jour à la relecture.
- **L'avancement d'un workpackage, d'un sous-workpackage ou d'un projet est hérité de ses livrables ET de ses jalons** : un livrable pèse sa durée en jours ouvrés et vaut son avancement ; un **jalon pèse un jour et vaut 100 % s'il est passé**, 0 % sinon. Un workpackage qui n'a qu'un jalon, passé, est donc à **100 %** ; un parent hérite de ses sous-workpackages. Même règle dans le WBS, le planning, l'Overview (l'avancement attendu compte aussi les jalons, à 100 % à leur date) et la simulation.
- **Panneau de droite du WBS** : les actions possibles sur la carte choisie sont **l'une sous l'autre, rangées par catégorie** sous le titre « Actions » : *Ajouter* (projet, workpackage), *Avancement* (livrable : marquer terminé, déclarer ou corriger l'avancement, y compris pour un Contributor) ou *Jalon* (marquer passé, rouvrir), *Édition* (modifier), *Zone sensible* (supprimer, isolé et en rouge). Une catégorie vide n'est pas affichée. Les actions viennent avant les rôles et les dépendances. Après une action la carte reste choisie : le panneau se met à jour au lieu de se fermer.
- **Administration** : zone « Programmes » (voir plus haut) ; import et export de plusieurs projets réservés à l'administrateur ; le champ du logo dit le format attendu.

## Jalon passé : déclaré explicitement par son responsable (0.17.2)

Un jalon n'a pas d'avancement : il est atteint ou il ne l'est pas. Jusqu'en 0.17.1 rien ne permettait de le déclarer atteint, donc un jalon dont la date était dépassée restait « en retard » pour toujours (alerte `LATE_ITEM`, glissement critique…).

- **Qui** : le **responsable du jalon** (son Deliverable owner) et les niveaux au-dessus (Workpackage leader, chef de projet, DPL, Program Leader, administrateur). Un Contributor du jalon ou une personne sans rôle ne le peut pas.
- **Comment** : page **WBS**, carte du jalon, bouton **« Marquer le jalon passé »** (avec confirmation) ; le même bouton devient **« Rouvrir le jalon »**. Le détail du jalon dit « À venir », « Échéance dépassée : pas encore marqué passé » ou « Passé le JJ/MM/AAAA ». Action : `milestone.pass` (`id`, `passed` vrai par défaut, `date` facultative : aujourd'hui ou une date passée, jamais dans le futur).
- **Effet** : statut Terminé, avancement 100 %, date réelle, tracé dans le journal des changements. Toutes les règles qui regardent « terminé » cessent d'alerter ce jalon : retard (`LATE_ITEM`), glissement critique (`CRITICAL_SLIP`), jalon menacé (`MILESTONE_THREATENED`). Rouvrir le remet à faire (et les alertes reviennent si sa date est dépassée).
- **Ce qui reste signalé** : un jalon déclaré passé alors qu'un livrable qu'il exige n'est pas terminé (`MILESTONE_INCOMPLETE`) : c'est une incohérence, pas un retard ; elle se traite comme les autres constats (accepter ou ignorer).
- Droit : `milestone.pass`, ligne « Marquer un jalon passé (ou le rouvrir) » du tableau des droits.
- **Depuis Mon compte (0.17.3)** : la zone **« Mes jalons »** (page Compte) liste, tous projets confondus, les jalons dont on est responsable, échus ou à venir dans 30 jours ; **Marquer passé** (confirmation en deux temps : un premier clic, puis « Confirmer : passé aujourd'hui ») ; les jalons passés depuis 30 jours se **rouvrent** d'un clic. La zone n'apparaît que s'il y a des jalons. Action : `milestones.mine`.
- **Gantt (0.17.3)** : un jalon **à venir est creux** (contour), un jalon **passé est plein** (vert) ; un jalon échu non déclaré est creux et rouge. La légende l'explique.
- **Récapitulatif du matin (0.17.3)** : un jalon passé n'y figure plus. Un jalon échu est rappelé chaque matin à son responsable (« jalon échu depuis N jours : à déclarer passé ou à replanifier », avec le lien du WBS) ; au bout de **7 jours** (`THRESHOLDS.milestoneStaleDays`), ceux qui pilotent le projet (chef de projet, DPL) lisent « N jalons échus depuis plus de 7 jours, non déclarés passés : … (responsable) ». Il n'y a pas de mail de plus : c'est le récapitulatif existant. L'alerte de retard dit maintenant au responsable comment s'en sortir. Aussi vérifié : un jalon passé disparaît des prochains jalons de l'Overview, de ceux du prompt des actualités, et son événement d'agenda est marqué ✓.

## [REMPLACÉ en 0.21.0] L'exercice budgétaire annuel : budget par équipe, livrables, clash (0.17.1)

Le besoin : chaque année, passer d'un **budget attendu par équipe** à une **liste de livrables chiffrés par équipe** qui tient dans ce budget, puis suivre l'exécution (plan : `PLAN_EXERCICE_BUDGETAIRE.md`).

- **Plus de taux journalier, nulle part** (ni sur les personnes, ni grille, ni taux figé, ni colonne d'import ou d'export). Le seul paramètre de coût du personnel est le **coût annuel d'un ETP par pays et par année**, fixé par l'**administrateur** (page Administration, zone « Budget : exercices et coût d'un ETP »). Un montant se convertit en jours par : `montant ÷ (coût annuel de l'ETP ÷ jours ouvrés de l'année dans le pays)` ; les jours ouvrés viennent des jours fériés du pays ; le pays est celui de l'**équipe** ; l'année est celle de l'**exercice** du livrable. Sans coût paramétré : « à paramétrer », jamais un faux chiffre.
- **Niveau budgétaire d'une équipe = le nombre de caractères de son nom** : 3 (`1vm`) porte le budget ; 4 (`1vmd`, rattachée à `1vm`) est un détail facultatif qui s'additionne dans sa parente ; une équipe d'une autre longueur ne porte pas de budget (ses parts éventuelles sont signalées « hors règle »).
- **Exercices** (administrateur) : une année, en **Préparation** (l'année qui vient), **Exécution** (l'année en cours) ou **Clos** ; au plus un de chaque état ; on ne revient pas en arrière ; le passage demande une confirmation. Un **livrable n'a qu'un exercice** : celui de sa première part de budget (ou celui auquel on le rattache ; un livrable chiffré avant les exercices peut encore être rattaché) ; plus rien ne change dans un exercice clos.
- **Page Budget, zone « Exercice budgétaire »** (sélecteur d'exercice en haut ; l'exercice en préparation est affiché au départ) : par équipe, **attendu · accordé · livrables (parts) · écarts**, avec l'équivalent en jours, le détail des équipes à 4 caractères sous leur parente, les équipes sans parente à 3 caractères ou hors règle signalées à part, et « Ajouter une équipe ». **Les écarts s'affichent, rien ne bloque** : un attendu inférieur aux parts est un dépassement ; un **accordé inférieur aux parts est le clash**, résorbé en redéfinissant les livrables. L'**attendu** se saisit avant l'été et se fige quand l'exercice passe en exécution ; l'**accordé** se saisit en décembre et se révise (février, avril) jusqu'à la clôture. En vue programme : un total par projet et un tableau par équipe tous projets confondus.
- **Droits** : lire l'exercice : Workpackage leader et au-dessus, en entier au global du projet ; saisir l'attendu et l'accordé : chef de projet et au-dessus ; exercices et coût d'un ETP : administrateur.
- **Export et import par classeur Google Sheet (0.17.4)** : la préparation de l'exercice se fait d'abord dans un tableur. Bouton **« Exporter ou importer l'exercice (Google Sheet) »** de la zone de l'exercice (page Budget) : (1) **créer le classeur**, prérempli avec l'exercice choisi pour **vos projets** (c'est aussi l'export), partagé avec vous ; (2) coller le lien du classeur modifié et **Analyser** (rapport sans écriture, chaque erreur avec son onglet et sa ligne) ; (3) **Importer**, seulement sans erreur, par lots reprenables.
  - **Onglet « Budget par équipe »** : Projet (code) · Équipe (nom) · Attendu (€) · Accordé (€). **Onglet « Parts des livrables »** (facultatif) : Projet · Code WBS du workpackage (vide : livrable à la racine du projet) · Livrable · Équipe · Montant (€). Les **livrables doivent exister déjà** (page WBS ou import du WBS) : l'import n'en crée pas.
  - **Les valeurs du classeur sont appliquées** (on modifie un montant dans le tableur et on réimporte) ; **une cellule vide ne change rien et n'efface rien** ; une ligne absente du classeur est laissée telle quelle : **l'import ne supprime jamais rien**. Importer deux fois le même classeur ne change rien.
  - **Les règles de l'exercice jouent ligne à ligne** : l'attendu est figé quand l'exercice est en exécution (une valeur identique est acceptée), rien ne change dans un exercice clos, une équipe qui porte un budget a un nom de 3 ou 4 caractères, un livrable n'a qu'un exercice (celui de sa première part ; un livrable déjà chiffré sans exercice est rattaché), chacun n'agit que sur les projets dont il a la charge (droit `exercise.edit`), une part sur une équipe hors règle est acceptée avec un avertissement.
  - **Copie de sécurité** enregistrée avant le premier lot **si des valeurs existantes vont changer** (des créations seules n'en demandent pas) ; si elle échoue, l'import est annulé.
- **Versions du budget (0.19.3)** : les **baselines** portent les versions du budget en cours (elles figent la décomposition du budget : voir plus bas) ; la gestion de « versions figées de l'exercice » de la 0.18.0 est **retirée** (plus de zone, d'actions `exercise.version.*` ni de règle associée ; les feuilles `ExerciseVersion` et `ExerciseVersionLine` d'une installation existante ne servent plus).
- Actions : `exercise.list`, `exercise.create`, `exercise.setStatus`, `exercise.get`, `exercise.program`, `exercise.set` (dotation), `exercise.tracking`, `etp.list`, `etp.set`, `etp.delete`, `budget.deliverable.exercise`.
- **Pas encore** (voir le plan et `BACKLOG.md`) : suivi accordé / engagé / avancement, passage automatique d'un exercice à l'autre.
- **Mise à jour d'une installation existante** : relancer `A1_INSTALLER_PPM` ajoute les nouvelles feuilles (`EtpCost`, `Exercise`, `TeamBudget`) et colonnes (pays d'une équipe, exercice d'un livrable, équipe d'une ligne de budget). Les anciennes colonnes de taux restent dans les feuilles, inutilisées ; les anciennes lignes de budget « TJM » ne sont plus reconnues : l'outil étant en phase de test, il n'y a pas de reprise de données.

## Équipes communes à tous les projets : import par classeur dédié (0.17.0)

**Pourquoi.** Les projets s'appuient sur les mêmes ressources, réparties dans les mêmes équipes. On décrit donc la **structure des équipes une seule fois**, dans un **classeur Google Sheet dédié**, et on l'importe ; ensuite, **créer une ressource lui attribue une équipe qui existe déjà**, et chaque projet n'affiche que les équipes qui le concernent. **Créer des équipes à la main reste possible** (bouton « Ajouter une équipe », « Sous-équipe »).

**Page Ressources, à droite : les équipes du projet.** La liste n'affiche plus toutes les équipes existantes mais celles qui ont **au moins un membre qui participe au projet**, avec leurs équipes parentes (en grisé, sans participant direct) pour que l'arborescence reste lisible ; chaque carte dit combien de ses membres sont au projet. **Participer au projet** : avoir un rôle actif sur le projet, l'un de ses workpackages ou l'un de ses livrables et jalons (un rôle de programme seul ne compte pas), être le chef de projet, ou être responsable d'un workpackage, d'un livrable ou d'un jalon du projet. La case **« Toutes les équipes »** les montre toutes ; sans projet choisi, toutes sont montrées. Le filtre des personnes suit la même liste, mais **les formulaires (attribuer une équipe à une personne, choisir l'équipe parente) proposent toujours toutes les équipes existantes**. Une équipe créée à la main s'affiche aussitôt (la page montre alors toutes les équipes) ; elle rejoindra la liste du projet quand un de ses membres y participera.

**Importer la structure (bouton « Importer des équipes », chef de projet et au-dessus).** (1) **Créer le classeur modèle** : créé dans Drive, partagé avec vous, prérempli avec les équipes actuelles (c'est aussi un export) ; (2) coller le lien du classeur rempli et **Analyser** : un rapport sans rien écrire, chaque erreur avec son onglet et sa ligne ; (3) **Importer**, seulement sans erreur, par lots reprenables.
- **Onglet Équipes** : Équipe · Équipe parente · Responsable (e-mail) · Centre de coût. **Onglet Membres** (facultatif) : Équipe · Nom · E-mail · Type · Fonction · Organisation · Pays · Fournisseur.
- **Clés** : une équipe par son **nom** (sans tenir compte des accents, de la casse ni des espaces en trop) ; l'équipe parente se désigne par son nom ; une personne par son e-mail ou, à défaut, son nom exact.
- **Rien n'est supprimé ni écrasé** : les équipes et les personnes qui manquent sont créées ; une équipe qui existe déjà n'a que ses **champs vides** complétés (parent, responsable, centre de coût) ; une personne **sans équipe** reçoit celle du classeur ; une personne **déjà dans une autre équipe n'est pas déplacée** (signalé) ; les équipes de l'outil absentes du classeur sont laissées. Importer deux fois le même classeur ne change rien.
- **Contrôles** : nom d'équipe manquant ou doublon, équipe parente introuvable, **boucle dans la structure**, responsable introuvable, e-mail illisible, type, pays, doublon de personne, équipe d'un membre introuvable, en-têtes ou onglets modifiés, plafonds (500 équipes, 3 000 membres).
- **Copie de sécurité** avant le premier lot **si des équipes ou des personnes existantes vont changer** ; si elle échoue, l'import est annulé. Des créations seules n'en demandent pas.
- **Dans l'import de projets** (page Administration ou WBS), l'onglet **Personnes** a maintenant une colonne **Équipe** : une personne créée par l'import reçoit l'équipe indiquée si elle existe déjà ; sinon elle est créée sans équipe et c'est signalé. Importez donc d'abord la structure des équipes.
- Actions : `teams.import.template`, `teams.import.analyze`, `teams.import.run` (paramètre `resume`) ; `ressources.get` rend `teams` (celles du projet, avec `participants` et `context`), `allTeams`, `teamsMode` et `participates` par personne.

**Limites.** L'import ne **déplace** pas une personne d'une équipe à une autre et ne **retire** pas une équipe : cela se fait à la main dans la page Ressources. Vérifié sur de faux services et dans un aperçu, **pas dans votre Apps Script**.

## Export et import de projets par classeur Google Sheet (0.16.0)

**À quoi ça sert.** Sortir les données d'un projet, de plusieurs projets ou de tout un programme dans un classeur Google Sheet, les modifier, les remettre dans l'outil, ou les **recréer dans une installation neuve**. Le classeur exporté est donc aussi une **sauvegarde qui se relit**. Il crée ou met à jour des **programmes**, des **projets**, des **personnes**, le **découpage** (workpackages, livrables, jalons), les **dépendances**, le **budget** et les **enveloppes**.

**Deux entrées.**
- **Page WBS › Importer / exporter** (chef de projet et au-dessus) : pour **un projet** (celui de la page). Le classeur ne doit contenir que ce projet ; rien n'est créé au niveau des programmes ni des projets.
- **Page Administration › Projets : export et import** (administrateur) : pour **plusieurs projets ou tout un programme** : une liste de cases (par programme) pour choisir quoi exporter, et l'import d'un classeur, qui peut **créer des programmes, des projets et des personnes**.
**Depuis la 0.19.1, l'import et l'export de plusieurs projets (page Administration, sans `projectId`) sont réservés à l'administrateur**, côté serveur aussi (`import.template`, `import.analyze`, `import.run`, `import.catalog`) : ils créent des programmes, des projets et des personnes. Un chef de projet (ou au-dessus) exporte et importe **son projet** depuis la page WBS (avec `projectId`).

**Codes de workpackage (0.19.1)** : le code est une **étiquette libre**, comme dans la page WBS (20 caractères au plus, unique dans le projet) : « 1 », « 1.2 », « wp1.2 »… La hiérarchie vient de la colonne **Parent (code WBS)**, jamais du code ; un workpackage existant dont la colonne Parent est vide garde son parent, un nouveau dont le code est « X.n » se range sous « X » si « X » existe. Un export non modifié se réimporte donc sans erreur. L'avertissement « N workpackage(s) n'apparaissent pas dans le classeur » nomme leurs codes ; ce n'est jamais une erreur (l'import ne supprime rien). Vraies erreurs : code trop long, parent introuvable, parent qui est lui-même un sous-workpackage (deux niveaux au plus), son propre parent.

**En trois temps.** (1) **Exporter** : un classeur est créé dans Drive, **partagé avec vous**, prérempli ; (2) **Analyser** : le rapport dit ce qui sera créé, modifié ou laissé tel quel, **sans rien écrire**, et chaque erreur avec **son onglet et sa ligne** ; (3) **Importer** : possible seulement sans erreur, par **lots** reprenables (quatre minutes au plus par lot ; la page relance jusqu'à « terminé »).

**Les onglets** (une ligne = un objet ; les cinq derniers commencent par le code du **projet**).
| Onglet | Colonnes |
|---|---|
| Programmes | Code · Nom · Statut · Description |
| Projets | Code · Nom · Programme (code) · Statut · Pays des jours fériés · Chef de projet (e-mail) · Budget autorisé (€) |
| Personnes | Nom · E-mail · Type (Interne ou Externe) · Fonction · Organisation · Pays · Fournisseur · Équipe |
| Workpackages | Projet · Code WBS · Parent (code WBS) · Nom · Leader (e-mail) · Imputation · Enveloppe (€) |
| Livrables | Projet · Code WBS du workpackage · Nom · Début · Fin · Owner (e-mail) · Contributors (e-mails séparés par « ; ») |
| Jalons | Projet · Code WBS du workpackage · Nom · Date · Catégorie · Owner (e-mail) · Contributors |
| Dépendances | Projet · Prédécesseur (WP, nom) · Successeur (WP, nom) · Type (FS, SS, FF, SF) · Décalage (jours) |
| Budget | Projet · Code WBS du workpackage · Livrable · Équipe ou ressource · Type (Équipe ou Forfait) · Montant (€) |
Les onglets Programmes, Personnes et Dépendances sont facultatifs ; les autres sont obligatoires.

**Clés (ce qui fait retrouver un objet).** Un programme et un projet : leur **code**. Un workpackage : son code WBS. Un livrable ou un jalon : son workpackage et son nom (changer un nom en crée un nouveau). Une dépendance : ses deux bouts. Une ligne de budget : son livrable et sa ressource. **Importer deux fois le même classeur ne change rien**, et **rien n'est jamais supprimé** : ce qui est dans l'outil et pas dans le classeur est seulement signalé.

**Les personnes** se désignent par leur adresse e-mail (à défaut d'adresse sur leur fiche, par leur nom exact, que l'export écrit alors). Celles de l'onglet **Personnes** qui n'existent pas encore sont **créées d'abord** (donc un chef de projet ou un leader créé par le même classeur est reconnu) ; **une personne qui existe déjà n'est jamais modifiée**. Une personne créée reçoit l'**équipe** de la colonne Équipe si elle existe déjà (sinon avertissement, créée sans équipe) : importez d'abord la structure des équipes.

**Sécurité.**
- **Tout est analysé avant d'écrire** : une seule erreur et **rien n'est écrit, pour aucun projet**.
- **Copie de sécurité automatique** : avant le premier lot, les projets existants que le classeur va toucher sont exportés dans un classeur « Copie avant import » (même format, lien affiché). **Si cette copie échoue, l'import est annulé.**
- **Droits** : chaque projet existant demande d'être chef de projet ou au-dessus ; un programme nouveau, l'administrateur ; un projet nouveau, le DPL du programme ; une personne nouvelle, le chef de projet et au-dessus. Un classeur qui contient un projet qu'on ne peut pas importer est refusé en entier, avec la ligne.
- Tout passe par les **actions ordinaires** (programs.create, projects.create, resources.create, wbs.create, wbs.update, roles.assign, dependencies.create, budget.line.save) : mêmes droits, mêmes règles, même journal. **Les changements importés restent « à valider »** par le niveau du dessus (page Suivi).
- Les contrôles de l'analyse : codes (doublons, parent introuvable ou déjà sous-niveau), dates (vraies dates, fin après début), catégories de jalon, montants, **dépendances** (éléments introuvables, soi-même, type, **boucle**), **budget** (une part d'équipe désigne une équipe qui existe déjà ; un forfait n'existe que pour une ressource externe ; montant positif), personnes (e-mail, type, pays), programmes et projets (statuts, pays, programme introuvable), en-têtes ou onglets modifiés, plafonds (50 projets, 500 personnes, 500 workpackages, 3 000 livrables et jalons, 6 000 lignes de budget par import).

**Aller-retour vérifié.** Un essai exporte deux projets riches (workpackages, livrables, jalon, dépendance, budget, enveloppes, contributors), les importe dans une **installation neuve** et compare : programmes, projets, personnes, workpackages, éléments, dépendances, budget et rôles de leader, owner et contributors sont **identiques**, et relire l'installation neuve ne trouve plus rien à faire.

**Ce que le classeur ne contient pas** : les **baselines** (historique figé), les **risques**, les **réunions et actualités**, les **achats (PO)**, le **journal des modifications**, les rôles de projet et de programme autres que chef de projet (déduit de la colonne « Chef de projet »), les **équipes** et les accès AppSheet. Pour tout cela, la sauvegarde reste la copie des classeurs « PPM Données » et « PPM Historique » (voir `MISE_A_JOUR.md`).

**Limites.** Un classeur que vous avez fait vous-même doit être **partagé en lecture avec le compte qui exécute l'outil** ; les codes sont écrits en texte brut dans l'export (sinon Sheets lit « 1.10 » comme 1,1) ; l'analyse relit tout le classeur à chaque lot ; une dépendance existante dont le type ou le décalage diffère n'est pas modifiée (signalé). Vérifié sur de faux services et dans un aperçu, **pas dans votre Apps Script** : ni la durée réelle d'un lot, ni la création du fichier dans Drive et son partage.

### Créer un programme de plusieurs projets

- **Un programme** regroupe des projets : un projet appartient à **un seul** programme (colonne « Programme (code) »), ou à aucun. On peut avoir **autant de programmes que l'on veut** ; chacun a son Program Leader (désigné par l'administrateur), ses projets avec leur DPL, et ses vues (Overview, WBS, Suivi, Budget, Actualités par programme).
- **Page Administration › Programmes (0.19.1)** : la liste des programmes et un **formulaire « Créer un programme »** (code ≤ 20 caractères, nom, statut, description ; code unique sans tenir compte de la casse). Il faut être administrateur. Ensuite : **désignez son Program Leader** dans la page WBS (carte du programme, panneau des rôles : seul l'administrateur le pose), puis rattachez des projets (import, colonne « Programme (code) »). Sans programme, il n'y a pas de carte programme dans le WBS.
- **L'import reste possible** : l'**administrateur** remplit un classeur (onglets Programmes et Projets, plus Personnes si besoin), l'analyse, puis l'importe depuis la page Administration ; l'API (`programs.create`, `projects.create`) et la feuille de données en AppSheet le permettent aussi.
- **Pour démarrer** : exportez un programme existant pour obtenir un classeur au bon format, ajoutez une ligne dans Programmes (code, nom), des lignes dans Projets (avec le code du programme), puis les lignes de découpage de chaque projet.

## Tableau des droits dans le panneau de l'administrateur (0.15.4)

**Où.** Page **Administration** (réservée à l'administrateur du site), zone **Droits par niveau** : une ligne par droit, une colonne par niveau (PL, DPL, CP, WPL, SWPL, DO, Contributor, Reader), un ✓ là où le niveau a le droit. Un champ **Filtrer** (budget, supprimer, rôle…) ne garde que les lignes concernées. Dessous : la légende des niveaux (ce sur quoi chacun se pose) et les règles (cumul des rôles, qui pose quoi, validation par le niveau du dessus, lecture, enveloppe).

**Lignes.** Lire (le WBS pour tout le monde ; exercice budgétaire et comptes rendus ; budget ; vues de programme) · Structure du projet (modifier un programme, un projet, un workpackage, un sous-workpackage, un livrable ou un jalon, et y créer dedans) · Suppression, par type d'objet · Poser un rôle, rôle par rôle · Planning et avancement · Budget et achats · Personnes · Projets et programmes · Risques, constats, actualités · Classeur et espace de travail. Les droits « en profondeur » (un rôle posé n'importe où dans le projet ou le programme suffit) et les droits limités à son périmètre le disent sous leur libellé.

**Le tableau ne peut pas mentir.** Il n'est jamais écrit à la main : chaque case est calculée à partir des règles que le moteur applique vraiment (`PERMISSION_LEVEL`, `PERMISSION_DEEP`, `WBS_RANK`, `ROLE_RANK`), côté serveur (`admin.rights`, `57_Rights.gs`). Trois garde-fous dans les essais : chaque case est comparée à `can()` lui-même (plus de 150 cases) ; chaque ligne « poser un rôle » à `roleAssignError_` ; et **ajouter un droit à `PERMISSION_LEVEL` sans le décrire dans le tableau fait échouer les essais**. Changer un niveau dans la configuration change donc le tableau tout seul.

**Limites.** Le tableau décrit les niveaux, pas les personnes : pour savoir qui a quel rôle sur quel objet, voir la page WBS (section Rôles) et la page Ressources. Les anciens codes d'avant la migration (`A9_MIGRER_ROLES`) y sont comptés avec leur nouveau niveau. Le contrôle de validation (« un niveau strictement supérieur à l'auteur ») est une règle écrite, pas une ligne du tableau.

## Baselines par périmètre : projet, workpackage, sous-workpackage (0.15.5)

**Principe.** Une baseline porte maintenant sur un **périmètre** : le projet (comme avant), un **workpackage** ou un **sous-workpackage**, **jamais un livrable ni un jalon**. Elle fige ce périmètre et tout ce qu'il contient : sous-workpackages, livrables, jalons, dépendances dont le successeur est dedans, lignes de budget de ses livrables. Il y a **une baseline active par périmètre**, avec sa propre numérotation (« B0, B1… » pour chaque workpackage) et son historique. Les anciennes baselines, enregistrées sans périmètre, restent des baselines du projet : aucune migration.

**Qui peut figer.** Il faut pouvoir **modifier l'objet visé** (même rang que « modifier un projet, un workpackage, un sous-workpackage »). Un Workpackage leader fige son workpackage et ses sous-workpackages, un Sub-workpackage leader son sous-workpackage, le chef de projet et au-dessus tout. Un Workpackage leader ne peut donc figer ni le projet ni un autre workpackage. Un Contributor ou un Deliverable owner peut seulement **demander** une baseline (au périmètre de son choix) ; la demande est traitée (figer ou refuser) par qui peut figer ce périmètre. Les lignes correspondantes figurent dans le tableau des droits de la page Administration.

**Références en parallèle.** La baseline du projet reste la référence des vues projet et programme (Overview, Gantt, programme, Copilote) : **aucun niveau inférieur ne peut la remplacer**. La baseline d'un workpackage est la référence locale de ce workpackage. Un Workpackage leader qui re-fige son workpackage remet à zéro ses écarts **locaux**, mais pas ses écarts **contre la baseline du projet**, que les niveaux du dessus continuent de voir : c'est le garde-fou contre une dérive qui disparaîtrait en re-figeant.

**Informer le niveau du dessus.** Une baseline figée est active tout de suite et reste **« à valider »** (même règle que tout le reste) : elle apparaît dans « Changements à valider » du niveau juste au-dessus avec son auteur, son niveau et un **résumé** (« fin +5 j ouvrés », « 1 date déplacée », « budget +1 200 € », la justification, ou « première baseline de ce périmètre »). Ce niveau peut la **valider** (une seule validation suffit) ou la **refuser avec motif** : la baseline passe à « Refusée » et **la précédente du même périmètre redevient la référence active** (ou le périmètre se retrouve sans référence s'il n'y en avait pas). Une baseline figée par l'administrateur, un Program Leader ou le système n'a personne au-dessus et n'est à valider par personne. **Aucun mail nouveau** : le récapitulatif du matin compte déjà, pour chacun, ce qu'il peut valider.

**Dans la page Suivi.**
- **Figer une baseline sur** : une liste déroulante des périmètres que vous pouvez modifier (le projet, les workpackages et sous-workpackages, indentés comme le WBS, avec la baseline active de chacun) ; elle n'apparaît que s'il y a plus d'un choix. Le bouton dit « Figer la baseline B0 » ou « Figer une nouvelle baseline » selon le périmètre choisi.
- **Écarts** : un sélecteur de **périmètre**, et pour un workpackage un sélecteur **« Écarts contre »** : la baseline de ce périmètre ou celle du projet (restreinte à ce périmètre). Les listes de baselines de comparaison ne proposent que celles du périmètre.
- **Historique** : le périmètre sous le libellé de chaque baseline de workpackage, et « À valider » / « Validée ».
- **Changements à valider** : la baseline figée par un niveau inférieur, avec son résumé et un bouton **Refuser**.

**Protocole.** `baselines.create`, `baselines.request`, `baselines.diff` acceptent `scopeType: 'workpackage'` et `scopeId` (le projet par défaut) ; `baselines.diff` accepte aussi `against: 'project'` ; `baselines.list` rend `scopes` (avec `canCreate` et la baseline active de chacun) et, pour chaque baseline, `scope_label` et `validation` (`pending`, `validated`, `refused`) ; **`changes.reject`** (id, motif) refuse une baseline figée. Colonnes ajoutées par `A1_INSTALLER_PPM` : `Baseline.scope_type` et `scope_id`, `WorkPackage.active_baseline_id`.

**Limites.** Le Gantt, l'Overview, le programme et le Copilote restent sur la baseline du projet : pas de sélecteur de référence dans le Gantt, pas de badge « référence locale non validée » sur la carte d'un workpackage, **pas de relance** après N jours sans validation. Le motif d'un refus est conservé dans le journal mais pas envoyé par mail à l'auteur (il le voit dans la liste : la baseline passe à « Refusée »). **Une baseline par workpackage duplique des lignes dans le classeur d'historique** (toute la structure du périmètre, à chaque baseline) : pas de rétention des baselines archivées pour l'instant. Vérifié sur de faux services et dans un aperçu, **pas dans votre Apps Script**.

## Planning : liste de gauche, recherche, filtres, enregistrement immédiat (0.15.2)

**Liste de gauche.** Une ligne par barre, à la même hauteur (40 px) et dans le même ordre, avec le nom (indenté), le **responsable**, la **date de fin** et l'**avancement** ; les retards et dépendances non respectées sont en rouge, les jalons précédés d'un losange (coche s'ils sont terminés), les voisins d'un autre projet en italique avec leur code. Elle reste en place quand on fait défiler vers la droite, et son entête comme celui des dates restent en haut quand on fait défiler vers le bas (le diagramme défile dans son propre cadre).
- **Arbre repliable** : ▾/▸ devant chaque workpackage cache ses éléments et sous-workpackages, dans la liste **et** dans le diagramme ; « Tout replier » / « Tout déplier ». Changer de projet repart sans repli ni filtre.
- **Recherche** (nom, responsable, code WBS) et **filtres** « Tous », « En retard », « Critiques », « Non respectés », « Les miens » (éléments dont vous êtes responsable) ; un compteur dit « n éléments affichés sur N ». Un filtre garde la position horizontale ; sans résultat, un message clair, la recherche reste là pour corriger.
- **Éléments sans dates** : listés sous la liste (« Sans dates, donc sans barre »), cliquables : on peut enfin ouvrir leur détail et leur créer des liens.
- **Survol et sélection liés** : survoler une ligne met la barre en évidence, et inversement ; cliquer une ligne ouvre le détail et amène la barre à l'écran. Bouton **« Liste »** pour la masquer ; sur téléphone elle est fermée au départ (le diagramme garde toute la largeur).

**Enregistrement immédiat (mise à jour optimiste).** Une modification s'affiche **tout de suite** ; le serveur la confirme ensuite, avec un indicateur « Enregistrement… ».
- **Déplacer une barre** n'ouvre plus de boîte de confirmation : le déplacement s'applique, un message rappelle les nouvelles dates (et prévient si une date tombe un week-end) avec un bouton **« Annuler »** pendant 9 secondes. Les éléments liés ne bougent toujours pas ; si le déplacement laisse des dépendances non respectées, un message le dit une fois les calculs refaits.
- **Liens** (créer, retirer) et **avancement déclaré** : même principe.
- **Les écritures partent l'une après l'autre**, et le planning n'est relu (sans écran de chargement, en gardant position, sélection, replis et filtres) **qu'une fois la file vide**, pour retrouver marges, chemin critique et dépendances non respectées recalculés. Une relecture devenue obsolète (une modification plus récente est partie pendant ce temps) est écartée, pour ne jamais écraser ce que vous venez de faire.
- **Si le serveur refuse** (élément modifié entre-temps, droits, boucle), l'écran revient en arrière et explique pourquoi ; les autres écritures de la file continuent.
- **Défaut corrigé au passage** (il datait d'avant) : la bibliothèque convertit un glisser en dates avec une erreur d'arrondi d'une heure ; la page prenait alors le jour **d'avant** pour début, et chaque déplacement **allongeait l'élément d'un jour** (début décalé de 5 jours, fin de 6). Le début est maintenant arrondi au jour le plus proche : la durée est conservée.

## Un Planning plus moderne (0.15.1)

Même bibliothèque (Frappe Gantt 0.6.1), un habillage entièrement revu, sans changer ce que la page sait faire :

- **Ouverture sur aujourd'hui** : la page défile jusqu'au jour courant (30 % de la largeur visible à gauche), avec une **ligne rouge et une pastille « Aujourd'hui »** dans la rangée des dates, et un bouton **« Aujourd'hui »** pour y revenir. Si aujourd'hui est hors de la période (projet passé ou à venir), la page s'ouvre sur la fin ou le début, et le bouton est grisé avec son explication.
- **Barres teintées** : fond doux, **avancement en teinte pleine**, plus hautes (26 px) et plus arrondies. La couleur dit le **statut** : à faire (gris ardoise), en cours (bleu), terminé (vert) ; le **chemin critique** passe en ambre, un **retard** en rouge ; un élément d'un autre projet est en pointillés. Le contour rouge reste réservé au retard et à la dépendance non respectée. La couleur du survol et de la sélection suit le statut (la bibliothèque imposait un gris et un mauve).
- **Workpackages en fine barre**, leur nom au-dessus ; **jalons en losange** (dessiné par la page : la barre d'origine, invisible, garde le clic et le glisser).
- **Les noms restent lisibles quand on défile** : le nom d'une barre se cale sur le bord visible de la barre.
- **Infobulle au survol** (souris seulement, pas sur écran tactile) : nom, type, dates, responsable, avancement, statut, et en pastilles le chemin critique, le retard, la dépendance non respectée, la marge et l'écart à la baseline. Au survol d'un élément, **ses flèches s'accentuent** ; au repos elles sont discrètes (rouges si la dépendance n'est pas respectée). La vue programme a la sienne (projet, jalon).
- **Week-ends estompés** (vues jour et semaine ; pas en vue mois), lignes plus discrètes, baseline en trait plus fin et plus léger.
- **Vue programme** : chaque barre de projet porte son **nom et son avancement** (« P1 Nacelle · 60 % »).
- **Chargement en barres fantômes** au lieu d'une ligne de texte, dès l'ouverture de la page.
- **Barre d'outils** : « Critique » et « Baseline » en pastilles (toujours des cases à cocher accessibles) ; sur téléphone, l'entête passe sur une ligne défilante et le diagramme démarre à 31 % de la hauteur de l'écran (plus d'un tiers avant).
- **Légende** mise à jour (statuts, losange, fine barre, aujourd'hui).

**Non fait, à discuter** : jours fériés du calendrier du projet (le serveur ne les envoie pas à la page). Les jalons de la vue programme restent sur leurs propres lignes (la bibliothèque dessine une barre par ligne).

## Dépendances créées depuis le Planning (0.15.1)

Dans la page **Planning (Gantt)**, un clic sur un livrable ou un jalon ouvre son panneau ; la section **Dépendances** y liste ce qu'il **doit attendre** et ce qu'il **bloque**, avec le type de lien (Fin → Début, Début → Début, Fin → Fin, Début → Fin) et le décalage, et signale en rouge un lien **non respecté** par les dates. Pour en ajouter :

1. **« + Doit attendre… »** (l'élément ouvert attend un autre) ou **« + Bloque… »** (un autre attend l'élément ouvert) ouvre un petit formulaire dans le panneau.
2. **Choisir l'autre élément** : dans la liste (regroupée par workpackage ; les éléments des autres projets du même programme sont proposés avec leur code de projet ; ceux déjà liés ne le sont pas), **ou en cliquant sa barre dans le diagramme** (le diagramme passe en mode « choix », la barre choisie est mise en évidence).
3. Une **phrase** dit ce que le lien signifie (« X doit être fini avant que Y commence »). Par défaut : Fin → Début, sans décalage. Les **Options** (repliées) permettent un autre type et un décalage en jours ouvrés (négatif : chevauchement).
4. **Créer le lien** : la flèche apparaît **tout de suite** et le panneau reste ouvert ; le serveur confirme en arrière-plan (s'il refuse, le lien disparaît et le formulaire revient avec le même choix, avec l'explication). Si le lien n'est pas respecté par les dates actuelles, il est créé mais un message le dit (« il manque N jours ouvrés, date requise le … ») : c'est à vous de décaler l'un des deux éléments.

**Retirer** un lien : bouton « Retirer » en regard, en **deux clics** (le premier arme « Confirmer le retrait », quatre secondes). **Échap** abandonne la création en cours (un second Échap ferme le panneau).

Règles (les mêmes que dans OBS/WBS, c'est la même action serveur) : on ne peut pas lier un élément à lui-même, ni créer un doublon, ni fermer une **boucle** dans le planning (refusé avec explication). Il faut le droit **`wbs.edit` sur l'élément qui attend** (le successeur) : un responsable de workpackage lie des éléments de son workpackage, un membre ne voit que la liste et n'a aucun bouton ; pour « + Bloque… », la liste ne propose que les éléments que la personne peut modifier. Pas de création de lien en vue programme (les barres y sont des projets). L'élément n'ayant pas de dates n'a pas de barre : on le choisit dans la liste. **Non vérifié dans votre Apps Script** (essai dans un navigateur simulé, avec le vrai Core).

## Feuilles protégées selon les rôles (0.15.0)

Deux groupes de feuilles du classeur Données sont **verrouillés en modification** pour les personnes qui n'ont pas le bon rôle ; les autres feuilles (planning, actualités…) restent en édition libre.

| Groupe | Feuilles | Peuvent modifier |
|---|---|---|
| Rôles et personnes | `RoleAssignment`, `Role`, `Resource` | administrateurs, Program Leader, Domain Program Leader |
| Budget et achats | `BudgetLine`, `BudgetPhasing`, `PurchaseOrder`, `PurchaseOrderLink`, `EtpCost`, `Exercise`, `TeamBudget`, `ActualImport` | les mêmes, **plus les chefs de projet** |

- **Rien à gérer à la main : la protection se déduit des rôles.** Les droits `sheet.roles` (PL, DPL) et `sheet.budget` (PL, DPL, CP) sont dans la table `PERMISSIONS` (`00_Config.gs`), avec ceux de l'application. La liste des éditeurs d'un groupe est calculée à partir des **rôles actifs** (rôle commencé, pas terminé, fiche avec adresse) et des administrateurs ; elle se recalcule **toute seule** quand un rôle est attribué ou terminé, quand une fiche change d'adresse ou est supprimée (hook de `invalidateTable_`, en fin de requête, quelques secondes si la liste a changé), chaque nuit (contrôle complet : une protection supprimée est reposée), et à la demande (**Administration → « Appliquer les protections maintenant »**). Un droit porte sur le rôle tenu **n'importe où** (chef de projet d'un projet quelconque, PL d'un programme quelconque) : une protection de feuille ne peut pas être plus fine.
- **`Resource` est dans le groupe « Rôles »** : l'outil reconnaît une personne par l'adresse de sa fiche ; pouvoir la modifier reviendrait à prendre le rôle d'une autre (`Resource.email` ouvre les mêmes portes que `RoleAssignment`). Les taux journaliers (`Resource.daily_rate`) sont donc aussi verrouillés en modification. Plus strict que l'application : un chef de projet y modifie toujours les fiches (`resource.edit`), mais plus dans le classeur.
- **Les écritures de l'outil ne sont jamais bloquées** : le propriétaire du script est toujours éditeur de toute protection. Les protections de l'outil se reconnaissent à leur description (« PPM: ») ; **les protections posées à la main ne sont jamais touchées** (une feuille peut en avoir une du propriétaire et une de l'outil : il faut passer les deux). Le classeur Historique n'est jamais concerné.
- **Interrupteur** : Administration → Réglages → « Verrouiller en modification… » (coché par défaut, tracé). Le décocher retire les protections de l'outil, tout de suite. Administration montre, pour chaque groupe, ses feuilles et la liste exacte des adresses qui peuvent les modifier ; **Mon compte** dit à chacun quelles feuilles il peut modifier ou non, et pourquoi.
- **Un éditeur de protection doit d'abord pouvoir modifier le classeur** : l'outil lui donne l'accès (voir plus bas) puis l'ajoute ; une adresse sans compte Google, ou si le partage est coupé, est « écartée » et signalée, et l'application est refaite plus tard (jamais donnée pour terminée).
- **`A7`** contrôle les neuf feuilles ; un échec ne bloque jamais l'application.
- **Limite qu'aucune protection ne lève : la LECTURE reste ouverte.** Toute personne qui peut ouvrir le classeur peut encore **lire** les rôles, les budgets et les exercices. Pour les cacher, il faudrait ne pas partager ces données (un classeur séparé, ou un classeur de consultation généré par l'outil sans elles). C'est la prochaine étape logique si la confidentialité compte.
- **À vérifier dans votre Apps Script** (les tests utilisent un faux Sheets qui reproduit l'API de protection) : le comportement réel des protections, en particulier `removeEditors` sur un éditeur dont l'accès vient d'un groupe Google (Google lève alors une erreur ; les accès de l'outil sont individuels), et si **AppSheet** écrit avec le compte du propriétaire (sinon son compte doit être administrateur de l'outil, faute de quoi il serait bloqué sur ces feuilles).

## Accès au classeur de données (0.14.2)

Toute personne invitée à l'outil reçoit l'**accès en modification au classeur Google Sheets « Données »**, et en voit le lien en tête de **Mon compte** (carte « Données du projet »). La page des paramètres (l'engrenage, Administration) étant réservée aux administrateurs, c'est Mon compte qui sert aux autres ; Administration → Réglages a aussi son groupe « Classeur de données ».

- **Qui y a droit** : toute personne dont la fiche (créée dans la page Ressources) a une adresse d'un domaine autorisé, et les administrateurs. L'accès est accordé : à la création de la fiche avec une adresse ; à l'ouverture de Mon compte, si ce n'est pas déjà fait (une seule fois, retenu dans `PPM_SHEET_GRANTED`) ; la nuit (`nightlyRun`) pour les personnes invitées sans passer par l'action ; ou à la demande par **« Partager maintenant avec toutes les personnes invitées »** (Administration). Si Drive refuse (adresse sans compte Google, quota), Mon compte le dit sans lien trompeur, l'échec n'est pas retenu, et l'ouverture suivante réessaie.
- **Le classeur « Historique » n'est jamais partagé** (le lien et le partage ne concernent que `PPM_DATA_ID`).
- **Prudence de l'outil** : il ne retire **que les accès qu'il a lui-même accordés** (un partage fait à la main par le propriétaire n'est jamais touché) ; il n'accorde qu'à une adresse valide d'un domaine autorisé ; une panne de Drive ne bloque jamais l'outil (création de personne, traitement de nuit, Mon compte). Une personne qui n'est plus dans l'outil perd son accès à la synchronisation suivante.
- **Interrupteur** : Administration → Réglages → « Partager le classeur… » (coché par défaut, tracé dans le journal des réglages). Le décocher **retire les accès que l'outil avait accordés** ; le recocher ne partage rien en masse : chacun le retrouve à l'ouverture de Mon compte, ou par « Partager maintenant ». Quand le partage est coupé, seuls les administrateurs voient le lien.
- **Choix assumé : l'édition directe CONTOURNE les règles de l'outil** (vérification des droits, historique des changements, contrôle de version, validations) ; la page Mon compte l'écrit en toutes lettres. Une saisie dans le classeur peut mettre jusqu'à 6 minutes à apparaître dans les pages (5 avec le déclencheur `warmCache`). **Deux risques que ce choix ouvre, à traiter plus tard** : quiconque peut éditer la feuille `RoleAssignment` peut s'attribuer le rôle de Program Leader, et les **taux journaliers** (`Resource`) et le **budget** deviennent lisibles par toute personne invitée, ce qui contourne les droits de l'application. Parades possibles : protéger ces feuilles pour les seuls administrateurs, ou ne partager qu'un classeur de consultation généré par l'outil.
- **Courriels** : Drive envoie un courriel de partage à chaque personne (DriveApp ne permet pas de l'éviter).
- **`A7`** contrôle ce partage (accès accordés par l'outil, personnes attendues, partage coupé).
- Non vérifié dans votre Apps Script : le comportement réel de Drive (délai de prise en compte, adresse sans compte Google). Les tests utilisent un faux Drive.

## Rapidité et démo réduite (0.14.2)

- **Démo réduite à NAC-1** : les projets NAC-2, NAC-3 et NAC-4 (et leurs réunions « à trier », qui demandaient au moins deux projets) disparaissent ; 15 étapes au lieu de 18, et **532 écritures au lieu de 753** (29 % de moins, mesuré). NAC-1 reçoit un livrable sans responsable et un sans date, pour que toutes les familles de constats restent illustrées. La vue programme montre alors un seul projet ; le garde-fou « démo incomplète » de `A2` attend 1 projet, 16 workpackages, 40 livrables et jalons au moins. **Non mesuré chez vous** : le nombre de lancements d'`A2` devrait baisser, mais je n'ai pas pu le vérifier.
- **Ouverture des pages plus rapide.** Le temps réel dépend de Google et n'a pas pu être mesuré ici ; le **nombre d'appels aux services Google** (chacun coûte de 0,05 à 0,3 s) se compte exactement, avec de faux services qui comptent. Pour ouvrir une page :

  | Page | Cache vide : avant → après | Cache plein : avant → après |
  |---|---|---|
  | Overview | 151 → 48 | 22 → 5 |
  | Gantt | 115 → 31 | 19 → 5 |
  | Structure | 101 → 26 | 18 → 5 |
  | Ressources | 89 → 24 | 18 → 5 |
  | Suivi | 140 → 35 | 24 → 5 |
  | Actualités | 99 → 26 | 22 → 5 |
  | Budget | 112 → 28 | 26 → 5 |
  | Compte | 71 → 26 | 15 → 5 |
  | Administration | 188 → 126 (hors cache de son contrôle d'installation) | 22 → 5 |
  | Copilote | 35 → 12 | 14 → 5 |

  Les changements : **une table se lit en un seul appel** (`getDataRange`) au lieu de quatre, sans relire toute la table pour une simple écriture ; **le cache est lu et écrit en groupe** (numéros de génération lus une fois, tables rangées en un seul appel en fin de requête par `flushCache_`, qui est annulé pour une table écrite entre-temps) ; **toutes les tables d'une page sont demandées au cache d'un coup dès le début**, exactement celles qu'elle lit (`PAGE_TABLES`, voir ci-dessous) ; **`repoGet` lit une table courante en entier** (une fois, rangée dans le cache) au lieu d'une ligne dans Sheets ; **l'identité de l'utilisateur est lue une fois par exécution** ; **l'adresse de l'application n'est revérifiée qu'une fois par heure** (propriété `PPM_WEBAPP_URL_AT`) ; **l'Overview précharge la carte Actualités** du projet affiché et **Compte précharge ses actions de réunion** : plus d'aller-retour du navigateur après l'ouverture (seule reste, sur Compte, la liste de suggestions de la fiche, chargée en fond).
- **Trois pistes à faible risque** (0.14.2, après le premier lot) :
  1. **Chaque page ne tire du cache que les tables qu'elle lit** (`PAGE_TABLES` donne la liste exacte de chaque page ; `tests/test_speed.js` vérifie qu'elle est exactement l'ensemble des tables lues à l'ouverture, ni plus, ni moins). Avant, toute page tirait les 17 tables courantes que d'autres pages avaient mises en cache. Volume tiré du cache à chaque ouverture, quand le cache contient les tables de toutes les pages (démo à un projet ; avec des données réelles, c'est proportionnel) : Copilote −82 %, Ressources −64 %, Actualités −61 %, Compte −60 %, Structure −53 %, Budget −51 %, Administration −25 %, Gantt −12 %, Suivi −6 %, Overview −2 % (ces deux-là lisent presque tout). Une table oubliée dans une liste ne casse rien : elle se lit à part (deux appels de plus), ce que le test signale.
  2. **Compte charge ses suggestions à la demande** : la liste des fonctions et organisations (jusqu'à 500 personnes lues puis transférées) ne se charge plus à l'ouverture, mais une seule fois, au premier contact avec ces deux champs.
  3. **Déclencheur facultatif `warmCache`** (posé par `A5_INSTALLER_DECLENCHEURS`, **à relancer pour l'obtenir**) : toutes les 5 minutes, en semaine de 6 h à 21 h (fuseau du script), il relit les tables courantes dans les feuilles et les range dans le cache en un seul appel, sous une nouvelle génération. La première page après une pause est alors servie comme avec un cache plein (5 appels au lieu de 24 à 48). Le cache vit désormais 6 minutes au lieu de 5, pour qu'il n'y ait pas de trou entre deux relectures ; avec le déclencheur, la donnée n'a jamais plus de 5 minutes de retard sur les feuilles (saisies AppSheet comprises). Ne lève jamais d'erreur (pas de courriel d'échec de Google) ; hors des heures de travail, il ne lit ni n'écrit rien. Les journaux volumineux (`ChangeEvent`, `AiLog`) sont volontairement exclus : Suivi et Administration les lisent à la demande. **Coût** : environ 40 appels par relecture (de l'ordre de 4 s), soit 180 relectures par jour ouvré, donc de l'ordre d'un quart d'heure par jour de votre quota de déclencheurs (90 minutes par jour pour un compte Gmail, 6 heures pour un Workspace). `A7` signale son absence comme une attention facultative.
- **Un budget d'appels protégé par des tests** (`tests/test_speed.js`) : 5 appels à chaud (budget 8), 55 à froid (Administration 140), lecture d'une table en un appel, rangement groupé du cache, table périmée jamais rangée après une écriture, identité et adresse mémorisées. Les quatre optimisations principales ont été retirées une à une pour vérifier que les tests les détectent.
- **`A7` mesure le temps réel** d'ouverture de chaque page dans votre Apps Script (« première ouverture → cache plein »), et signale une page de plus de 2,5 s à cache plein. **À lancer avant et après la mise à jour** pour comparer. (Ouvrir une page met à jour, au plus une fois par heure, l'adresse mémorisée de l'application, comme n'importe quelle ouverture.)
- **Limites** : l'écriture groupée du cache élargit un peu une fenêtre qui existait déjà (une lecture lancée juste avant une écriture peut ranger une table périmée, au plus 5 minutes) ; la lecture en un appel suppose que `getDataRange` se comporte comme dans mon faux Sheets (à vérifier dans votre Apps Script, par `A7` et `A8`). Pistes **non faites**, plus risquées : le service avancé Google Sheets pour lire toutes les tables en un seul appel (gros gain à froid, mais un nouveau service à activer et des valeurs à interpréter autrement), l'allègement du poids des pages (60 à 125 Ko, par minification), et une page unique sans rechargement entre les vues, qui supprimerait le rendu serveur à chaque navigation mais refondrait toute la navigation.

## Versions B et C (0.14.1) : OBS en mosaïque, WBS du programme, équipes en organigramme, vues programme

- **OBS : mosaïque et centrage.** Les personnes d'une boîte de rôle (Program Leader, Domain Program Leader, Chef de projet, Membre affecté…) se rangent en colonnes au lieu d'une pile : 1 colonne jusqu'à 3 personnes, puis 2 (jusqu'à 8), 3 (jusqu'à 15) et 4 colonnes ; la boîte s'élargit pour ses colonnes (une boîte à 27 personnes : 4 colonnes sur 7 rangées, 460 pixels de haut au lieu de plus de 1 500). Le schéma est centré dans la largeur de la page quand il est plus étroit ; à l'ouverture il s'ajuste à la largeur tant que le zoom reste au moins 0,5. Les boîtes d'équipes restent en pile. En vue programme, tous les projets restent côte à côte.
- **WBS du programme** : choisir « Programme X (tous les projets) » dans la liste affiche le programme, ses projets et leurs workpackages (`wbs.tree` avec `programId` ; livrables et jalons repliés, mais comptés dans les synthèses). Lecture seule : aucun bouton d'ajout ; le détail d'une carte propose « Ouvrir le WBS du projet » (et y sélectionne le workpackage).
- **Ressources : 75 % / 25 %.** La liste des personnes prend 75 % de la largeur, les équipes 25 %. L'arbre des équipes est un organigramme : chaque équipe est une carte reliée à son parent par un tronc et un coude (équipe sans responsable signalée, équipe filtrante mise en évidence). « Statut » et « Accès » sont regroupés dans une colonne, et la colonne des boutons « Modifier / Retirer » reste visible quand le tableau défile (à 1 440 pixels il déborde encore d'une centaine de pixels).
- **Vues programme d'Actualités, de Suivi et de Budget** (droit `program.view` : Program Leader, Domain Program Leader, administrateur). Chaque page ajoute à sa liste « Programme X — tous les projets » pour ceux qui y ont droit (le catalogue renvoie `program_view`). La vue montre un tableau consolidé, une ligne par projet et un total ; un clic sur un projet l'ouvre. Actualités : réunions des 30 jours, actions ouvertes, en retard, contestées, réunions à classer, synthèse du jour, plus les réunions récentes et les actions ouvertes de tous les projets. Suivi : baseline active, éléments en dérive, pire glissement, fin du projet, changements à valider, demandes de baseline. Budget : budget interne et externe, engagé, reçu, PO à faire, reste externe, situation. **Rien n'est recalculé** : `news.program`, `suivi.program` et `budget.program` (`49_Program.gs`) reprennent `news.get`, `baselines.diff`, `changes.feed` et `budget.balance` projet par projet, donc la vue du programme ne peut pas contredire celle d'un projet. Composant commun `CommonProgram.html` (`ppm.table`, `ppm.programView`) ; en vue programme, les zones du projet sont masquées par la classe `in-program` de la page et une règle de style, jamais par l'attribut `hidden` (la page gère le sien : une réponse tardive d'un projet ne peut pas réafficher ses zones).
- **Démo** : NAC-2, NAC-3 et NAC-4 ont maintenant des réunions et des actions, un budget (forfaits et jours), des commandes (dont une terminée pour NAC-4) et NAC-4 une baseline ; une étape de plus (18 en tout). NAC-4, clos, reste « sain ».
- **En attente (mis de côté à votre demande)** : la démo demande 6 ou 7 lancements d'`A2_SEED_DEMO` chez vous, ce qui est inutilement long (≈ 690 écritures, une par une). À accélérer plus tard, par exemple en écrivant par lots ; l'étape de données supplémentaires de la 0.14.1 l'allonge un peu. Non commencé.
- **Limites** : vu seulement dans un aperçu et dans les essais, pas dans votre Apps Script. L'OBS du programme complet est très large (≈ 9 500 pixels avec NAC) : il s'ouvre centré sur le Program Leader et se parcourt horizontalement ; « Ajuster » le fait tenir mais devient illisible. La vue programme d'un projet sans droit (budget par exemple) affiche « Accès restreint » pour ce projet.

## Version A (0.14.0) : ajout toujours possible, livrables par personne, pages en grille

- **WBS : trois boutons d'ajout toujours dans la barre** (« Ajouter un workpackage », « un livrable », « un jalon »), sans rien sélectionner d'abord. Le formulaire de création propose « Rattaché à » (le projet ou n'importe quel workpackage, sous-workpackages compris) ; si un workpackage est sélectionné, il est proposé d'office pour un livrable ou un jalon ; un workpackage se crée à la racine sauf choix contraire, et seuls les workpackages de premier niveau peuvent être parents. Réservés au pilotage du projet, comme avant. Les boutons du panneau de détail restent.
- **Ressources : colonne « Livrables »** : pour chaque personne, le nombre de livrables et de jalons dont elle est responsable (dans le projet choisi, sinon dans tous), et le nombre de ceux auxquels elle **contribue** sans en être responsable (éléments des workpackages où elle a un rôle de responsable ou de membre encore actif). Le total est mis en avant (`ressources.get` : `deliverables`, `milestones`, `contributes`).
- **Compte, Budget et Administration en grille responsive** (`.zones` / `.cell` dans `Style.html`) : chaque zone est une carte comme dans l'Overview ; les cartes se réagencent selon la largeur (`--cell-min` : largeur minimale d'une carte, `--max-cols` : nombre maximal de colonnes, pour ne jamais laisser de colonne vide sur un grand écran) ; les gros tableaux (`.wide`) prennent toute la largeur ; une carte dont le panneau est masqué disparaît. Administration : les réglages passent sur toute la largeur, leurs groupes de champs en colonnes. Budget : bilan et achats ne se placent côte à côte qu'à partir de 1 700 pixels environ, pour ne pas rogner les tableaux.
- **Démo** : des contributeurs (membres affectés aux workpackages) pour NAC-2, NAC-3 et NAC-4, en plus de NAC-1.

## Textes protégés dans les feuilles, démo réparable (0.13.2)

- **Défaut corrigé, constaté dans le vrai Apps Script** : Google Sheets interprète ce que l'outil écrit comme une saisie au clavier. Un code de workpackage « 1 » devenait le nombre 1 (et ne se retrouvait plus : la démo s'arrêtait à l'étape 4 sur « workpackage introuvable »), « 1.1 » devenait 1,1, « 2.10 » devenait 2,1 (donc **« 2.10 » et « 2.1 » se confondaient**), « TRUE » un booléen, « 2026-11 » une date, et un texte commençant par « = » une **formule exécutée** (injection). Ce défaut touchait aussi tout WBS saisi à la main.
- **Correction, au seul point d'écriture** (`10_Repository.gs`, `sheetTableOn_`) : dans les colonnes de texte, un texte à risque est écrit avec une apostrophe au début, que Sheets ne conserve pas ; à la lecture, un nombre ou un booléen trouvé dans une colonne de texte (cellule écrite avant la correction) redevient du texte. Les colonnes de nombres, de booléens, de dates et d'horodatages (`SHEET_PARSED_COLS`) gardent leur interprétation. Le zéro perdu de « 2.10 » dans une ancienne cellule ne peut pas se retrouver.
- **Pourquoi les tests ne l'avaient pas vu** : le banc d'essai utilise des tables en mémoire, qui ne passent pas par la couche d'écriture réelle. Un **faux Google Sheets** (`tests/fake_sheets.js`) reproduit maintenant les conversions de Google ; `tests/test_sheets_layer.js` y écrit des textes à risque, joue **toute la démo** sur cette couche et la compare table par table à la version en mémoire (identique, sauf le hachage de `_Snapshot`).
- **`A8_VERIFIER_ECRITURE`** : le seul test qui écrit. Dans une feuille TEMPORAIRE du classeur Données (supprimée à la fin, même en cas d'erreur), il écrit 25 textes à risque avec la vraie couche, les relit et compare, et signale une colonne `wbs_code` réglée au format « Texte brut » (l'apostrophe y serait conservée). C'est la vérification avec le vrai Sheets des hypothèses du faux : **à lancer après la mise à jour**.
- **Démo réparable** : `A6_EFFACER_DEMO` (ex-`A6_EFFACER_ANCIENNE_DEMO`) efface maintenant l'ancienne démo (programme DEMO) **et** la courante (NAC) : programmes, projets, découpage, planning, budget, achats (y compris la commande au CPN inexistant), réunions, actions, synthèses, équipes et personnes fictives ; l'administrateur rangé dans une équipe fictive en est détaché ; la reprise de A2 est remise à zéro. A2 annonce désormais en toutes lettres qu'une démo en cours est **incomplète** tant que « Démo complète » n'apparaît pas, relit la base à la fin (« Relu dans la base : 4 projets, … livrables et jalons… ») et refuse de dire « complète » si un projet n'a aucun livrable. `A7` signale une démo interrompue ou vide.

## Page Copilote : synthèse, suggestions, simulation, questions (0.15.0)

La page Copilote retrouve ses fonctions (elles n'avaient plus d'écran depuis la 0.13.0, qui ne gardait que la connexion de la clé). **Plus d'onglets** : les zones s'affichent ensemble, comme sur Compte et Budget. Un sélecteur de projet en haut ; le projet suit dans la barre du haut.

| Zone | Ce qu'elle fait | Besoin d'IA |
|---|---|---|
| **Synthèse du projet** | cartes et phrases calculées par l'outil (avancement, fin du plan, écart à la baseline, retards, alertes), jalons des 90 jours, échéances des 14 jours, signaux faibles | non ; le bouton de rédaction (« Rédiger la synthèse ») demande le mode texte à coller ou Gemini |
| **Suggestions du moteur de règles** | constats en attente à accepter ou ignorer (chef de projet, DPL, PL), décisions récentes, taux d'acceptation | non |
| **Simulation « et si… »** | décaler un livrable ou un jalon : fin du plan, effet domino, jalons menacés, autres projets touchés ; rien n'est enregistré | non ; « Expliquer » demande le mode texte à coller ou Gemini |
| **Poser une question** | question libre sur le projet | oui |
| **Connexion à Gemini** | la clé personnelle (inchangée depuis la 0.13.0) | — |

**Trois modes**, choisis par un administrateur dans **Administration › Réglages › Copilote IA** (la propriété `PPM_AI_MODE`) :
- **Désactivé** (défaut) : synthèse chiffrée, suggestions et simulation fonctionnent ; les zones « questions » et les boutons d'IA expliquent comment l'activer.
- **Texte à coller dans Gemini** : **le mode pour commencer, aucune clé n'est nécessaire.** L'outil prépare un texte (consignes, faits chiffrés, question) ; on le copie (« Copier le texte »), on ouvre Gemini (« Ouvrir Gemini »), on le colle, et on relit la réponse avant de l'utiliser. Rien ne part automatiquement ; l'outil ne reçoit pas la réponse.
- **Gemini : clé personnelle de chaque compte** (mode `api`) : chaque personne connecte **sa propre clé** (zone « Connexion à Gemini » de la même page) ; l'outil appelle l'API avec **la clé de la personne qui fait la demande**, jamais celle d'une autre, et affiche la réponse, avec les chiffres absents des données signalés, les données consultées et un avis « Utile / Pas utile ». Quota quotidien de l'outil par personne (30 par défaut), en plus de celui que Google applique à la clé. **À n'activer qu'avec l'accord de la DSI.**
  - **Une personne sans clé n'est jamais bloquée** : ses demandes préparent le texte à coller (comme en mode manuel), sans appel à Google ni décompte du quota ; la page l'indique (badge, note de la zone de la clé, bouton « Connecter ma clé » qui mène à la connexion). Dès qu'elle enregistre sa clé, la page passe en direct sans rechargement ; si elle la supprime, elle revient au texte à coller.
  - **Strictement personnelle** (0.15.0) : la clé de la personne, ou rien. **Il n'y a plus de clé commune de l'administrateur** : ni champ dans Administration, ni propriété utilisée, ni secours ; une personne sans clé passe par le texte à coller. L'ancienne propriété `PPM_GEMINI_API_KEY`, si elle traîne encore, **n'est jamais utilisée** et est **supprimée** par `A1_INSTALLER_PPM` (qui le dit) et par le traitement de nuit ; saisir une clé commune par l'API d'administration est refusé. La clé n'apparaît jamais dans une réponse, un journal ni un message d'erreur (on ne montre que ses quatre derniers caractères).
  - **Le modèle est retenu à l'enregistrement de la clé** (choisi chez Google parmi ceux que la clé permet) : plus d'appel réseau de plus à chaque demande. Si Google retire ce modèle, il est oublié et un autre est choisi à la demande suivante ; l'administrateur peut aussi en fixer un (Administration › Copilote IA).
  - **Si Google refuse la clé** (invalide, révoquée), l'erreur est dite clairement (« Google refuse votre clé Gemini… Reconnectez-la dans la zone Connexion à Gemini ») ; quota de Google atteint : message dédié ; une demande en échec n'est ni décomptée ni journalisée.
Le copilote doit d'abord être activé (**Administration › Réglages › Activer le Copilote**) ; le choix du mode est dans **Administration › Réglages › Copilote IA** (libellés : « Désactivé », « Texte à coller dans Gemini », « Gemini : clé personnelle de chaque compte »). L'IA ne reçoit ni montants, ni taux, ni adresses, ne lit que par des fonctions en lecture seule et n'écrit jamais ; chaque échange est journalisé (`AiLog`). La zone de la clé dit, selon le mode, si la clé sert ou non.

Comme les autres pages, elle reçoit son premier écran avec la page (statut, synthèse, suggestions) ; la **simulation ne charge le planning qu'au clic** sur « Commencer une simulation ». Non vérifié avec un vrai compte Google ni un vrai appel à Gemini : les essais utilisent un faux modèle.

## Copilote : la clé Gemini de chaque personne (0.13.0)

Le copilote se réactive d'une case à cocher : **Administration → Réglages → Copilote → « Activer le Copilote »** (tracé dans le journal des réglages ; il n'est plus nécessaire de toucher aux propriétés du script). Le lien « Copilote » apparaît alors dans la barre du haut après rechargement.

- **La page Copilote ne fait, pour l'instant, qu'une chose : connecter la clé Gemini de la personne.** Un gros bouton ouvre **directement** la page de Google où l'on crée la clé (`https://aistudio.google.com/apikey`, le lien officiel de la documentation de Google) ; trois gestes (ouvrir ; « Créer une clé API » puis « Copier » ; revenir « Coller » puis « Enregistrer et tester ») ; un bouton « Coller » qui lit le presse-papiers ; une aide si la création est bloquée par l'entreprise, avec **un message prêt à envoyer au support** ; un avertissement sur l'usage des données.
- **Stockage et confidentialité** : la clé est rangée dans une propriété **privée** du script, sous un nom dérivé de l'adresse par une empreinte SHA-256 (l'adresse n'y apparaît pas), **jamais dans une feuille** que l'équipe peut ouvrir. Elle n'est **jamais renvoyée** à une page ni écrite dans un journal : on ne montre que ses quatre derniers caractères. Elle ne sert qu'aux demandes de la personne qui l'a enregistrée, jamais à celles d'une autre. Un test vérifie que la clé n'apparaît ni dans les feuilles, ni dans le journal des changements, ni dans les réglages, ni dans le journal des échanges.
- **Vérifiée avant d'être gardée** : l'outil interroge Google (liste des modèles, clé envoyée dans l'en-tête `x-goog-api-key`, jamais dans l'adresse). Une clé que Google refuse n'est pas enregistrée, avec un message simple ; une panne ou un quota de Google n'empêche pas l'enregistrement mais est signalé. « Tester ma clé » refait la vérification en trois étapes lisibles (clé acceptée, modèle choisi, petite question à Gemini).
- **Le modèle n'est plus figé** : il se choisit dans la liste que Google renvoie pour la clé (l'alias `gemini-flash-latest` s'il existe, sinon le « flash » le plus récent, versions comparées par rangs : 3.10 > 3.9 ; jamais un modèle d'image, de voix ou d'embeddings). Le nom de modèle réglé par l'administrateur reste prioritaire.
- **Nouvelle autorisation Google** : `script.external_request` (appels vers Google), absente jusqu'ici : **réautoriser l'outil** (exécuter `A1_INSTALLER_PPM`) après la mise à jour. Un test compare désormais chaque service Google utilisé dans le code avec les autorisations du manifeste (et signale celles demandées pour rien) ; `A7_TESTER_DANS_APPS_SCRIPT` vérifie que Google répond.
- **Avant d'activer, à valider avec la DSI** (conditions de Google) : avec une clé gratuite (Google AI Studio et quota gratuit de l'API), Google peut utiliser le contenu envoyé et les réponses pour améliorer ses produits, et des personnes peuvent les relire ; avec un service payant, non. Les comptes professionnels peuvent aussi se voir interdire la création de clés par leur administrateur. Les anciennes clés « standard » sans restriction sont refusées par Google : il faut en créer une nouvelle.
- **Limites** : ni la création d'une clé, ni l'appel à Gemini n'ont été essayés avec un vrai compte Google (faux Google dans les tests) ; les synthèses, simulations, questions et suggestions du copilote ne sont plus proposées sur la page (le code serveur existe toujours) : elles reviendront une fois la connexion éprouvée.

## Fil d'actualités du projet (0.12.0, phase 1 de la spécification « step 1 et 2 »)

Une page **Actualités** (`?view=actualites`, lien dans la barre du haut) rassemble ce qui s'est dit en réunion. Visible des membres du projet (toute personne qui y a un rôle, et les administrateurs). Aucune IA n'est appelée.

- **A. Saisie manuelle** : le chef de projet colle des notes Gemini ou un compte rendu (ou le lien d'un Google Doc, lu avec le compte de l'outil). L'outil en tire un résumé, les décisions et les actions. Un même compte rendu n'est jamais ajouté deux fois.
- **D. Actions** : lues sans IA dans les « prochaines étapes » nominatives (`[Nom] action : avant le 30/10`, `Nom : action pour le 12 novembre`, `action (Nom)`) ou dans les lignes `Action : texte — Nom — date` et `Décision : texte`. Le nom est reconnu parmi les membres du projet sans ambiguïté ; sinon l'action reste « sans responsable » et le chef de projet la complète (personne, échéance, livrable). Chaque personne accepte, conteste ou déclare faite l'action qui lui est confiée (page Actualités ou **Mon compte → Mes actions**). Une contestation prévient le chef de projet par mail. Les actions en attente et celles qui arrivent à échéance figurent dans le récapitulatif du matin.
- **E. Repères** : **n'interviennent plus dans la collecte depuis la 0.21.2** (le réglage existe encore mais ne sert plus) ; case « Activer la collecte automatique ».
- **F. Collecteur par agenda de projet (0.21.2)** : chaque projet a **son agenda Google**, créé par le bouton « Créer l'agenda du projet » (réglages du fil, chef de projet) au nom du compte qui exécute l'outil et rendu **modifiable par tout le domaine** (0.21.3 : sinon personne d'autre que son créateur ne peut y affecter une réunion ; bouton « Autoriser tout le domaine » pour les agendas existants, `news.calendar.share`), ou rattaché à la main si l'on a déjà un agenda (`news.calendar.create`, `news.calendar.set`). Les personnes **invitent l'adresse de l'agenda du projet** à leurs réunions, comme un participant. Les déclencheurs, à **1 h et 13 h** (`A5_INSTALLER_DECLENCHEURS`, fonction `newsCollectRun`), **lisent les agendas des projets** (jamais l'agenda personnel de l'administrateur), depuis la dernière passe : **toute réunion de l'agenda d'un projet est celle de ce projet**, sans repère de titre et sans que l'administrateur soit invité. Le **projet sans agenda n'est pas lu** ; l'agenda illisible d'un projet est signalé et n'arrête pas les autres (la fin de passe n'est alors pas mémorisée). Une réunion qui invite les agendas de deux projets compte pour les deux (identifiant unique par projet). La liste **« à trier »** reste pour les réunions déjà présentes. Les pièces jointes de l'invitation (https seulement, dix au plus) sont conservées sur la réunion. Les **événements privés ou confidentiels ne sont jamais lus**, ni les annulés. Les notes jointes (Google Doc dont le titre évoque « Notes », « Gemini », « compte rendu », « CR », « minutes », « MoM ») sont lues et analysées. La passe est reprenable (150 secondes au plus) et ne crée jamais deux fois la même réunion. **Non essayé avec de vrais agendas Google** : à vérifier — l'invitation d'un agenda secondaire doit apparaître dans la liste de ses événements, et le partage au domaine doit réussir.
- **B. Journal du projet** : un Google Doc tenu à jour par l'outil (fiche du projet, puis les réunions de la plus récente à la plus ancienne), créé dans le dossier Drive du projet quand il existe. Mis à jour par la collecte quand il y a du nouveau, ou à la demande (bouton). À joindre à Gemini avec le prompt du jour.
- **C. Synthèse du matin** : la synthèse est rédigée par **Gemini**. Bouton « Copier le prompt du jour » (cinq sections : décisions, dates qui bougent, risques, blocages, actions ; le rappel des réunions de la période ; le lien du journal du projet à joindre ; le **logo du jour**) à coller dans Gemini ; bouton « Publier les actualités » : l'outil vérifie le format (au moins trois des cinq sections), publie, et prévient par mail les membres qui peuvent lire les comptes rendus. Une seule synthèse par jour et par projet (la seconde remplace la première).
- **Logo du jour** (0.16.3) : le prompt demande à Gemini de commencer la synthèse par **un logo (un émoji) qui évoque le mieux son sujet principal**, à choisir dans la liste des logos **libres** du catalogue (132 ; aucun n'a servi pour ce projet ces 100 derniers jours), avec un logo par défaut si aucun ne convient. Le logo ne peut pas être tiré par l'outil (la synthèse n'existe pas encore quand il fabrique le prompt) : c'est Gemini qui le choisit en connaissant le contenu. À la publication, l'outil **relit le logo qui ouvre le texte** et le mémorise, quel qu'il soit (un émoji hors catalogue est accepté ; « ✈ » et « ✈️ » sont le même logo) ; s'il a déjà servi dans les 100 jours, c'est accepté mais **signalé avec la date** ; sans logo en tête, rien n'est mémorisé. Il s'affiche en tête de la synthèse.
- **La synthèse précédente reste** (0.16.3) : tant qu'aucune nouvelle synthèse n'est publiée, la dernière reste affichée sur la page (avec « pas de nouvelle depuis N jours »), dans l'Overview et dans le **récapitulatif de 7 h** (daté : « dernière synthèse publiée : le JJ/MM, pas de nouvelle depuis »), complétée des **réunions tenues depuis** sa date. Jusqu'en 0.16.2, le récapitulatif ne la gardait qu'un jour et retombait sur le journal brut dès le lendemain d'un oubli. Seule la synthèse du **même jour** est remplacée par une nouvelle publication ; les autres restent dans l'historique. Le **journal brut** des réunions ne sert plus que tant qu'**aucune** synthèse n'a jamais été publiée pour le projet. *Écart avec la spécification : elle prévoyait un mail de repli à 9 h ; il passe dans le récapitulatif de 7 h déjà existant.*
- **Nouveau droit de Google** : l'outil lit et écrit des Google Docs (notes jointes, journal), d'où l'autorisation `documents` ajoutée au manifeste : **réautoriser l'outil** (exécuter une fonction depuis l'éditeur) après la mise à jour, et la faire valider par la sécurité informatique.
- **Données** : tables `Meeting`, `NewsAction`, `NewsDigest` ; colonnes `news_on`, `news_keywords`, `news_journal_id` du projet ; propriétés `PPM_NEWS_LAST` (fin de la dernière collecte) et `PPM_LAST_NEWS` (son résultat). Droits `news.add` et `news.manage` : PL, DPL, CP. Fonctions de calcul pures, testées sans service Google : `newsFindDate_`, `newsParseNotes_`, `newsParseActionLine_`, `newsMatchProject_`, `newsValidateDigest_`, `newsPrompt_`, `newsJournalLines_` ; l'agenda et les Docs passent par un adaptateur remplaçable (`NEWS_ADAPTER`).
- **Limites** : le collecteur et la lecture des Google Docs n'ont été essayés qu'avec un faux agenda ; l'analyse des notes repose sur la forme habituelle des notes Gemini en français, à confirmer sur un exemple réel ; pas encore de lecture des agendas des autres membres (accord de chacun et de la sécurité requis), ni de bouton « ne pas publier » par réunion.

## Pages sans onglets, OBS/WBS, copilote en suspens (0.11.0)

- **Plus aucun onglet** : chaque rubrique est une zone de la page, avec son titre, et toutes s'affichent ensemble (une zone dont on n'a pas le droit n'apparaît pas). Pages concernées : **Budget** (bilan par CPN, achats, budget par livrable), **Suivi** (écarts, changements à valider, baselines, agenda et Drive), **Mon compte** (fiche, notifications, affichage), **Administration** (réglages, santé, jours fériés, journaux) et **OBS/WBS**. Les données de toutes les zones sont préparées avec la page. Les pages restent séparées entre elles ; le menu ▾ de la barre du haut est retiré.
- **OBS/WBS** (nouveau nom de la page Structure) : l'organisation au-dessus du découpage, chacun avec sa barre d'outils, son panneau de détail et ses attributs affichés ; le sélecteur de projet ou de programme est partagé. Avec un programme choisi, le découpage demande de choisir un projet. Modifier une personne, un rôle ou une équipe recharge aussi le découpage (il affiche l'organisation de chaque responsable).
- **Ressources à positionner** : une personne créée dans Ressources n'a aucun rôle ; elle apparaît dans une zone dédiée de l'organisation (par rôles comme par équipes). Un clic sur sa pastille, puis « Positionner dans l'organigramme », ouvre l'attribution d'un rôle avec la personne et le périmètre déjà choisis. Dans Ressources, elle porte un repère « À positionner dans l'OBS ».
- **Copilote en suspens** : lien, page, réglages, santé, journaux et demandes à l'IA sont masqués ou refusés tant que la propriété `PPM_COPILOT` ne vaut pas `oui` ; rien n'est supprimé. Raison : pas de connexion automatique possible avec le compte Gemini de chaque personne (l'accès par programme passe par une clé ou Vertex AI, facturés à un projet Google Cloud).
- **Domaines autorisés** réglables dans Administration (Réglages) : au plus cinq, séparés par une virgule, sans pouvoir retirer le sien. (Annoncé à tort comme disponible en 0.10.0 : le champ n'existait pas à l'écran.)

## Overview, Ressources, charte et accès (0.10.0)

**Charte graphique** : reprise de la diapositive Airbus fournie (dégradé marine → bleu `#00205B` / `#00377A` / `#0085CA`, accent `#5FB4E5`, orange `#E8820C` réservé aux mises en garde, police Inter, libellés en capitales espacées, cartes à liseré bleu, pastilles numérotées). Les jetons sont dans `src/Style.html` ; thème nuit conservé.

**Overview projet** (`?view=overview`, page d'accueil par défaut) : créer un projet (code, nom, programme, chef de projet, dates, CPN), le renommer, et lire en un coup d'œil trois indicateurs, chacun *Maîtrisé*, en *Vigilance*, en *Alerte* ou *Non renseigné* ; le verdict global reprend le pire des trois.
- **Délais** : éléments en retard, dépendances non respectées, glissement de la fin du plan sur la baseline (alerte au-delà de 5 jours ouvrés), fin du plan face à la fin visée, avancement réel face à l'avancement attendu (alerte à 15 points d'écart).
- **Qualité** : *mesure de maîtrise*, faute de mesure de qualité propre : risques ouverts (élevé à partir de 15, critique à partir de 20), traitements en retard, jalons menacés, signaux faibles, livrables sans responsable. Registre des risques vide : non renseigné.
- **Coût** : PO engagées face au budget externe de chaque CPN (vigilance à 85 %, alerte au dépassement), GR en retard. Les montants ne s'affichent qu'avec le droit budget ; les autres voient le niveau et le pourcentage.

**Ressources** (`?view=ressources`) : un seul écran pour les personnes (créer, modifier, retirer), les équipes, le **rôle dans le projet** (chef de projet, membre, aucun : l'ancien rôle de projet est terminé et le chef de projet du projet suit) (plus aucun taux journalier depuis 0.17.1 : le budget se saisit par équipe, page Budget). Chaque équipe a un **pays**, qui sert à convertir un montant en jours. La colonne **Accès** dit si la personne peut se connecter (adresse dans un domaine autorisé), est hors domaine ou n'a pas d'adresse.

**Projet courant** : il suit d'une page à l'autre dans la barre du haut (Overview, Ressources et Budget s'ouvrent sur le même projet que celui qu'on regarde). Le menu d'onglets ▾ introduit en 0.10.0 a disparu en 0.11.0 : voir « Pages sans onglets ».

**Mails** : tous les objets commencent par `[PPM✴️]` (`mailSubject_`, un test refuse tout envoi qui le contournerait).

**Accès par domaine** : `PPM_DOMAIN` accepte plusieurs domaines séparés par une virgule (réglables dans Administration → Réglages, sans pouvoir retirer le sien). Un refus indique le compte détecté et la marche à suivre. En cas de doute, exécuter `A4_DIAGNOSTIC_ACCES` depuis l'éditeur Apps Script : il montre le compte qui exécute, le compte détecté et les domaines autorisés.

## Rappels avant livraison (0.9.1)

Pour chaque livrable non terminé qui a un responsable et une date de livraison, l'outil ajoute **un rappel dans l'agenda du projet, daté N jours ouvrés avant la livraison, avec le responsable invité** : il apparaît dans le Google Agenda du responsable (« Rappel livraison · P1 · Calcul »). N vaut **10 par défaut** et se règle de deux façons : par l'administrateur (Administration → Réglages, délai par défaut et interrupteur général) et par chacun (Mon compte → Notifications : son propre délai, ou désinscription).

- Le rappel suit le livrable : **livraison décalée, responsable changé ou retiré, livrable terminé** (avancement à 100 %) l'adaptent ou le retirent aussitôt ; le traitement de nuit rattrape le reste, y compris un changement de délai.
- Les jours fériés du calendrier du projet comptent dans le décompte.
- Un rappel déjà créé est **conservé** quand sa date passe ; on n'en crée pas de nouveau pour une date déjà passée (un livrable créé à six jours de sa livraison n'a pas de rappel à dix jours).
- Il faut que le projet ait son agenda (page Suivi → Agenda et Drive). Aucune invitation par mail n'est envoyée.
- **Ce n'est pas une « tâche Google »** : l'outil s'exécute sous le compte du propriétaire, et l'API des tâches n'écrit que dans les listes du compte qui l'exécute, jamais dans celles d'un autre utilisateur. Le rappel est donc un événement de l'agenda, sans case à cocher.

## Budget, CPN et commandes d'achat (0.9.0)

Page **Budget** (`?view=budget`, visible des personnes internes nommées dans une équipe).

**CPN.** Le CPN est le code financier d'un projet, avec sa « désignation ». Un workpackage de premier niveau, le **sous-projet**, peut porter le sien (champs du formulaire de modification dans la page Structure). **Un CPN ne couvre qu'un seul projet**, au maximum ; le même CPN peut en revanche figurer sur un projet et sur ses propres sous-projets. Poser ou changer un CPN demande le rôle de chef de projet, DPL ou Program Leader ; un CPN qui porte des PO ne se retire ni ne se change. **Les analyses budgétaires se font par CPN** : un livrable relève du CPN de son premier workpackage ancêtre qui en porte un, à défaut de celui du projet.

**Budget** (zone « Décomposition du Budget » : bouton € d'un livrable, fenêtre « Coût du livrable »). Une ligne relie un livrable à **une équipe** (sa part, en montant libre ; l'équivalent en jours est un calcul) ou à **une ressource externe** (un forfait) ; il n'y a plus aucun taux journalier. L'étalement se calcule seul (part d'équipe : au prorata des jours ouvrés de chaque mois ; forfait : en totalité le mois de la livraison), suit les dates du livrable, et peut être fixé à la main (la somme doit égaler le montant). Un livrable n'a qu'un exercice : celui de sa première part, ou celui auquel on le rattache. Un responsable de workpackage ne voit et n'édite que le budget de son périmètre.

**Commandes d'achat (PO).** Une PO se passe auprès d'une **ressource externe** ; son **numéro est saisi à la main** (celui de Click and Buy) et doit être unique. Elle porte un **CPN saisi à la main** : s'il correspond à un projet de l'outil (ou à l'un de ses sous-projets), le bilan budgétaire de ce projet en est impacté ; sinon la PO est enregistrée, sans effet sur aucun budget (elle apparaît dans « Mes PO hors périmètre de l'outil »).

- **Statuts** : *À faire* (prévisionnel, rien d'engagé), *Lancée* (engagée), *GR* (good receipt : prestation réceptionnée), *Terminée* (soldée). **Engagé = Lancée + GR + Terminée.**
- **Engagement en une fois** : la PO est engagée en totalité à sa date de lancement, **sans étalement** (dans la vue par mois, elle compte le mois du lancement). Sa période d'activité est indicative.
- **Répartition par livrable en montants réglables** : leur somme doit égaler le montant de la PO. Elle se compare au budget externe (forfait) de chaque livrable ; un dépassement, un livrable sans budget externe ou d'un autre CPN sont signalés sur la PO.
- **Date de GR attendue** (obligatoire tant que la PO est à faire ou lancée) : à l'approche (7 jours), puis au-delà, un rappel apparaît dans le **récapitulatif quotidien du responsable de la GR** (par défaut l'auteur de la PO) et un constat (`PO_GR_SOON`, `PO_GR_LATE`) remonte au pilotage. Autres constats : `PO_TODO_LATE` (PO à faire alors que l'activité a commencé), `PO_OVERRUN` (engagé supérieur au budget externe du CPN), `PO_UNBUDGETED`. **Aucun montant** dans les constats ni dans les mails.
- **Qui** : toute personne **interne** nommée dans l'équipe du projet (un rôle sur le projet, au-dessus, ou sur l'un de ses workpackages) crée et modifie les PO de ce projet, quel que soit son rôle ; un externe, même nommé, ne le peut pas. Une PO se supprime par son auteur ou par le pilotage du projet ; la suppression est tracée.

Le **bilan par CPN** met en regard, pour chaque CPN : budget interne, budget externe, PO à faire, engagé, réceptionné, soldé et reste sur le budget externe.

Pas encore : le réalisé (import d'actuals) et la valeur acquise (EVM), prochaine version.

## Dépendances, rôles, personnes et équipes (0.8.0)

Depuis la page **WBS** (anciennement OBS/WBS), sans AppSheet :

- **Dépendances** : la carte d'un livrable ou d'un jalon liste ses prédécesseurs et ses successeurs, avec le type de lien (fin → début, début → début, fin → fin, début → fin) et le décalage en jours ouvrés. On ajoute un lien avec un élément du projet ou d'un autre projet du même programme, on le retire d'un clic. Le serveur refuse un lien qui fermerait une boucle, un doublon, un lien d'un élément avec lui-même, et vérifie le droit d'écrire sur l'élément successeur.
- **Rôles** (organigramme par rôles) : sur la carte d'un rôle, « Ajouter une personne à ce rôle » et une croix pour retirer. Le bouton « Attribuer un rôle » de l'en-tête permet de choisir personne, périmètre et rôle. **On ne donne jamais un rôle plus élevé que le sien** sur le périmètre : la liste des rôles proposés s'adapte au périmètre choisi. Retirer un rôle le termine (il reste dans l'historique).
- **Personnes** : « Ajouter une personne » (nom, adresse, statut, pays, fonction, organisation, fournisseur, capacité, équipe) et « Modifier la fiche » pour le chef de projet, le DPL et le Program Leader ; chacun garde la modification de sa propre fonction et de sa propre organisation. « Retirer cette personne » annonce d'abord les conséquences : ses rôles se terminent, elle cesse de diriger une équipe, et ses livrables et workpackages redeviennent sans responsable (ils ressortent dans les constats). Impossible de retirer sa propre fiche.
- **Équipes** (organigramme par équipes) : créer une équipe ou une sous-équipe, la renommer, la rattacher, désigner son responsable, ajouter ou retirer des membres (une personne n'est que dans une équipe). Une équipe ne se supprime que vide, et jamais sous elle-même ni sous une de ses sous-équipes.

L'import d'un WBS depuis Google Sheets est abandonné (décision du propriétaire).

## Édition du WBS (0.7.0)

Dans la page **WBS** : cliquer une carte ouvre son détail ; selon vos droits, il propose **Ajouter** (sous-workpackage, livrable, jalon), **Modifier** et **Supprimer**, et une section **Rôles** (voir plus bas). Le bouton **Ajouter un workpackage**, en haut de page, crée un workpackage de premier niveau. Les boutons n'apparaissent que là où le serveur autorise l'action, selon le niveau de la personne : un Reader n'en voit aucun ; un Deliverable owner modifie son livrable ; un Sub-workpackage leader son sous-workpackage et ce qu'il contient ; un Workpackage leader son workpackage ; le chef de projet son projet ; le DPL, le Program Leader au-dessus.

Règles appliquées par le serveur (`41_Edit.gs`), donc aussi pour l'API :

- **Codes WBS** numérotés automatiquement (3, puis 3.1, 3.2…), uniques dans le projet ; un code saisi à la main est respecté. Déplacer un workpackage le renumérote, sauf si un code est imposé.
- **Deux niveaux** de workpackage au plus ; aucun rattachement à un autre projet ; un workpackage qui a des sous-niveaux ne peut pas devenir lui-même un sous-niveau.
- **Dates** contrôlées : la fin ne précède pas le début ; un jalon n'a qu'une date (début = fin) et une catégorie facultative (Revue, Client, Interne).
- **Déplacer** un élément ou un workpackage demande aussi le droit d'écrire à la destination.
- **Supprimer** : un workpackage non vide refuse la suppression, sauf confirmation explicite (« cascade ») qui emporte ses sous-workpackages et ses éléments. Supprimer un élément retire aussi ses liens de dépendance et ses exigences de jalon, pour ne rien laisser dans le vide. Rien n'est effacé pour de bon : les lignes sont marquées supprimées et la suppression reste dans le journal.
- L'avancement, le statut et le type d'un élément ne se modifient pas ici : l'avancement se déclare depuis le Planning.


## Mon compte et Administration (0.6.0)

**Mon compte** (`?view=compte`, icône de personne dans la bannière) : sa fiche (fonction et organisation modifiables ; le reste est géré par le chef de projet, le DPL ou le Program Leader), ses rôles en lecture seule, ses notifications (fréquence du récapitulatif, échéances dans son agenda, aperçu et envoi d'essai), son affichage (thème automatique, jour ou nuit ; page ouverte en cliquant sur « PPM »).

**Administration** (`?view=admin`, icône d'engrenage, visible des seuls administrateurs de `PPM_ADMINS`) :

- **Réglages** : administrateurs, **activation du copilote (case à cocher)**, mode du copilote, modèle, quota, adresses AppSheet et logo, dossier des projets. Tout est validé avant écriture et chaque changement est tracé dans le journal. L'administrateur ne saisit **aucune clé Gemini** (elles sont strictement personnelles) ; on ne peut pas se retirer soi-même des administrateurs ; le mode `api` n'exige ni clé commune ni modèle.
- **Santé** : vérification de l'installation (dont la version de chaque page), déclencheurs, résultat et durée de chaque étape de la dernière nuit, dernier récapitulatif, usage du copilote, quota de mails, volumes.
- **Jours fériés** : liste par pays et année, ajout d'années, ajustement par site (ponts, fermetures) ; les projets en tiennent compte aussitôt.
- **Journaux** : derniers changements de données et de réglages, échanges avec le copilote.

Ne se règlent toujours que dans l'éditeur Apps Script : le manifeste, les autorisations, le déploiement et les déclencheurs (`installTriggers`). Le créateur du projet est le premier administrateur : nommer un second administrateur depuis l'onglet Réglages évite que l'outil dépende d'une seule personne (décision H16).

## Performance (0.5.1)

Lire une feuille Google Sheets coûte plusieurs appels au serveur ; c'était la cause de 7 à 8 secondes d'attente sur le projet pilote. Trois mesures :

- **Cache des tables** (`CacheService`, 5 minutes au plus) : une table n'est relue dans Sheets que si elle a changé. Toute écriture du Core, et tout signal du bot AppSheet (`onRowChanged`), invalide la table concernée ; la réconciliation de nuit invalide tout. Une panne du cache ou une table trop grosse (plus d'environ 1,8 Mo) ne bloque rien : lecture directe.
- **Une lecture par table et par requête**, et les propriétés du script lues en une fois.
- **Premier écran préparé avec la page** (`preloadFor_`) : la page reçoit ses données au chargement, sans aller-retour supplémentaire. « Actualiser » interroge toujours le serveur.

Pour mesurer : ouvrir la console du navigateur (F12) ; chaque page y écrit « données préparées en … ms, page prête en … ms ». Le démarrage d'Apps Script (environ 1 seconde) est incompressible.

Limite : une saisie faite directement dans une feuille, sans passer par le Core ni par le bot AppSheet, n'apparaît qu'au plus tard 5 minutes plus tard.

## Limites connues

- Fériés : nationaux seulement. À compléter par site dans la table `HolidaySet` : Länder allemands, États indiens, fériés exceptionnels britanniques. Le lundi de Pentecôte est inclus pour la France ; le retirer si l'entreprise le travaille.
- Marges : calculées sur les dates saisies, par rapport à la fin prévue la plus tardive du périmètre. Un élément externe (autre projet) est une contrainte fixe.
- Page Structure : le WBS se lit projet par projet ; l'organisation par rôles se lit par programme ou par projet. Le texte des cartes est tronqué au-delà de leur largeur (le texte complet est dans l'info-bulle et dans le détail). Pas d'export en image pour l'instant.
- Fonction et organisation sont du texte libre (suggestions issues de l'existant) : « Alpha » et « alpha » sont deux valeurs.
- Le Gantt dessine toutes les dépendances comme des liens fin → début ; leur type (FS, SS, FF, SF) est bien pris en compte dans les calculs et la liste des écarts.
- Une attribution de rôle saisie dans AppSheet et non signalée par le bot n'est pas revérifiée par la réconciliation nocturne (l'auteur n'est pas connu à ce moment-là).
- Un Insight « Ignoré » bloque définitivement le même constat sur la même cible.
- Les mails qui répondent à une action (saisie AppSheet annulée, demande de baseline) partent aussitôt ; tout le reste est regroupé dans le récapitulatif du matin.
- Une baseline se fige depuis la page Suivi ou l'API, jamais en modifiant la ligne dans AppSheet (le Core annule ce type de modification).
- Écarts de budget : calculés dès maintenant, mais significatifs seulement quand le budget sera saisi (lot 3).
- Agenda : les événements portent la date de fin (échéance) ; une modification faite directement dans l'agenda est écrasée à la synchronisation suivante. Les suppressions d'éléments sont reportées dans l'agenda la nuit.
- Partages : l'agenda et le dossier sont partagés aux membres du projet, mais jamais retirés automatiquement à quelqu'un qui quitte le projet (à faire à la main). Un WP supprimé garde son dossier.
- Le récapitulatif n'est envoyé qu'aux adresses du domaine, les jours de semaine.
- Pas encore d'EVM ni d'import d'actuals (lot 3, en attente d'un exemple de fichier, H4).
- Copilote : **en suspens depuis 0.11.0** (réactivation : propriété `PPM_COPILOT = oui`). Sans décision sur H12, il fonctionne sans IA (mode `off`) ou en préparant des textes à coller dans Gemini (`manual`). Le mode `api` n'a été testé qu'avec un faux modèle.
- Simulation : elle mesure l'effet d'une hypothèse sur le plan tel qu'il est ; les dépendances déjà non respectées restent en l'état (elles sont signalées). Avancer un élément ne tire pas ses successeurs.
- Reste à faire au lot 4 : flash report COPIL dans Slides, relances ciblées, saisie assistée (livrables et risques depuis un texte), comptes rendus vers données, premier WBS, estimation assistée, dossier de revue de jalon, retour d'expérience. La proposition de mapping d'actuals viendra avec le lot 3.
