# Graph Report - IPTV_MAX_HOMEMADE  (2026-12-30)

## Corpus Check
- 167 files · ~230,796 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .xml 9, .woff2 9, (none) 5)

## Summary
- 2985 nodes · 7627 edges · 138 communities (114 shown, 24 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 446 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6fe682f9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- potimarron.lua
- teams.js
- PlayerActivity.java
- PlayerActivity
- api.js
- detailui.js
- download.mjs
- with
- quality.js
- log
- with
- pages.yml
- steps
- testbed/android.mjs
- rows.js
- tvpage.js
- rows.js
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
- build.mjs
- android
- DownloadService
- Potimarron : rendu 3D, animation et logos
- heroui.js
- netdiag.js
- jobs
- env
- État du projet (au 5 décembre 2026)
- telechargement-banc.yml
- models.py
- updates
- with
- windows
- lecteur
- livetv.js
- steps
- preview.js
- app.js
- pumpkin/package.json
- tv_preview.sh
- gradlew script
- fetch
- .claude/CLAUDE.md
- telechargement-test.yml
- Potimarron : rendu 3D, animation et logos
- env
- VlcPlayer
- desktop/downloads.js
- steps
- reprise.mjs
- preview.js
- sportepg/build.mjs
- downloads.test.js
- rows.js
- e2e/README.md
- sportRows
- notes-neutres.yml
- mac-lecture.cjs
- worker-sync/sync.js
- .dp
- features.test.js
- film_test.sh
- android
- ordinateur.mjs
- steps
- server.mjs
- sportdata.js
- open
- store.js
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
- banner
- screens.js
- with
- steps
- mac
- relance
- .__init__
- release.yml
- mac
- .onStart
- boot
- appareils3d/README.md
- env
- com.getcapacitor.PluginCall
- steps
- film-test.yml
- homerow.js
- introdb.js
- tvtab.js
- film
- loginView
- UpdatePlugin
- sport.test.js
- android.view.MotionEvent
- login
- Lot « Direct, séries, réglages » (3 déc.)
- sportRows
- steps
- Potimarron : rendu 3D, animation et logos
- .buildPanel
- gradlew script
- bg4k/README.md
- release_notes.py
- Pick

## God Nodes (most connected - your core abstractions)
1. `PlayerActivity` - 161 edges
2. `$` - 111 edges
3. `h()` - 87 edges
4. `focus()` - 71 edges
5. `open()` - 63 edges
6. `esc()` - 62 edges
7. `norm()` - 46 edges
8. `sportRows()` - 46 edges
9. `current()` - 43 edges
10. `VlcPlayer` - 41 edges

## Surprising Connections (you probably didn't know these)
- `Nom et design (3 déc.)` --references--> `logoMark()`  [INFERRED]
  docs/HISTORIQUE.md → src/screens.js
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `swBuild()`  [INFERRED]
  docs/HISTORIQUE.md → vite.config.js
- `14 déc. 2026 (soir) : aperçu des chaînes` --references--> `liveNow()`  [INFERRED]
  docs/HISTORIQUE.md → src/livetv.js
- `28 déc. 2026 (matin) : remplissage continu, « Passer l'intro » retiré` --references--> `intro_due()`  [INFERRED]
  docs/HISTORIQUE.md → desktop/mpv-ui/potimarron.lua
- `29 décembre : préchargement (programmes, matchs, vignettes)` --references--> `getImage()`  [INFERRED]
  docs/HISTORIQUE.md → src/rows.js

## Import Cycles
- 2-file cycle: `src/app.js -> src/detailui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/discover.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/downloadsui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/heroui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/livetv.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/playback.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/profilesui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/rows.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/settingsui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/tvtab.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/ui.js -> src/app.js`
- 2-file cycle: `src/detailui.js -> src/rows.js -> src/detailui.js`
- 2-file cycle: `src/detailui.js -> src/heroui.js -> src/detailui.js`
- 2-file cycle: `src/endscreen.js -> src/playback.js -> src/endscreen.js`
- 2-file cycle: `src/heroui.js -> src/rows.js -> src/heroui.js`
- 2-file cycle: `src/livetv.js -> src/playback.js -> src/livetv.js`
- 2-file cycle: `src/livetv.js -> src/rows.js -> src/livetv.js`
- 2-file cycle: `src/playback.js -> src/playerpanels.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/preview.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/touchui.js -> src/playback.js`

## Communities (138 total, 24 thin omitted)

### Community 0 - "potimarron.lua"
Cohesion: 0.05
Nodes (132): a2(), activity(), add_volume(), av_apply(), av_options(), behind(), behind_s(), best_sub() (+124 more)

### Community 1 - "teams.js"
Cohesion: 0.16
Nodes (18): matchInfo(), mem, num(), parseInfo(), RES, STATS, ESPN, frName() (+10 more)

### Community 3 - "PlayerActivity.java"
Cohesion: 0.04
Nodes (3): MainActivity, ScaleGestureDetector.SimpleOnScaleGestureListener, DefaultRenderersFactory

### Community 5 - "api.js"
Cohesion: 0.08
Nodes (47): 23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé, 29 décembre (suite) : gros matchs, épisodes, démarrage, base(), bgQ, bgRun(), call(), decEpg(), DEMO_M3U (+39 more)

### Community 6 - "detailui.js"
Cohesion: 0.11
Nodes (37): AFTER_DET, bestTrailer(), cache, cap1(), collection(), collMem, DEF, detailMem (+29 more)

### Community 7 - "download.mjs"
Cohesion: 0.17
Nodes (18): adb(), connect(), consoleLines, diag(), ev(), front(), home(), inPlayer() (+10 more)

### Community 8 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 9 - "quality.js"
Cohesion: 0.08
Nodes (40): Performance et cache (3 déc.), ALIAS, aliases(), AUDIO_TAGS, BARE_RE, bestTitle(), BKP_RE, catsOf() (+32 more)

### Community 10 - "log"
Cohesion: 0.14
Nodes (6): proxied, lines, log(), mask(), save(), api

### Community 11 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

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
Nodes (40): isLive(), isSoon(), langOf(), SPORTS, US, chanName(), clock(), crest() (+32 more)

### Community 17 - "rows.js"
Cohesion: 0.22
Nodes (19): 28 déc. 2026 : avancement des épisodes, epPct(), epRec(), epResume(), HEART, keyIn(), keysOf(), likeKey() (+11 more)

### Community 18 - "nav.js"
Cohesion: 0.11
Nodes (37): 29 déc. 2026 (nuit) : audit de toute l'app en mode TV, Tennis, ahead(), centerX(), closestX(), endGlide(), gapTo(), gcRef(), glide() (+29 more)

### Community 19 - "e2e/android.mjs"
Cohesion: 0.14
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
Cohesion: 0.15
Nodes (18): args(), connect(), crypto, fetchEpg(), fs, LANGS, languages(), linuxEnv() (+10 more)

### Community 25 - "desktop/package.json"
Cohesion: 0.13
Nodes (16): author, dependencies, electron-updater@6.8.11, description, devDependencies, electron@45.6.0, electron-builder@26.18.0, main (+8 more)

### Community 26 - "Potimarron TV : lecteur IPTV (Xtream) perso"
Cohesion: 0.11
Nodes (16): Composants tiers, Crédits et licences, Données, Application Android et Google TV, Clé TMDB par défaut, Construire, Google TV Streamer 4K / Android / iOS (Capacitor), Hébergement gratuit (GitHub Pages + proxy Cloudflare) (+8 more)

### Community 27 - "with"
Cohesion: 0.14
Nodes (14): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+6 more)

### Community 28 - "main.js"
Cohesion: 0.12
Nodes (20): { app, BrowserWindow, ipcMain, protocol, net, session, dialog, Menu, shell, Notification }, { autoUpdater }, checkNow(), createWindow(), downloadNow(), downloads(), logFile(), macCheck() (+12 more)

### Community 29 - "package.json"
Cohesion: 0.07
Nodes (33): dependencies, @capacitor/android@^7.6.11, @capacitor/app@^7.1.2, @capacitor/core@^7.6.11, hls.js@1.5.17, mpegts.js@1.7.3, devDependencies, @capacitor/cli@^7.6.11 (+25 more)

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

### Community 35 - "app.js"
Cohesion: 0.06
Nodes (69): 27 déc. 2026 : Réglages épurés et aperçu des sous-titres, applyText(), catBar(), pickCat(), setCat(), field(), esc(), h() (+61 more)

### Community 36 - "Icon"
Cohesion: 0.14
Nodes (5): Bar, Icon, View.OnLayoutChangeListener, android.view.ViewOutlineProvider, Slider

### Community 37 - "build.mjs"
Cohesion: 0.22
Nodes (7): best, ch, from, list, ORDER, out, rank()

### Community 38 - "android"
Cohesion: 0.33
Nodes (6): env, needs, runs-on, APP_BUILD, APP_VERSION, android

### Community 39 - "DownloadService"
Cohesion: 0.19
Nodes (3): DownloadService, Job, Listener

### Community 40 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.16
Nodes (12): { app, shell }, buildOf(), download(), fetchUpdate(), find(), fs, getJson(), https (+4 more)

### Community 41 - "heroui.js"
Cohesion: 0.22
Nodes (17): Lecteur (Android / TV / Windows), bindHeroSwipe(), featureHero(), fullInfo(), heroDots(), heroEl(), heroEl0(), heroGo() (+9 more)

### Community 42 - "netdiag.js"
Cohesion: 0.33
Nodes (4): diagnose(), dns, net, tcp()

### Community 43 - "jobs"
Cohesion: 0.20
Nodes (10): jobs, publish, version, build, label, if, needs, runs-on (+2 more)

### Community 44 - "env"
Cohesion: 0.17
Nodes (12): GH_TOKEN, KEYSTORE_B64, KEYSTORE_PASSWORD, LABEL, VERSION, VERSION_LABEL, VITE_BUILD, VITE_PROXY_URL (+4 more)

### Community 45 - "État du projet (au 5 décembre 2026)"
Cohesion: 0.05
Nodes (28): NativePlayerPlugin, VlcPlayerActivity, 10 déc. 2026 : synchronisation réactivée, 14 déc. 2026 (soir) : aperçu des chaînes, 22 déc. : démo réelle, audit navigation, ouverture épurée, 22 déc. (suite) : tests par support, irritants, aperçu au doigt, 24 déc. 2026 : ménage du dépôt (rien de visible), 24 déc. 2026 : pages Télécharger et installation Mac refaites (+20 more)

### Community 46 - "telechargement-banc.yml"
Cohesion: 0.15
Nodes (12): jobs, telechargement, name, on, push, workflow_dispatch, permissions, contents (+4 more)

### Community 48 - "updates"
Cohesion: 0.25
Nodes (7): interval, updates, directory, open-pull-requests-limit, package-ecosystem, schedule, version

### Community 49 - "with"
Cohesion: 0.04
Nodes (48): concurrency, cancel-in-progress, group, SEUL, arch, profile, support, target (+40 more)

### Community 50 - "windows"
Cohesion: 0.33
Nodes (6): MPV_SHA256, MPV_URL, windows, env, needs, runs-on

### Community 51 - "lecteur"
Cohesion: 0.11
Nodes (18): GH_TOKEN, jobs, lecteur, runs-on, steps, strategy, timeout-minutes, os (+10 more)

### Community 52 - "livetv.js"
Cohesion: 0.20
Nodes (17): catSel, isSportCh(), current(), epgAlts(), epgLive, epgMem, epgNow(), epgPeek() (+9 more)

### Community 53 - "steps"
Cohesion: 0.09
Nodes (21): env, runs-on, steps, CF_ACCOUNT, CF_TOKEN, jobs, deploy, name (+13 more)

### Community 54 - "preview.js"
Cohesion: 0.27
Nodes (10): busy, clear(), fresh(), get(), keyOf(), open(), peek(), save() (+2 more)

### Community 55 - "app.js"
Cohesion: 0.11
Nodes (34): 30 déc. 2026 : moins d'appels au serveur du fournisseur, 30 déc. : barre latérale sur téléphone en paysage, applyMenu(), boot(), catAt(), catSig(), ckey(), demoAsked (+26 more)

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

### Community 68 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.19
Nodes (12): android(), circle_mask(), path(), radial(), rounded_mask(), save_png(), tile(), to_img() (+4 more)

### Community 69 - "env"
Cohesion: 0.15
Nodes (17): steps, ESSAI, GH_TOKEN, TAG, VITE_PROXY_URL, VITE_SYNC_URL, VITE_TMDB_KEY, steps (+9 more)

### Community 71 - "desktop/downloads.js"
Cohesion: 0.14
Nodes (15): fetchPart(), FINAL, fs, http, https, path, pump(), remove() (+7 more)

### Community 72 - "steps"
Cohesion: 0.17
Nodes (17): steps, GH_TOKEN, VITE_PROXY_URL, VITE_SYNC_URL, VITE_TMDB_KEY, steps, steps, continue-on-error (+9 more)

### Community 73 - "reprise.mjs"
Cohesion: 0.14
Nodes (12): acct, cases, data, { _electron }, exe, film, FILMS, frame (+4 more)

### Community 74 - "preview.js"
Cohesion: 0.24
Nodes (16): downloading(), loadArt(), liveNow(), playerOpen(), createPlayer(), ago(), applySnap(), armPreview() (+8 more)

### Community 75 - "sportepg/build.mjs"
Cohesion: 0.23
Nodes (8): bigEvent(), EVENTS, plain(), extract(), short(), SOURCE, text(), time()

### Community 76 - "downloads.test.js"
Cohesion: 0.22
Nodes (10): api(), calls, cats(), epg(), live, now(), server, sport (+2 more)

### Community 77 - "rows.js"
Cohesion: 0.10
Nodes (45): panes, cleanCat(), byAdded(), byRating(), creditLookup(), nearInCatalog(), similarTo(), top() (+37 more)

### Community 79 - "sportRows"
Cohesion: 0.22
Nodes (14): 29 déc. 2026 (soir) : espace Sport plus clair, bare(), covers(), full(), has(), kinds(), linkMatch(), named() (+6 more)

### Community 80 - "notes-neutres.yml"
Cohesion: 0.13
Nodes (14): runs-on, steps, GH_TOKEN, jobs, clean, name, on, push (+6 more)

### Community 81 - "mac-lecture.cjs"
Cohesion: 0.13
Nodes (14): mpvBin(), data, details(), { execFileSync }, file, fin(), fs, http (+6 more)

### Community 82 - "worker-sync/sync.js"
Cohesion: 0.67
Nodes (3): CORS, fetch(), reply()

### Community 84 - "features.test.js"
Cohesion: 0.25
Nodes (22): addProfile(), clean(), currentProfile(), dropProfile(), isMain(), nameError(), OWN, profiles() (+14 more)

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
Cohesion: 0.27
Nodes (11): reply(), api(), build(), cat(), ff(), MOVIES, now(), send() (+3 more)

### Community 90 - "sportdata.js"
Cohesion: 0.06
Nodes (48): 29 décembre (19 h) : aiguillage match → chaîne, 29 décembre (20 h 40) : grands rendez-vous français, aged(), ALIAS, CC_RANK, channelIndex(), COMPS, CP (+40 more)

### Community 91 - "open"
Cohesion: 0.08
Nodes (57): 22 déc. (suite) : la suite après la lecture, app, actorView(), backToCard(), chooseSeason(), chooseSheet(), closeDetail(), episodesOf() (+49 more)

### Community 92 - "store.js"
Cohesion: 0.11
Nodes (26): EYE, ICONS, account, defaults, get(), m3u, set(), settings (+18 more)

### Community 93 - "jobs"
Cohesion: 0.22
Nodes (9): jobs, web, windows, name, runs-on, timeout-minutes, name, runs-on (+1 more)

### Community 94 - "downloadsui.js"
Cohesion: 0.08
Nodes (70): 30 déc. 2026 : téléchargements hors connexion (Android téléphone et tablette), streamUrl(), dlBadge(), downloadsOnly(), again(), all(), amend(), busy() (+62 more)

### Community 95 - "ajout"
Cohesion: 0.18
Nodes (10): if, needs, permissions, runs-on, concurrency, group, ajout, name (+2 more)

### Community 96 - "on"
Cohesion: 0.18
Nodes (11): on, push, schedule, workflow_dispatch, workflow_run, branches, paths, cron (+3 more)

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

### Community 104 - "banner"
Cohesion: 0.17
Nodes (11): alpha_bbox(), app_mark(), banner(), canvas(), free_icon(), Hero, over(), shadow_layer() (+3 more)

### Community 105 - "screens.js"
Cohesion: 0.12
Nodes (33): brandRows(), BRANDS, capLive(), casing(), ccMem, ccOf(), chBase(), chName() (+25 more)

### Community 106 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 107 - "steps"
Cohesion: 0.20
Nodes (10): jobs, preview, runs-on, steps, timeout-minutes, if, name, run (+2 more)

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
Cohesion: 0.17
Nodes (11): concurrency, group, name, on, push, workflow_dispatch, permissions, contents (+3 more)

### Community 112 - "mac"
Cohesion: 0.40
Nodes (5): mac, continue-on-error, name, runs-on, timeout-minutes

### Community 114 - "boot"
Cohesion: 0.17
Nodes (18): cnReady(), cnSprites, loading, markUrl, calm(), closeAudio(), holdHome(), leaver() (+10 more)

### Community 118 - "steps"
Cohesion: 0.20
Nodes (10): FILM, IPTV_PASS, IPTV_URL, IPTV_USER, steps, env, name, run (+2 more)

### Community 119 - "film-test.yml"
Cohesion: 0.22
Nodes (8): concurrency, runs-on, timeout-minutes, jobs, film, name, permissions, contents

### Community 120 - "homerow.js"
Cohesion: 0.24
Nodes (11): Reprise instantanée Android (4 déc.), homeRowInit(), launch(), publishHome(), liveRecent(), isNative, isTv, leave() (+3 more)

### Community 121 - "introdb.js"
Cohesion: 0.39
Nodes (8): first(), keyOf(), loadMarks(), marksOf(), mem, pack(), parse(), sec()

### Community 122 - "tvtab.js"
Cohesion: 0.20
Nodes (27): 29-30 décembre (nuit) : onglet TV refait, quatre vues, 30 déc. 2026 : onglet TV adapté à chaque support, eventInfo(), hm(), tint(), isLiked(), likes(), epgDrop() (+19 more)

### Community 123 - "film"
Cohesion: 0.22
Nodes (9): default, description, film, on, push, workflow_dispatch, branches, paths (+1 more)

### Community 124 - "loginView"
Cohesion: 0.18
Nodes (14): 30 déc. (matin) : « Serveur injoignable » et téléchargements, connect(), defaultProxy(), parseAccount(), setProxy(), dlButton(), dlDone(), dlWire() (+6 more)

### Community 125 - "UpdatePlugin"
Cohesion: 0.20
Nodes (8): UpdatePlugin, graphify, Potimarron TV : consignes pour Claude, Règles, Structure, Vérifier, Économiser les jetons, Écrans de démarrage, installation, mise à jour (3 déc.)

### Community 126 - "sport.test.js"
Cohesion: 0.12
Nodes (18): vitest, clockOf(), compOf(), isBig(), keysOf(), nick(), nickName(), parseEvents() (+10 more)

### Community 128 - "login"
Cohesion: 0.52
Nodes (6): login(), day(), infoLine(), keepInfo(), readInfo(), trouble()

### Community 129 - "Lot « Direct, séries, réglages » (3 déc.)"
Cohesion: 0.09
Nodes (83): 27 déc. 2026 : améliorations issues de l'audit par personas, Lot « Direct, séries, réglages » (3 déc.), serverTz(), buildCatalogPane(), prebuild(), showTab(), $, fmt() (+75 more)

### Community 130 - "sportRows"
Cohesion: 0.42
Nodes (9): loadKept, loadRuns(), matches(), loadTv(), busyPlaying(), sportRows(), draw(), load() (+1 more)

### Community 131 - "steps"
Cohesion: 0.25
Nodes (8): X, env, if, name, run, uses, working-directory, steps

### Community 132 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.29
Nodes (5): mono_layer(), part(), Ce que fabrique `build_brand.py`, Potimarron : rendu 3D, animation et logos, Refaire les images après un changement (couleur, forme, éclairage dans `scene.html`)

### Community 133 - ".buildPanel"
Cohesion: 0.09
Nodes (6): Backlog (à faire plus tard, proprement), Outils installés pour économiser des jetons, Où on en est, Règles et pièges à retenir, À faire / idées, État du projet (au 23 décembre 2026)

### Community 134 - "gradlew script"
Cohesion: 0.18
Nodes (8): name, on, push, workflow_dispatch, permissions, contents, branches, paths

## Knowledge Gaps
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `État du projet (au 5 décembre 2026)` connect `État du projet (au 5 décembre 2026)` to `potimarron.lua`, `PlayerActivity`, `api.js`, `detailui.js`, `quality.js`, `tvpage.js`, `rows.js`, `nav.js`, `mpv.js`, `main.js`, `app.js`, `heroui.js`, `livetv.js`, `app.js`, `rows.js`, `sportRows`, `.dp`, `sportdata.js`, `open`, `downloadsui.js`, `screens.js`, `boot`, `homerow.js`, `tvtab.js`, `loginView`, `UpdatePlugin`, `Lot « Direct, séries, réglages » (3 déc.)`, `sportRows`, `.buildPanel`?**
  _High betweenness centrality (0.192) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `PlayerActivity` (e.g. with `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé` and `27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows)`) actually correct?**
  _`PlayerActivity` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Should `potimarron.lua` be split into smaller, more focused modules?**
  _Cohesion score 0.052966322594098635 - nodes in this community are weakly interconnected._
- **Why does `PlayerActivity` connect `PlayerActivity` to `DownloadService.java`, `PlayerActivity.java`, `api.js`, `Icon`, `heroui.js`, `État du projet (au 5 décembre 2026)`, `VlcPlayer`, `.dp`, `.onStart`, `android.view.MotionEvent`, `Lot « Direct, séries, réglages » (3 déc.)`, `.buildPanel`, `Pick`?**
  _High betweenness centrality (0.170) - this node is a cross-community bridge._
- **Are the 148 inferred relationships involving `Lot « Direct, séries, réglages » (3 déc.)` (e.g. with `.immersive()` and `NativePlayerPlugin`) actually correct?**
  _`Lot « Direct, séries, réglages » (3 déc.)` has 148 INFERRED edges - model-reasoned connections that need verification._
- **Should `DownloadService.java` be split into smaller, more focused modules?**
  _Cohesion score 0.0873015873015873 - nodes in this community are weakly interconnected._
- **Why does `Lot « Direct, séries, réglages » (3 déc.)` connect `Lot « Direct, séries, réglages » (3 déc.)` to `potimarron.lua`, `teams.js`, `PlayerActivity.java`, `PlayerActivity`, `api.js`, `detailui.js`, `rows.js`, `nav.js`, `package.json`, `app.js`, `heroui.js`, `État du projet (au 5 décembre 2026)`, `livetv.js`, `app.js`, `preview.js`, `rows.js`, `features.test.js`, `open`, `screens.js`, `boot`, `homerow.js`, `tvtab.js`, `android.view.MotionEvent`, `.buildPanel`?**
  _High betweenness centrality (0.167) - this node is a cross-community bridge._