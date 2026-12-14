# État du projet (au 9 décembre 2026)

Résumé court, à lire en premier. Le journal détaillé de toutes les sessions est dans `docs/HISTORIQUE.md` (≈150 Ko : ne pas le lire en entier ; `grep -n "mot" docs/HISTORIQUE.md` ou `graphify query "…"`). Le graphe du code est dans `graphify-out/` (voir CLAUDE.md). À la fin d'un lot de travail : ajouter le détail dans `docs/HISTORIQUE.md` et ne mettre ici que le résumé.

## Où on en est
- 14 déc. : recherche de chaînes (tous appareils) , dans l'onglet TV (`src/livesearch.js` : champ en haut, liste chaînes puis « Programmes en cours » ; catégories devenues une puce de la rangée des groupes). La page Recherche ne cherche plus les chaînes (films et séries seulement). Vérifié en démo mobile Playwright seulement, pas sur appareil réel.
- 9 déc. (suite) : guide des programmes d'une chaîne (`src/guide.js` : clic droit / appui long / touche Menu) ; `network_security_config` Android ; synchronisation de la progression et des favoris **réactivée** (10 déc. : Worker `worker-sync/`, client `src/sync.js`, réglages « Synchroniser entre mes appareils » + « Nom de profil » dans Réglages ; secrets Cloudflare collés par l'utilisateur ; vérifiée le 10 déc. : PC → Pixel, reprise de lecture OK ; v1.0.288 ; variable de dépôt `SYNC_URL`).
- 9 déc. (découpage) : `src/app.js` 2826 → ~740 lignes ; les écrans sont dans `src/*.js` (`searchui`, `settingsui`, `touchui`, `playerpanels`, `heroui`, `detailui`, `playback`, `livetv`, `rows`, `channels`, `ui`, `icons`, `livetime`, `library`, `format`, `skip`, `dom`). Les anciennes variables de haut niveau sont les propriétés de `S` (`src/state.js` : `S.acct`, `S.cat`, `S.st`, `S.pv`…). Imports circulaires volontaires entre ces modules (jamais d'appel à l'évaluation). `PlayerActivity.java` : vues `Icon`, `Bar`, `Slider`, `Pick` sorties en fichiers propres (pas de compilation Java possible ici : à vérifier par Actions). Méthode de vérification utilisée : build + test de fumée Playwright en mode démo (`?demo=1&nointro=1`), bureau et mobile, paquet moderne et ancien, comparés à la version d'avant (identiques).
- 9 déc. (audit) : reprise automatique après coupure réseau/longue pause sur ExoPlayer, VLC, mpv (`--stream-lavf-o=reconnect`) et web (événement `online`) ; tests Vitest (`npm test`, `tests/core.test.js`) ; journal de diagnostic `src/log.js` (visible dans À propos) ; `check.yml` (tests + build hors `main`) ; Dependabot mensuel. Reste de l'audit non fait : découpage d'`app.js` / `PlayerActivity.java`, synchro de la progression entre appareils (KV Cloudflare), EPG, `network_security_config`, signature Windows.
- Dernière version publiée : **v1.0.284** (site GitHub Pages + APK `potimarrontv.apk` + `FluxSetup.exe`). `main` est la seule branche de travail.
- Fait récemment (4 au 6 déc.) : fiche film/série à ouverture simple (fondu image + dégradé ensemble, classe `bd-on`) ; bouton « Jouer l'épisode 1 · Saison 1 » (ou Reprendre / Continuer) sur les séries ; carte de mise à jour de taille stable ; APK renommé `potimarrontv.apk` (copie `flux.apk` conservée pour les anciennes installations, à retirer plus tard : étape « Copie de compatibilité » de `release.yml` + repli dans `src/update.js`) ; qualité « Auto » plafonnée à Full HD pour tous (`LIVE_CAP` dans `src/app.js`, 4K à choisir dans Réglages) ; lecteur Android TV façon Netflix pour films/séries (`tvVod`, icônes Épisodes / Remplir / Réglages, Réglages en colonnes plein écran) ; lecteur PC (mpv, `desktop/mpv-ui/potimarron.lua`) façon Netflix ; direct sur TV épuré (`tvLive` : haut/bas = chaîne, OK ou gauche/droite = trois icônes en bas).
- **Sous-titres OpenSubtitles : retirés** (« ça marche pas », cause non élucidée). Code récupérable : `git show 30c386b:src/subs.js` (commits b04622a à 30c386b). Acquis : recherche et `/download` marchent avec la clé seule (quota anonyme ~100/jour) ; l'API redirige (301) si les paramètres de requête ne sont pas triés alphabétiquement ; sur téléphone « Audio et sous-titres » est la boîte `langDlg` (`buildLangs`), pas `buildPanel`. Avant de relancer : afficher l'erreur réelle à l'écran. La clé de l'utilisateur a été publique quelques heures dans le dépôt (à régénérer côté OpenSubtitles) ; la variable de dépôt `OSUB_KEY` ne sert plus.
- Jamais vérifié sur appareil réel : lecteur TV Netflix (ergonomie télécommande), direct TV épuré, polices Windows (Segoe UI) du lecteur PC, touche Échap sous Windows (trace : `%APPDATA%\Potimarron TV\debug.log`), mise à jour automatique Windows, décodage de `spin.webm` sur petits boîtiers.

## Règles et pièges à retenir
- Un push sur `main` publie le site et les applications ; chaque commit porte `Notes: <phrase claire>` (visible dans « Nouveautés ») ou `Notes: -` (technique). Vérifier les deux exécutions (Pages + « Applications (Android et Windows) ») et le tag publié (`gh api repos/cocolegeek/iptv_max_homemade/releases/latest --jq .tag_name`).
- Dépôt public : aucune clé ni identifiant (exception : clé TMDB par défaut). Keystore Android et son mot de passe : secrets GitHub, que l'utilisateur colle.
- Cible web Chromium 53 : pas de `gap` flex, `inset`, `aspect-ratio`, `clamp`.
- Aperçu TV réel : workflow `.github/workflows/tv-preview.yml` (émulateur Android TV, script `.github/scripts/tv_preview.sh`), captures sur la branche `tv-preview-shots` ; se relance par un push sur ces deux chemins (workflow_dispatch refusé par le proxy).
- Réseau de la session : hôtes bloqués par défaut ; `update_environment` demande l'accord de l'utilisateur (déjà autorisés : `api.tvmaze.com`, `static.tvmaze.com`, `api.opensubtitles.com`, `www.opensubtitles.com`).
- Java/Gradle, Electron et mpv réel ne se vérifient que par GitHub Actions ou sur l'appareil ; Lua : syntaxe avec `pip install lupa`.
- Aperçus web : `?demo=1&nointro` (+ `demoupdate=…`) ; Playwright est préinstallé.
- Identifiants techniques `flux` (appId, `FluxSetup.exe`, `flux://`) : ne pas renommer.

## Backlog (à faire plus tard, proprement)
- **Chiffrement des identifiants** : mot de passe seul chiffré (Android Keystore, `safeStorage` d'Electron), vérification au retour et repli sur la saisie du mot de passe ; à tester sur appareil.
- **Découper le reste de `PlayerActivity.java`** (~2500 lignes d'état partagé) : seulement avec un test sur appareil.
- **Signature Windows** : refusée par l'utilisateur (payante).

## À faire / idées
1. Retirer la copie `flux.apk` quand toutes les installations ont migré.
2. Reprendre les sous-titres en ligne si l'utilisateur le redemande (voir ci-dessus).
3. Retours attendus de l'utilisateur sur le lecteur TV Netflix et le direct TV ; ajuster selon ses photos.
4. Décider si le dépôt reste public (en privé, mises à jour et site gratuit cessent ; alternative : second dépôt public pour les Releases).

## Outils installés pour économiser des jetons
- **graphify** (`uv tool install graphifyy`, v0.9.129) : graphe de connaissances du code dans `graphify-out/` (`graph.json` + `GRAPH_REPORT.md` commités ; `graph.html` et le cache non). Commandes : `graphify query "…"`, `def`, `callers`, `path`, `explain`, `outline` ; `graphify update .` après modification du code (local, sans coût). Les hooks de `.claude/settings.json` ne s'activent que si `graphify` est installé ; un hook de démarrage l'installe s'il manque.
- Skills/plugins : `frontend-design` activé au niveau du dépôt (le plugin Kafka/Flink de Confluent a été retiré : inutile ici et coûteux en contexte) ; Token Shield installé au niveau du compte. Lecture interdite (fichiers énormes) : voir `.claude/settings.json`.
