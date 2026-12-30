# Graph Report - IPTV_MAX_HOMEMADE  (2026-12-30)

## Corpus Check
- 180 files · ~246,992 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .xml 9, .woff2 9, (none) 5)

## Summary
- 3189 nodes · 8111 edges · 151 communities (123 shown, 28 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 474 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c7b72e61`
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
- app.js
- Icon
- with
- android
- DownloadService
- Potimarron : rendu 3D, animation et logos
- esc
- netdiag.js
- catalog.test.js
- env
- État du projet (au 5 décembre 2026)
- introdb.js
- models.py
- updates
- with
- windows
- lecteur
- Lot « Direct, séries, réglages » (3 déc.)
- steps
- touchui.js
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
- h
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
- store.js
- heroui.js
- with
- build_brand.py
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
- steps
- epg.js
- android-connexion.mjs
- logos/build.mjs
- features.test.js
- core.test.js
- bande-annonce.mjs
- sport.test.js
- android.view.MotionEvent
- settingsView
- playback.js
- scanGuide
- android
- banc-essai.yml
- État du projet (au 23 décembre 2026)
- load
- bg4k/README.md
- lecture
- Pick
- log
- pumpkin.js
- steps
- jobs
- athletes.js
- publish
- demovod.js
- .zoom
- gradlew script
- vitest
- on
- VlcPlayerActivity
- 27 déc. 2026 : version Linux, lecture réelle avant publication

## God Nodes (most connected - your core abstractions)
1. `PlayerActivity` - 161 edges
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
- `Structure` --references--> `UpdatePlugin`  [INFERRED]
  CLAUDE.md → android/app/src/main/java/com/cocolegeek/flux/UpdatePlugin.java
- `28 déc. 2026 (matin) : remplissage continu, « Passer l'intro » retiré` --references--> `intro_due()`  [INFERRED]
  docs/HISTORIQUE.md → desktop/mpv-ui/potimarron.lua
- `30 déc. (16 h) : choix de la qualité au téléchargement` --references--> `askVersion()`  [INFERRED]
  docs/HISTORIQUE.md → src/detailui.js
- `30 déc. (16 h 50) : onglet TV en trois pages, carte à la une animée` --references--> `bindSwipe()`  [INFERRED]
  docs/HISTORIQUE.md → src/heroui.js
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `swBuild()`  [INFERRED]
  docs/HISTORIQUE.md → vite.config.js

## Import Cycles
- 2-file cycle: `src/app.js -> src/detailui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/heroui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/discover.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/playback.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/livetv.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/settingsui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/profilesui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/ui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/downloadsui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/rows.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/tvtab.js -> src/app.js`
- 2-file cycle: `src/detailui.js -> src/heroui.js -> src/detailui.js`
- 2-file cycle: `src/detailui.js -> src/rows.js -> src/detailui.js`
- 2-file cycle: `src/homerow.js -> src/livetv.js -> src/homerow.js`
- 2-file cycle: `src/playback.js -> src/playerpanels.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/preview.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/touchui.js -> src/playback.js`
- 2-file cycle: `src/heroui.js -> src/rows.js -> src/heroui.js`
- 2-file cycle: `src/preview.js -> src/rows.js -> src/preview.js`
- 2-file cycle: `src/livetv.js -> src/playback.js -> src/livetv.js`

## Communities (151 total, 28 thin omitted)

### Community 0 - "potimarron.lua"
Cohesion: 0.05
Nodes (132): a2(), activity(), add_volume(), av_apply(), av_options(), behind(), behind_s(), best_sub() (+124 more)

### Community 1 - "teams.js"
Cohesion: 0.16
Nodes (22): matchInfo(), mem, num(), parseInfo(), RES, STATS, ESPN, athletes() (+14 more)

### Community 5 - "api.js"
Cohesion: 0.13
Nodes (25): 30 déc. (matin) : « Serveur injoignable » et téléchargements, base(), bgQ, bgRun(), call(), connect(), decEpg(), defaultProxy() (+17 more)

### Community 6 - "tmdb.js"
Cohesion: 0.10
Nodes (43): AFTER_DET, bestTrailer(), cache, cap1(), collection(), collMem, DEF, detailMem (+35 more)

### Community 7 - "download.mjs"
Cohesion: 0.17
Nodes (18): adb(), connect(), consoleLines, diag(), ev(), front(), home(), inPlayer() (+10 more)

### Community 8 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 9 - "quality.js"
Cohesion: 0.08
Nodes (41): ALIAS, aliases(), AUDIO_TAGS, BARE_RE, baseName(), bestTitle(), BKP_RE, catsOf() (+33 more)

### Community 10 - "detailui.js"
Cohesion: 0.09
Nodes (52): 22 déc. (suite) : la suite après la lecture, Lot « Direct, séries, réglages » (3 déc.), actorView(), askVersion(), backToCard(), byRating(), chooseSeason(), closeDetail() (+44 more)

### Community 11 - "banner"
Cohesion: 0.18
Nodes (10): alpha_bbox(), app_mark(), banner(), canvas(), free_icon(), Hero, over(), shadow_layer() (+2 more)

### Community 12 - "pages.yml"
Cohesion: 0.06
Nodes (36): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+28 more)

### Community 13 - "steps"
Cohesion: 0.13
Nodes (14): runs-on, steps, jobs, check, name, on, pull_request, push (+6 more)

### Community 14 - "testbed/android.mjs"
Cohesion: 0.21
Nodes (30): adb(), alive(), attach(), connect(), consoleLines, diag(), endShots(), episodesShots() (+22 more)

### Community 15 - "rows.js"
Cohesion: 0.43
Nodes (6): finish(), load(), { nativeImage, net }, sources, still(), vivid()

### Community 16 - "tvpage.js"
Cohesion: 0.11
Nodes (48): passTeam(), isBig(), isLive(), isSoon(), langOf(), SPORTS, tennisShows(), tennisTies() (+40 more)

### Community 17 - "livetv.js"
Cohesion: 0.08
Nodes (52): catSel, brandRows(), BRANDS, capLive(), casing(), ccMem, ccOf(), chBase() (+44 more)

### Community 18 - "nav.js"
Cohesion: 0.11
Nodes (37): 29 déc. 2026 (nuit) : audit de toute l'app en mode TV, Tennis, ahead(), centerX(), closestX(), endGlide(), gapTo(), gcRef(), glide() (+29 more)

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
Cohesion: 0.14
Nodes (18): args(), connect(), crypto, fetchEpg(), fs, LANGS, languages(), linuxEnv() (+10 more)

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
Cohesion: 0.06
Nodes (36): dependencies, @capacitor/android@^7.6.11, @capacitor/app@^7.1.2, @capacitor/core@^7.6.11, hls.js@1.5.17, mpegts.js@1.7.3, qrcode-generator@^2.0.4, devDependencies (+28 more)

### Community 30 - "render.js"
Cohesion: 0.11
Nodes (13): { chromium }, fs, http, MIME, path, [prefix, part = 'all', yawsArg = '0', w = '900', h = '900', pitch = '0', n = '6'], srv, runall.sh script (+5 more)

### Community 31 - "HomeRowPlugin.java"
Cohesion: 0.11
Nodes (6): HomeRowPlugin, NativePlayerPlugin, UpdatePlugin, 27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows), Écrans de démarrage, installation, mise à jour (3 déc.), onNativeProgress()

### Community 32 - "build"
Cohesion: 0.07
Nodes (30): artifactName, build, appId, appImage, dmg, extraResources, files, linux (+22 more)

### Community 33 - "with"
Cohesion: 0.15
Nodes (13): with, cache, cache-dependency-path, distribution, fetch-depth, fetch-tags, if-no-files-found, java-version (+5 more)

### Community 34 - "steps"
Cohesion: 0.23
Nodes (13): steps, steps, continue-on-error, id, if, name, run, shell (+5 more)

### Community 35 - "app.js"
Cohesion: 0.09
Nodes (32): NOTES, ago(), checkNow(), checkUpdate(), copyText(), CREDITS, demoUp, IC (+24 more)

### Community 36 - "Icon"
Cohesion: 0.15
Nodes (5): Bar, Icon, View.OnLayoutChangeListener, android.view.ViewOutlineProvider, Slider

### Community 37 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 38 - "android"
Cohesion: 0.33
Nodes (6): env, needs, runs-on, APP_BUILD, APP_VERSION, android

### Community 39 - "DownloadService"
Cohesion: 0.18
Nodes (3): DownloadService, Job, Listener

### Community 40 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.18
Nodes (12): { app, shell }, buildOf(), download(), fetchUpdate(), find(), fs, getJson(), https (+4 more)

### Community 41 - "esc"
Cohesion: 0.29
Nodes (18): addProfile(), clean(), currentProfile(), dropProfile(), isMain(), nameError(), OWN, profiles() (+10 more)

### Community 42 - "netdiag.js"
Cohesion: 0.33
Nodes (4): diagnose(), dns, net, tcp()

### Community 43 - "catalog.test.js"
Cohesion: 0.13
Nodes (24): 23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé, Performance et cache (3 déc.), group(), loadCatalog(), loadM3u(), parseM3u(), boot(), catAt() (+16 more)

### Community 44 - "env"
Cohesion: 0.17
Nodes (12): GH_TOKEN, KEYSTORE_B64, KEYSTORE_PASSWORD, LABEL, VERSION, VERSION_LABEL, VITE_BUILD, VITE_PROXY_URL (+4 more)

### Community 45 - "État du projet (au 5 décembre 2026)"
Cohesion: 0.06
Nodes (33): 10 déc. 2026 : synchronisation réactivée, 14 déc. 2026 (soir) : aperçu des chaînes, 22 déc. : démo réelle, audit navigation, ouverture épurée, 22 déc. (suite) : tests par support, irritants, aperçu au doigt, 24 déc. 2026 : ménage du dépôt (rien de visible), 24 déc. 2026 : pages Télécharger et installation Mac refaites, 27 déc. 2026 : APK Android allégé (bibliothèques natives compressées), 27 déc. 2026 (soir) : avance maintenue, Échap, fin d'épisode (+25 more)

### Community 46 - "introdb.js"
Cohesion: 0.39
Nodes (8): first(), keyOf(), loadMarks(), marksOf(), mem, pack(), parse(), sec()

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
Cohesion: 0.23
Nodes (24): byAdded(), top(), cardEl(), titleOf2(), whenVisible(), wireCards(), allItems(), index() (+16 more)

### Community 53 - "steps"
Cohesion: 0.09
Nodes (21): env, runs-on, steps, CF_ACCOUNT, CF_TOKEN, jobs, deploy, name (+13 more)

### Community 54 - "touchui.js"
Cohesion: 0.17
Nodes (29): fmt(), EYE, ICONS, TI, canReplay(), liveRange(), lv, lvLag() (+21 more)

### Community 55 - "app.js"
Cohesion: 0.08
Nodes (78): 29-30 décembre (nuit) : onglet TV refait, quatre vues, Lecteur (Android / TV / Windows), Où on en est, quiet(), buildCatalogPane(), catBar(), demoAsked, dlBadge() (+70 more)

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
Cohesion: 0.30
Nodes (13): calm(), closeAudio(), fillNotes(), holdHome(), leaver(), mount(), node(), prepareAudio() (+5 more)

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
Cohesion: 0.17
Nodes (18): 28 déc. 2026 : avancement des épisodes, base(), digest(), enabled(), KINDS, mergeDead(), mergeEps(), mergeMaps() (+10 more)

### Community 75 - "rows.js"
Cohesion: 0.11
Nodes (33): app, panes, discoverRows(), found(), lastSeen(), ref(), refreshDiscover(), epRec() (+25 more)

### Community 76 - "downloads.test.js"
Cohesion: 0.22
Nodes (10): api(), calls, cats(), epg(), live, now(), server, sport (+2 more)

### Community 77 - "UpdatePlugin"
Cohesion: 0.29
Nodes (6): graphify, Potimarron TV : consignes pour Claude, Règles, Structure, Vérifier, Économiser les jetons

### Community 79 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.22
Nodes (8): 29 déc. 2026 (soir) : espace Sport plus clair, Reprise de session (5 déc. 2026, nuit) — à lire en premier, probeVideo(), full(), part(), Ce que fabrique `build_brand.py`, Potimarron : rendu 3D, animation et logos, Refaire les images après un changement (couleur, forme, éclairage dans `scene.html`)

### Community 80 - "notes-neutres.yml"
Cohesion: 0.13
Nodes (14): runs-on, steps, GH_TOKEN, jobs, clean, name, on, push (+6 more)

### Community 81 - "mac-lecture.cjs"
Cohesion: 0.14
Nodes (13): data, details(), { execFileSync }, file, fin(), fs, http, journal (+5 more)

### Community 82 - "worker-sync/sync.js"
Cohesion: 0.67
Nodes (3): CORS, fetch(), reply()

### Community 84 - "h"
Cohesion: 0.12
Nodes (45): 30 déc. 2026 : moins d'appels au serveur du fournisseur, 30 déc. 2026 : onglet TV adapté à chaque support, preloadWarm(), eventInfo(), current(), hm(), bindSwipe(), loadArt() (+37 more)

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
Cohesion: 0.31
Nodes (10): api(), build(), cat(), ff(), MOVIES, now(), send(), source() (+2 more)

### Community 90 - "sportdata.js"
Cohesion: 0.07
Nodes (47): 29 décembre (20 h 40) : grands rendez-vous français, ALIAS, athleteShows(), bare(), CC_RANK, channelIndex(), COMPS, covers() (+39 more)

### Community 92 - "jobs"
Cohesion: 0.33
Nodes (6): jobs, version, build, label, outputs, runs-on

### Community 93 - "jobs"
Cohesion: 0.22
Nodes (9): jobs, web, windows, name, runs-on, timeout-minutes, name, runs-on (+1 more)

### Community 94 - "downloadsui.js"
Cohesion: 0.05
Nodes (95): 30 déc. 2026 : téléchargements hors connexion (Android téléphone et tablette), streamUrl(), downloadsOnly(), estimate(), fileSize(), keep(), known(), secsOf() (+87 more)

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

### Community 104 - "store.js"
Cohesion: 0.16
Nodes (12): INTRO, INTRO_BUTTON, introDue(), LIMITS, account, defaults, get(), kv (+4 more)

### Community 105 - "heroui.js"
Cohesion: 0.19
Nodes (19): maybeQuiet(), seriesInfo(), vodInfo(), bindHeroSwipe(), featureHero(), fullInfo(), hash(), heroDots() (+11 more)

### Community 106 - "with"
Cohesion: 0.05
Nodes (36): X, jobs, telechargement, name, on, push, workflow_dispatch, permissions (+28 more)

### Community 107 - "build_brand.py"
Cohesion: 0.17
Nodes (14): android(), circle_mask(), mono_layer(), path(), radial(), rounded_mask(), save_png(), tile() (+6 more)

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
Cohesion: 0.06
Nodes (34): jobs, preview, name, on, push, workflow_dispatch, permissions, contents (+26 more)

### Community 118 - "steps"
Cohesion: 0.31
Nodes (10): steps, CHANNEL, steps, env, if, name, run, uses (+2 more)

### Community 119 - "epg.js"
Cohesion: 0.22
Nodes (11): idbGet(), busy, fresh(), get(), keyOf(), open(), peek(), save() (+3 more)

### Community 120 - "android-connexion.mjs"
Cohesion: 0.21
Nodes (12): adb(), body, connect(), ev(), fails, key(), sh(), shot() (+4 more)

### Community 121 - "logos/build.mjs"
Cohesion: 0.19
Nodes (10): fillLogos(), index(), liveKey(), best, ch, from, list, ORDER (+2 more)

### Community 123 - "features.test.js"
Cohesion: 0.32
Nodes (11): 27 déc. 2026 : améliorations issues de l'audit par personas, login(), whyNot(), checkAccount(), busyLine(), day(), infoLine(), keepInfo() (+3 more)

### Community 124 - "core.test.js"
Cohesion: 0.70
Nodes (3): parseAccount(), replayUrl(), serverStamp()

### Community 125 - "bande-annonce.mjs"
Cohesion: 0.20
Nodes (7): a, close(), droid, etat(), sleep(), voir(), wait()

### Community 126 - "sport.test.js"
Cohesion: 0.11
Nodes (20): bigEvent(), EVENTS, plain(), clockOf(), compOf(), parseEvents(), loadTv(), at() (+12 more)

### Community 128 - "settingsView"
Cohesion: 0.18
Nodes (17): 27 déc. 2026 : Réglages épurés et aperçu des sous-titres, 30 déc. : barre latérale sur téléphone en paysage, applyMenu(), applyText(), landscapeWide(), idbSet(), clear(), actionRow() (+9 more)

### Community 129 - "playback.js"
Cohesion: 0.14
Nodes (44): usable(), epPct(), epResume(), playNative(), channelDigit(), channelTitle(), chosen(), dlLocal() (+36 more)

### Community 130 - "scanGuide"
Cohesion: 0.21
Nodes (12): 29 décembre (19 h) : aiguillage match → chaîne, flatten(), guideState(), index(), scanGuide(), sig(), useful(), wait() (+4 more)

### Community 131 - "android"
Cohesion: 0.17
Nodes (12): name, runs-on, strategy, timeout-minutes, arch, profile, support, target (+4 more)

### Community 132 - "banc-essai.yml"
Cohesion: 0.15
Nodes (12): concurrency, cancel-in-progress, group, jobs, name, on, push, workflow_dispatch (+4 more)

### Community 133 - "État du projet (au 23 décembre 2026)"
Cohesion: 0.33
Nodes (5): Backlog (à faire plus tard, proprement), Outils installés pour économiser des jetons, Règles et pièges à retenir, À faire / idées, État du projet (au 23 décembre 2026)

### Community 134 - "load"
Cohesion: 0.19
Nodes (13): aged(), feed(), jobsOf(), loadKept, loadRuns(), matches(), parseRuns(), peekMatches() (+5 more)

### Community 136 - "lecture"
Cohesion: 0.17
Nodes (12): arch, profile, support, target, lecture, name, runs-on, strategy (+4 more)

### Community 138 - "log"
Cohesion: 0.24
Nodes (6): lines, log(), logText(), mask(), save(), diagnostic()

### Community 139 - "pumpkin.js"
Cohesion: 0.22
Nodes (7): canPair, logo(), pairStart(), cnReady(), cnSprites, loading, markUrl

### Community 140 - "steps"
Cohesion: 0.25
Nodes (8): SEUL, steps, env, if, name, run, uses, working-directory

### Community 141 - "jobs"
Cohesion: 0.29
Nodes (7): jobs, linux, web, runs-on, timeout-minutes, runs-on, timeout-minutes

### Community 142 - "athletes.js"
Cohesion: 0.31
Nodes (10): cap(), findAthletes(), get(), kindOf(), memo, params(), parseAthletes(), rank() (+2 more)

### Community 143 - "publish"
Cohesion: 0.29
Nodes (7): publish, permissions, contents, if, needs, permissions, runs-on

### Community 144 - "demovod.js"
Cohesion: 0.48
Nodes (6): demoEpisodes(), demoVod(), img(), MOVIES, SHOWS, url()

### Community 146 - "gradlew script"
Cohesion: 0.22
Nodes (6): concurrency, cancel-in-progress, group, name, permissions, contents

### Community 148 - "on"
Cohesion: 0.40
Nodes (5): on, push, workflow_dispatch, branches, paths

## Knowledge Gaps
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `État du projet (au 5 décembre 2026)` connect `État du projet (au 5 décembre 2026)` to `potimarron.lua`, `PlayerActivity`, `api.js`, `tmdb.js`, `detailui.js`, `tvpage.js`, `livetv.js`, `nav.js`, `main.js`, `HomeRowPlugin.java`, `app.js`, `catalog.test.js`, `Lot « Direct, séries, réglages » (3 déc.)`, `app.js`, `screens.js`, `store.js`, `Potimarron : rendu 3D, animation et logos`, `.buildPanel`, `h`, `sportdata.js`, `downloadsui.js`, `features.test.js`, `bande-annonce.mjs`, `settingsView`, `playback.js`, `scanGuide`, `VlcPlayerActivity`, `27 déc. 2026 : version Linux, lecture réelle avant publication`?**
  _High betweenness centrality (0.247) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `PlayerActivity` (e.g. with `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé` and `27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows)`) actually correct?**
  _`PlayerActivity` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Should `potimarron.lua` be split into smaller, more focused modules?**
  _Cohesion score 0.052966322594098635 - nodes in this community are weakly interconnected._
- **Why does `PlayerActivity` connect `PlayerActivity` to `DownloadService.java`, `PlayerActivity.java`, `detailui.js`, `HomeRowPlugin.java`, `Icon`, `catalog.test.js`, `État du projet (au 5 décembre 2026)`, `app.js`, `VlcPlayer`, `store.js`, `.buildPanel`, `.onStart`, `android.view.MotionEvent`, `Pick`, `.zoom`, `VlcPlayerActivity`?**
  _High betweenness centrality (0.150) - this node is a cross-community bridge._
- **Are the 148 inferred relationships involving `Lot « Direct, séries, réglages » (3 déc.)` (e.g. with `.immersive()` and `NativePlayerPlugin`) actually correct?**
  _`Lot « Direct, séries, réglages » (3 déc.)` has 148 INFERRED edges - model-reasoned connections that need verification._
- **Should `DownloadService.java` be split into smaller, more focused modules?**
  _Cohesion score 0.09116809116809117 - nodes in this community are weakly interconnected._
- **Why does `Lot « Direct, séries, réglages » (3 déc.)` connect `detailui.js` to `potimarron.lua`, `PlayerActivity.java`, `PlayerActivity`, `tmdb.js`, `livetv.js`, `nav.js`, `HomeRowPlugin.java`, `app.js`, `catalog.test.js`, `État du projet (au 5 décembre 2026)`, `Lot « Direct, séries, réglages » (3 déc.)`, `touchui.js`, `app.js`, `screens.js`, `rows.js`, `.buildPanel`, `h`, `sportdata.js`, `downloadsui.js`, `downloads.test.js`, `heroui.js`, `bande-annonce.mjs`, `android.view.MotionEvent`, `settingsView`, `playback.js`, `VlcPlayerActivity`?**
  _High betweenness centrality (0.130) - this node is a cross-community bridge._