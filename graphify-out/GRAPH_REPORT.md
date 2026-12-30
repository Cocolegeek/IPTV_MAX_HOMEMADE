# Graph Report - IPTV_MAX_HOMEMADE  (2026-12-30)

## Corpus Check
- 181 files · ~249,546 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .xml 9, .woff2 9, (none) 5)

## Summary
- 3214 nodes · 8186 edges · 151 communities (123 shown, 28 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 478 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6044f774`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- potimarron.lua
- teams.js
- PlayerActivity.java
- PlayerActivity
- api.js
- tmdb.js
- download.mjs
- with
- quality.js
- detailui.js
- banner
- pages.yml
- steps
- testbed/android.mjs
- rows.js
- tvpage.js
- livetv.js
- nav.js
- e2e/android.mjs
- steps
- droplets.py
- Notes des versions avant neutralisation (27/12/2026)
- maj-windows.yml
- mpv.js
- desktop/package.json
- Potimarron TV : lecteur IPTV (Xtream) perso
- with
- main.js
- package.json
- render.js
- HomeRowPlugin.java
- build
- with
- steps
- settingsui.js
- Icon
- with
- android
- DownloadService
- Potimarron : rendu 3D, animation et logos
- h
- netdiag.js
- boot
- env
- État du projet (au 5 décembre 2026)
- $
- models.py
- updates
- with
- windows
- lecteur
- Lot « Direct, séries, réglages » (3 déc.)
- steps
- MainActivity.java
- app.js
- pumpkin/package.json
- tv_preview.sh
- gradlew script
- fetch
- .claude/CLAUDE.md
- telechargement-test.yml
- screens.js
- env
- VlcPlayer
- desktop/downloads.js
- steps
- reprise.mjs
- store.js
- rows.js
- downloads.test.js
- UpdatePlugin
- e2e/README.md
- Potimarron : rendu 3D, animation et logos
- notes-neutres.yml
- mac-lecture.cjs
- worker-sync/sync.js
- .buildPanel
- tvtab.js
- film_test.sh
- android
- ordinateur.mjs
- steps
- server.mjs
- sportdata.js
- PairPlugin
- jobs
- jobs
- downloadsui.js
- ajout
- on
- downloads.test.js
- jobs
- with
- mac.yml
- on
- linux
- with
- src/downloads.js
- heroui.js
- with
- preview.js
- mac
- relance
- .__init__
- release.yml
- mac
- .onStart
- with
- appareils3d/README.md
- env
- com.getcapacitor.PluginCall
- cleanTitle
- discover.js
- android-connexion.mjs
- logos/build.mjs
- with
- core.test.js
- bande-annonce.mjs
- sport.test.js
- android.view.MotionEvent
- load
- playback.js
- native.js
- banc-essai.yml
- telechargement-banc.yml
- État du projet (au 23 décembre 2026)
- lecture
- bg4k/README.md
- api
- Pick
- endscreen.js
- pumpkin.js
- dlsize.js
- steps
- athletes.js
- publish
- demovod.js
- android.view.ScaleGestureDetector
- gradlew script
- steps
- matchinfo.js
- VlcPlayerActivity
- scripts

## God Nodes (most connected - your core abstractions)
1. `PlayerActivity` - 169 edges
2. `$` - 120 edges
3. `h()` - 93 edges
4. `focus()` - 78 edges
5. `open()` - 74 edges
6. `esc()` - 65 edges
7. `norm()` - 51 edges
8. `sportRows()` - 48 edges
9. `current()` - 46 edges
10. `VlcPlayer` - 41 edges

## Surprising Connections (you probably didn't know these)
- `30 déc. (16 h) : choix de la qualité au téléchargement` --references--> `askVersion()`  [INFERRED]
  docs/HISTORIQUE.md → src/detailui.js
- `Structure` --references--> `UpdatePlugin`  [INFERRED]
  CLAUDE.md → android/app/src/main/java/com/cocolegeek/flux/UpdatePlugin.java
- `28 déc. 2026 (matin) : remplissage continu, « Passer l'intro » retiré` --references--> `intro_due()`  [INFERRED]
  docs/HISTORIQUE.md → desktop/mpv-ui/potimarron.lua
- `14 déc. 2026 (soir) : aperçu des chaînes` --references--> `liveNow()`  [INFERRED]
  docs/HISTORIQUE.md → src/livetv.js
- `29 décembre : préchargement (programmes, matchs, vignettes)` --references--> `getImage()`  [INFERRED]
  docs/HISTORIQUE.md → src/rows.js

## Import Cycles
- 2-file cycle: `src/app.js -> src/detailui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/heroui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/playback.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/livetv.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/tvtab.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/profilesui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/settingsui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/ui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/discover.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/downloadsui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/rows.js -> src/app.js`
- 2-file cycle: `src/detailui.js -> src/heroui.js -> src/detailui.js`
- 2-file cycle: `src/detailui.js -> src/rows.js -> src/detailui.js`
- 2-file cycle: `src/heroui.js -> src/rows.js -> src/heroui.js`
- 2-file cycle: `src/livetv.js -> src/playback.js -> src/livetv.js`
- 2-file cycle: `src/livetv.js -> src/rows.js -> src/livetv.js`
- 2-file cycle: `src/playback.js -> src/preview.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/playerpanels.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/touchui.js -> src/playback.js`
- 2-file cycle: `src/discover.js -> src/rows.js -> src/discover.js`

## Communities (151 total, 28 thin omitted)

### Community 0 - "potimarron.lua"
Cohesion: 0.05
Nodes (135): a2(), activity(), add_volume(), av_apply(), av_options(), behind(), behind_s(), best_sub() (+127 more)

### Community 1 - "teams.js"
Cohesion: 0.25
Nodes (16): side(), athletes(), favSports(), isAthlete(), isFav(), isTeam(), leagueTeams(), parseTeams() (+8 more)

### Community 5 - "api.js"
Cohesion: 0.10
Nodes (33): 29 décembre (suite) : gros matchs, épisodes, démarrage, 30 déc. (matin) : « Serveur injoignable » et téléchargements, base(), bgQ, bgRun(), call(), connect(), decEpg() (+25 more)

### Community 6 - "tmdb.js"
Cohesion: 0.10
Nodes (41): AFTER_DET, bestTrailer(), cache, cap1(), collection(), collMem, DEF, detailMem (+33 more)

### Community 7 - "download.mjs"
Cohesion: 0.17
Nodes (18): adb(), connect(), consoleLines, diag(), ev(), front(), home(), inPlayer() (+10 more)

### Community 8 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 9 - "quality.js"
Cohesion: 0.08
Nodes (39): ALIAS, aliases(), AUDIO_TAGS, BARE_RE, bestTitle(), BKP_RE, catsOf(), cleanName() (+31 more)

### Community 10 - "detailui.js"
Cohesion: 0.09
Nodes (44): Où on en est, actorView(), askVersion(), chooseSeason(), chooseSheet(), closeDetail(), creditLookup(), field() (+36 more)

### Community 11 - "banner"
Cohesion: 0.12
Nodes (23): alpha_bbox(), android(), app_mark(), banner(), canvas(), circle_mask(), free_icon(), Hero (+15 more)

### Community 12 - "pages.yml"
Cohesion: 0.06
Nodes (36): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+28 more)

### Community 13 - "steps"
Cohesion: 0.13
Nodes (14): runs-on, steps, jobs, check, name, on, pull_request, push (+6 more)

### Community 14 - "testbed/android.mjs"
Cohesion: 0.23
Nodes (31): adb(), alive(), attach(), connect(), consoleLines, diag(), endShots(), episodesShots() (+23 more)

### Community 15 - "rows.js"
Cohesion: 0.43
Nodes (6): finish(), load(), { nativeImage, net }, sources, still(), vivid()

### Community 16 - "tvpage.js"
Cohesion: 0.11
Nodes (48): 29 déc. 2026 (nuit) : audit de toute l'app en mode TV, Tennis, isBig(), isLive(), isSoon(), langOf(), SPORTS, tennisShows(), tennisTies() (+40 more)

### Community 17 - "livetv.js"
Cohesion: 0.09
Nodes (46): catSel, brandRows(), BRANDS, capLive(), casing(), ccMem, ccOf(), chBase() (+38 more)

### Community 18 - "nav.js"
Cohesion: 0.11
Nodes (37): ahead(), centerX(), closestX(), endGlide(), gapTo(), gcRef(), glide(), glideOf() (+29 more)

### Community 19 - "e2e/android.mjs"
Cohesion: 0.13
Nodes (19): adb(), bad, connect(), KEYS, waiting, click(), count(), report() (+11 more)

### Community 20 - "steps"
Cohesion: 0.10
Nodes (20): env, runs-on, steps, CF_TOKEN, jobs, deploy, name, on (+12 more)

### Community 21 - "droplets.py"
Cohesion: 0.17
Nodes (10): glow(), bbox(), compose(), _camera(), paint(), _patch(), project(), rot() (+2 more)

### Community 22 - "Notes des versions avant neutralisation (27/12/2026)"
Cohesion: 0.01
Nodes (201): Notes des versions avant neutralisation (27/12/2026), v0.1.129 (2026-12-03), v0.1.130 (2026-12-03), v0.1.131 (2026-12-03), v0.1.132 (2026-12-03), v0.1.133 (2026-12-03), v0.1.134 (2026-12-03), v0.1.135 (2026-12-03) (+193 more)

### Community 23 - "maj-windows.yml"
Cohesion: 0.07
Nodes (27): run, default, description, DEPUIS, GH_TOKEN, depuis, jobs, maj (+19 more)

### Community 24 - "mpv.js"
Cohesion: 0.13
Nodes (19): args(), connect(), crypto, fetchEpg(), fs, LANGS, languages(), linuxEnv() (+11 more)

### Community 25 - "desktop/package.json"
Cohesion: 0.13
Nodes (16): author, dependencies, electron-updater@6.8.11, description, devDependencies, electron@45.6.0, electron-builder@26.18.0, main (+8 more)

### Community 26 - "Potimarron TV : lecteur IPTV (Xtream) perso"
Cohesion: 0.11
Nodes (16): Composants tiers, Crédits et licences, Données, Application Android et Google TV, Clé TMDB par défaut, Construire, Google TV Streamer 4K / Android / iOS (Capacitor), Hébergement gratuit (GitHub Pages + proxy Cloudflare) (+8 more)

### Community 27 - "with"
Cohesion: 0.05
Nodes (41): concurrency, FILM, IPTV_PASS, IPTV_URL, IPTV_USER, default, description, runs-on (+33 more)

### Community 28 - "main.js"
Cohesion: 0.12
Nodes (20): { app, BrowserWindow, ipcMain, protocol, net, session, dialog, Menu, shell, Notification }, { autoUpdater }, checkNow(), createWindow(), downloadNow(), downloads(), logFile(), macCheck() (+12 more)

### Community 29 - "package.json"
Cohesion: 0.09
Nodes (29): dependencies, @capacitor/android@^7.6.11, @capacitor/app@^7.1.2, @capacitor/core@^7.6.11, hls.js@1.5.17, mpegts.js@1.7.3, qrcode-generator@^2.0.4, devDependencies (+21 more)

### Community 30 - "render.js"
Cohesion: 0.11
Nodes (13): { chromium }, fs, http, MIME, path, [prefix, part = 'all', yawsArg = '0', w = '900', h = '900', pitch = '0', n = '6'], srv, runall.sh script (+5 more)

### Community 32 - "build"
Cohesion: 0.07
Nodes (30): artifactName, build, appId, appImage, dmg, extraResources, files, linux (+22 more)

### Community 33 - "with"
Cohesion: 0.15
Nodes (13): with, cache, cache-dependency-path, distribution, fetch-depth, fetch-tags, if-no-files-found, java-version (+5 more)

### Community 34 - "steps"
Cohesion: 0.23
Nodes (13): steps, steps, continue-on-error, id, if, name, run, shell (+5 more)

### Community 35 - "settingsui.js"
Cohesion: 0.07
Nodes (43): applyText(), logText(), isNative, isPhone, NOTES, fillNotes(), abList(), aboutView() (+35 more)

### Community 36 - "Icon"
Cohesion: 0.14
Nodes (5): Bar, Icon, View.OnLayoutChangeListener, android.view.ViewOutlineProvider, Slider

### Community 37 - "with"
Cohesion: 0.05
Nodes (45): name, runs-on, steps, strategy, timeout-minutes, CHANNEL, arch, profile (+37 more)

### Community 38 - "android"
Cohesion: 0.33
Nodes (6): env, needs, runs-on, APP_BUILD, APP_VERSION, android

### Community 39 - "DownloadService"
Cohesion: 0.18
Nodes (3): DownloadService, Job, Listener

### Community 40 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.18
Nodes (12): { app, shell }, buildOf(), download(), fetchUpdate(), find(), fs, getJson(), https (+4 more)

### Community 41 - "h"
Cohesion: 0.12
Nodes (52): app, pickCat(), zap(), trailerButton(), trailerPlay(), esc(), h(), clear() (+44 more)

### Community 42 - "netdiag.js"
Cohesion: 0.33
Nodes (4): diagnose(), dns, net, tcp()

### Community 43 - "boot"
Cohesion: 0.16
Nodes (19): 23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé, Performance et cache (3 déc.), loadCatalog(), loadM3u(), boot(), catAt(), markCat(), quickIntro() (+11 more)

### Community 44 - "env"
Cohesion: 0.17
Nodes (12): GH_TOKEN, KEYSTORE_B64, KEYSTORE_PASSWORD, LABEL, VERSION, VERSION_LABEL, VITE_BUILD, VITE_PROXY_URL (+4 more)

### Community 45 - "État du projet (au 5 décembre 2026)"
Cohesion: 0.06
Nodes (33): 10 déc. 2026 : synchronisation réactivée, 14 déc. 2026 (soir) : aperçu des chaînes, 22 déc. : démo réelle, audit navigation, ouverture épurée, 22 déc. (suite) : la suite après la lecture, 22 déc. (suite) : tests par support, irritants, aperçu au doigt, 24 déc. 2026 : ménage du dépôt (rien de visible), 24 déc. 2026 : pages Télécharger et installation Mac refaites, 27 déc. 2026 : APK Android allégé (bibliothèques natives compressées) (+25 more)

### Community 46 - "$"
Cohesion: 0.20
Nodes (35): streamUrl(), $, fmt(), canReplay(), liveRange(), lv, lvLag(), lvWall() (+27 more)

### Community 48 - "updates"
Cohesion: 0.25
Nodes (7): interval, updates, directory, open-pull-requests-limit, package-ecosystem, schedule, version

### Community 49 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 50 - "windows"
Cohesion: 0.33
Nodes (6): MPV_SHA256, MPV_URL, windows, env, needs, runs-on

### Community 51 - "lecteur"
Cohesion: 0.11
Nodes (18): GH_TOKEN, jobs, lecteur, runs-on, steps, strategy, timeout-minutes, os (+10 more)

### Community 52 - "Lot « Direct, séries, réglages » (3 déc.)"
Cohesion: 0.26
Nodes (20): byAdded(), cardEl(), titleOf2(), whenVisible(), allItems(), index(), indexReady(), keepQ() (+12 more)

### Community 53 - "steps"
Cohesion: 0.09
Nodes (21): env, runs-on, steps, CF_ACCOUNT, CF_TOKEN, jobs, deploy, name (+13 more)

### Community 55 - "app.js"
Cohesion: 0.11
Nodes (37): 30 déc. (20 h 30) : connexion sur TV, applyMenu(), buildCatalogPane(), catBar(), catSig(), demoAsked, dlButton(), dlDone() (+29 more)

### Community 56 - "pumpkin/package.json"
Cohesion: 0.40
Nodes (4): description, name, private, type

### Community 57 - "tv_preview.sh"
Cohesion: 0.90
Nodes (4): key(), pistes(), tv_preview.sh script, shot()

### Community 58 - "gradlew script"
Cohesion: 0.11
Nodes (14): concurrency, cancel-in-progress, group, name, on, push, workflow_dispatch, permissions (+6 more)

### Community 59 - "fetch"
Cohesion: 0.67
Nodes (3): CORS, fetch(), text()

### Community 67 - "telechargement-test.yml"
Cohesion: 0.10
Nodes (19): concurrency, env, runs-on, steps, timeout-minutes, IPTV_PASS, IPTV_URL, IPTV_USER (+11 more)

### Community 68 - "screens.js"
Cohesion: 0.33
Nodes (12): calm(), closeAudio(), holdHome(), leaver(), mount(), node(), prepareAudio(), progressUI() (+4 more)

### Community 69 - "env"
Cohesion: 0.15
Nodes (17): steps, ESSAI, GH_TOKEN, TAG, VITE_PROXY_URL, VITE_SYNC_URL, VITE_TMDB_KEY, steps (+9 more)

### Community 71 - "desktop/downloads.js"
Cohesion: 0.13
Nodes (15): fetchPart(), FINAL, fs, http, https, path, pump(), remove() (+7 more)

### Community 72 - "steps"
Cohesion: 0.18
Nodes (17): steps, GH_TOKEN, VITE_PROXY_URL, VITE_SYNC_URL, VITE_TMDB_KEY, steps, steps, continue-on-error (+9 more)

### Community 73 - "reprise.mjs"
Cohesion: 0.14
Nodes (12): acct, cases, data, { _electron }, exe, film, FILMS, frame (+4 more)

### Community 74 - "store.js"
Cohesion: 0.08
Nodes (31): EYE, ICONS, TI, lines, log(), mask(), save(), account (+23 more)

### Community 75 - "rows.js"
Cohesion: 0.15
Nodes (25): HEART, isLiked(), keyIn(), keysOf(), likeKey(), likes(), prog(), progKey() (+17 more)

### Community 76 - "downloads.test.js"
Cohesion: 0.22
Nodes (10): api(), calls, cats(), epg(), live, now(), server, sport (+2 more)

### Community 77 - "UpdatePlugin"
Cohesion: 0.29
Nodes (6): graphify, Potimarron TV : consignes pour Claude, Règles, Structure, Vérifier, Économiser les jetons

### Community 79 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.29
Nodes (5): mono_layer(), part(), Ce que fabrique `build_brand.py`, Potimarron : rendu 3D, animation et logos, Refaire les images après un changement (couleur, forme, éclairage dans `scene.html`)

### Community 80 - "notes-neutres.yml"
Cohesion: 0.13
Nodes (14): runs-on, steps, GH_TOKEN, jobs, clean, name, on, push (+6 more)

### Community 81 - "mac-lecture.cjs"
Cohesion: 0.14
Nodes (13): data, details(), { execFileSync }, file, fin(), fs, http, journal (+5 more)

### Community 82 - "worker-sync/sync.js"
Cohesion: 0.67
Nodes (3): CORS, fetch(), reply()

### Community 84 - "tvtab.js"
Cohesion: 0.17
Nodes (32): 29-30 décembre (nuit) : onglet TV refait, quatre vues, 30 déc. 2026 : onglet TV adapté à chaque support, eventInfo(), sameCard(), current(), hm(), guideList(), guideMenu() (+24 more)

### Community 86 - "android"
Cohesion: 0.17
Nodes (12): name, runs-on, strategy, timeout-minutes, arch, profile, support, target (+4 more)

### Community 87 - "ordinateur.mjs"
Cohesion: 0.30
Nodes (15): appli, appuiLong(), attendre(), capture(), fermer(), fin(), finEpisode(), image (+7 more)

### Community 88 - "steps"
Cohesion: 0.35
Nodes (11): steps, steps, if, name, run, shell, timeout-minutes, uses (+3 more)

### Community 89 - "server.mjs"
Cohesion: 0.26
Nodes (12): api(), build(), cat(), CHANNELS, ff(), MOVIES, now(), send() (+4 more)

### Community 90 - "sportdata.js"
Cohesion: 0.06
Nodes (54): 29 déc. 2026 (soir) : espace Sport plus clair, 29 décembre (20 h 40) : grands rendez-vous français, ALIAS, athleteShows(), bare(), CC_RANK, channelIndex(), COMPS (+46 more)

### Community 92 - "jobs"
Cohesion: 0.33
Nodes (6): jobs, version, build, label, outputs, runs-on

### Community 93 - "jobs"
Cohesion: 0.22
Nodes (9): jobs, web, windows, name, runs-on, timeout-minutes, name, runs-on (+1 more)

### Community 94 - "downloadsui.js"
Cohesion: 0.11
Nodes (52): 30 déc. 2026 : téléchargements hors connexion (Android téléphone et tablette), dlBadge(), downloadsOnly(), all(), amount(), onDownloads(), posterUrls(), size() (+44 more)

### Community 95 - "ajout"
Cohesion: 0.18
Nodes (10): if, needs, permissions, runs-on, concurrency, group, ajout, name (+2 more)

### Community 96 - "on"
Cohesion: 0.18
Nodes (11): on, push, schedule, workflow_dispatch, workflow_run, branches, paths, cron (+3 more)

### Community 97 - "downloads.test.js"
Cohesion: 0.18
Nodes (3): create, FILM, swBuild()

### Community 98 - "jobs"
Cohesion: 0.18
Nodes (11): jobs, maj, version, if, needs, runs-on, timeout-minutes, manque (+3 more)

### Community 99 - "with"
Cohesion: 0.20
Nodes (10): with, cache, cache-dependency-path, if-no-files-found, key, name, node-version, path (+2 more)

### Community 100 - "mac.yml"
Cohesion: 0.20
Nodes (9): needs, permissions, runs-on, concurrency, group, ajout, name, permissions (+1 more)

### Community 101 - "on"
Cohesion: 0.13
Nodes (15): default, description, essai, on, push, schedule, workflow_dispatch, workflow_run (+7 more)

### Community 102 - "linux"
Cohesion: 0.22
Nodes (9): MPV_SHA256, MPV_URL, TAG, linux, env, if, needs, runs-on (+1 more)

### Community 103 - "with"
Cohesion: 0.25
Nodes (8): with, cache, cache-dependency-path, if-no-files-found, name, node-version, path, ref

### Community 104 - "src/downloads.js"
Cohesion: 0.15
Nodes (26): again(), amend(), busy(), canDownload, freeSpace(), fresh(), get(), hasWifiChoice (+18 more)

### Community 105 - "heroui.js"
Cohesion: 0.16
Nodes (28): 30 déc. 2026 : moins d'appels au serveur du fournisseur, Lecteur (Android / TV / Windows), Lot « Direct, séries, réglages » (3 déc.), quiet(), preloadWarm(), bindHeroSwipe(), bindSwipe(), featureHero() (+20 more)

### Community 106 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 107 - "preview.js"
Cohesion: 0.15
Nodes (21): idbGet(), idbSet(), busy, fresh(), get(), keyOf(), open(), peek() (+13 more)

### Community 108 - "mac"
Cohesion: 0.18
Nodes (12): jobs, mac, version, if, needs, outputs, runs-on, timeout-minutes (+4 more)

### Community 109 - "relance"
Cohesion: 0.33
Nodes (6): relance, actions, if, needs, permissions, runs-on

### Community 110 - ".__init__"
Cohesion: 0.33
Nodes (3): alpha_points(), hull(), min_circle()

### Community 111 - "release.yml"
Cohesion: 0.16
Nodes (10): main(), notes(), concurrency, group, name, on, push, workflow_dispatch (+2 more)

### Community 112 - "mac"
Cohesion: 0.40
Nodes (5): mac, continue-on-error, name, runs-on, timeout-minutes

### Community 114 - "with"
Cohesion: 0.11
Nodes (18): jobs, preview, name, on, push, workflow_dispatch, permissions, contents (+10 more)

### Community 117 - "com.getcapacitor.PluginCall"
Cohesion: 0.16
Nodes (5): DownloadPlugin, NativePlayerPlugin, 27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows), Écrans de démarrage, installation, mise à jour (3 déc.), onNativeProgress()

### Community 118 - "cleanTitle"
Cohesion: 0.13
Nodes (13): vitest, episodesOf(), epName(), GROUP, HEAD, langOf(), SEP, SEPE (+5 more)

### Community 119 - "discover.js"
Cohesion: 0.20
Nodes (16): 30 déc. (15 h 50) : notes de version dans l'app, ckey(), panes, byRating(), nearInCatalog(), similarTo(), top(), discoverRows() (+8 more)

### Community 120 - "android-connexion.mjs"
Cohesion: 0.21
Nodes (12): adb(), body, connect(), ev(), fails, key(), sh(), shot() (+4 more)

### Community 121 - "logos/build.mjs"
Cohesion: 0.19
Nodes (10): fillLogos(), index(), liveKey(), best, ch, from, list, ORDER (+2 more)

### Community 123 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 124 - "core.test.js"
Cohesion: 0.70
Nodes (3): parseAccount(), replayUrl(), serverStamp()

### Community 125 - "bande-annonce.mjs"
Cohesion: 0.20
Nodes (7): a, close(), droid, etat(), sleep(), voir(), wait()

### Community 126 - "sport.test.js"
Cohesion: 0.09
Nodes (24): 29 décembre (19 h) : aiguillage match → chaîne, bigEvent(), EVENTS, plain(), clockOf(), compOf(), parseEvents(), loadTv() (+16 more)

### Community 128 - "load"
Cohesion: 0.18
Nodes (14): aged(), feed(), jobsOf(), loadKept, loadRuns(), matches(), parseRuns(), peekMatches() (+6 more)

### Community 129 - "playback.js"
Cohesion: 0.08
Nodes (62): 27 déc. 2026 : améliorations issues de l'audit par personas, 28 déc. 2026 : avancement des épisodes, httpCause(), first(), keyOf(), loadMarks(), marksOf(), mem (+54 more)

### Community 130 - "native.js"
Cohesion: 0.33
Nodes (6): 30 déc. (17 h) : bandes-annonces dans l'appli, Reprise instantanée Android (4 déc.), leave(), onNativeBack(), onWantProgramme(), trailerScreen()

### Community 131 - "banc-essai.yml"
Cohesion: 0.15
Nodes (12): concurrency, cancel-in-progress, group, jobs, name, on, push, workflow_dispatch (+4 more)

### Community 132 - "telechargement-banc.yml"
Cohesion: 0.15
Nodes (12): jobs, telechargement, name, on, push, workflow_dispatch, permissions, contents (+4 more)

### Community 133 - "État du projet (au 23 décembre 2026)"
Cohesion: 0.33
Nodes (5): Backlog (à faire plus tard, proprement), Outils installés pour économiser des jetons, Règles et pièges à retenir, À faire / idées, État du projet (au 23 décembre 2026)

### Community 134 - "lecture"
Cohesion: 0.17
Nodes (12): arch, profile, support, target, lecture, name, runs-on, strategy (+4 more)

### Community 138 - "endscreen.js"
Cohesion: 0.36
Nodes (9): backToCard(), afterPlayback(), endScreen(), nextEpisode(), infoKey(), infoReady(), verId(), saveProgress() (+1 more)

### Community 139 - "pumpkin.js"
Cohesion: 0.22
Nodes (7): canPair, logo(), pairStart(), cnReady(), cnSprites, loading, markUrl

### Community 140 - "dlsize.js"
Cohesion: 0.42
Nodes (8): estimate(), fileSize(), keep(), known(), secsOf(), sumSizes(), downloading(), headSize()

### Community 141 - "steps"
Cohesion: 0.25
Nodes (8): SEUL, steps, env, if, name, run, uses, working-directory

### Community 142 - "athletes.js"
Cohesion: 0.19
Nodes (18): cap(), findAthletes(), get(), kindOf(), memo, params(), parseAthletes(), rank() (+10 more)

### Community 143 - "publish"
Cohesion: 0.29
Nodes (7): publish, permissions, contents, if, needs, permissions, runs-on

### Community 144 - "demovod.js"
Cohesion: 0.48
Nodes (6): demoEpisodes(), demoVod(), img(), MOVIES, SHOWS, url()

### Community 146 - "gradlew script"
Cohesion: 0.14
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, workflow_dispatch, permissions (+3 more)

### Community 147 - "steps"
Cohesion: 0.25
Nodes (8): X, env, if, name, run, uses, working-directory, steps

### Community 148 - "matchinfo.js"
Cohesion: 0.32
Nodes (7): matchInfo(), mem, num(), parseInfo(), RES, STATS, ESPN

### Community 150 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, preview, test

## Knowledge Gaps
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `État du projet (au 5 décembre 2026)` connect `État du projet (au 5 décembre 2026)` to `potimarron.lua`, `PlayerActivity`, `api.js`, `tmdb.js`, `detailui.js`, `tvpage.js`, `livetv.js`, `mpv.js`, `main.js`, `settingsui.js`, `h`, `boot`, `Lot « Direct, séries, réglages » (3 déc.)`, `app.js`, `screens.js`, `.buildPanel`, `tvtab.js`, `sportdata.js`, `downloadsui.js`, `heroui.js`, `com.getcapacitor.PluginCall`, `discover.js`, `bande-annonce.mjs`, `sport.test.js`, `playback.js`, `native.js`, `Pick`, `athletes.js`, `VlcPlayerActivity`?**
  _High betweenness centrality (0.277) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `PlayerActivity` (e.g. with `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé` and `27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows)`) actually correct?**
  _`PlayerActivity` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Should `potimarron.lua` be split into smaller, more focused modules?**
  _Cohesion score 0.05126646403242148 - nodes in this community are weakly interconnected._
- **Why does `Lot « Direct, séries, réglages » (3 déc.)` connect `heroui.js` to `potimarron.lua`, `teams.js`, `PlayerActivity`, `tmdb.js`, `detailui.js`, `livetv.js`, `nav.js`, `settingsui.js`, `h`, `boot`, `État du projet (au 5 décembre 2026)`, `$`, `Lot « Direct, séries, réglages » (3 déc.)`, `MainActivity.java`, `app.js`, `screens.js`, `rows.js`, `.buildPanel`, `tvtab.js`, `downloads.test.js`, `com.getcapacitor.PluginCall`, `cleanTitle`, `discover.js`, `bande-annonce.mjs`, `android.view.MotionEvent`, `playback.js`, `native.js`, `endscreen.js`, `VlcPlayerActivity`?**
  _High betweenness centrality (0.144) - this node is a cross-community bridge._
- **Are the 147 inferred relationships involving `Lot « Direct, séries, réglages » (3 déc.)` (e.g. with `.immersive()` and `NativePlayerPlugin`) actually correct?**
  _`Lot « Direct, séries, réglages » (3 déc.)` has 147 INFERRED edges - model-reasoned connections that need verification._
- **Should `DownloadService.java` be split into smaller, more focused modules?**
  _Cohesion score 0.09116809116809117 - nodes in this community are weakly interconnected._
- **Why does `PlayerActivity` connect `PlayerActivity` to `PlayerActivity.java`, `detailui.js`, `Icon`, `boot`, `État du projet (au 5 décembre 2026)`, `MainActivity.java`, `VlcPlayer`, `.buildPanel`, `heroui.js`, `.onStart`, `com.getcapacitor.PluginCall`, `android.view.MotionEvent`, `Pick`, `android.view.ScaleGestureDetector`, `VlcPlayerActivity`?**
  _High betweenness centrality (0.141) - this node is a cross-community bridge._