# Graph Report - IPTV_MAX_HOMEMADE  (2026-12-29)

## Corpus Check
- 168 files · ~225,269 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .xml 9, .woff2 9, (none) 5)

## Summary
- 2964 nodes · 7603 edges · 135 communities (112 shown, 23 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 429 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `58d56b71`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- potimarron.lua
- teams.js
- PlayerActivity.java
- api.js
- tmdb.js
- download.mjs
- with
- quality.js
- fill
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
- DownloadPlugin.java
- build
- with
- steps
- app.js
- Icon
- build.mjs
- android
- DownloadService
- Potimarron : rendu 3D, animation et logos
- prefetch.js
- netdiag.js
- jobs
- env
- État du projet (au 5 décembre 2026)
- draw_bottom
- models.py
- updates
- with
- windows
- lecteur
- playback.js
- steps
- screens.js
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
- redraw
- gradlew script
- sportRows
- Lot « Direct, séries, réglages » (3 déc.)
- e2e/README.md
- $
- notes-neutres.yml
- mac-lecture.cjs
- worker-sync/sync.js
- PlayerActivity
- features.test.js
- film_test.sh
- android
- ordinateur.mjs
- steps
- server.mjs
- sportdata.js
- heroui.js
- store.js
- jobs
- downloadsui.js
- ajout
- on
- ref_node_fs
- jobs
- with
- mac.yml
- on
- linux
- with
- MainActivity.java
- screens.js
- with
- norm
- mac
- relance
- .__init__
- release.yml
- mac
- .onStart
- core.test.js
- appareils3d/README.md
- env
- com.getcapacitor.PluginCall
- log
- Où on en est
- Pick
- introdb.js
- tvtab.js
- gradlew script
- k_enter
- demovod.js
- sport.test.js
- android.view.MotionEvent
- Potimarron : rendu 3D, animation et logos
- touchui.js
- av_options
- h
- android.view.ScaleGestureDetector
- bg4k/README.md
- Potimarron TV : consignes pour Claude

## God Nodes (most connected - your core abstractions)
1. `PlayerActivity` - 161 edges
2. `$` - 109 edges
3. `h()` - 86 edges
4. `focus()` - 71 edges
5. `esc()` - 62 edges
6. `open()` - 61 edges
7. `norm()` - 46 edges
8. `sportRows()` - 46 edges
9. `current()` - 43 edges
10. `VlcPlayer` - 41 edges

## Surprising Connections (you probably didn't know these)
- `Structure` --references--> `UpdatePlugin`  [INFERRED]
  CLAUDE.md → android/app/src/main/java/com/cocolegeek/flux/UpdatePlugin.java
- `14 déc. 2026 (soir) : aperçu des chaînes` --references--> `liveNow()`  [INFERRED]
  docs/HISTORIQUE.md → src/livetv.js
- `29 décembre : préchargement (programmes, matchs, vignettes)` --references--> `getImage()`  [INFERRED]
  docs/HISTORIQUE.md → src/rows.js
- `Ce que fabrique `build_brand.py`` --references--> `logoMark()`  [INFERRED]
  tools/pumpkin/README.md → src/screens.js
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `swBuild()`  [INFERRED]
  docs/HISTORIQUE.md → vite.config.js

## Import Cycles
- 2-file cycle: `src/detailui.js -> src/heroui.js -> src/detailui.js`
- 2-file cycle: `src/detailui.js -> src/rows.js -> src/detailui.js`
- 2-file cycle: `src/heroui.js -> src/rows.js -> src/heroui.js`
- 2-file cycle: `src/homerow.js -> src/livetv.js -> src/homerow.js`
- 2-file cycle: `src/livetv.js -> src/playback.js -> src/livetv.js`
- 2-file cycle: `src/livetv.js -> src/rows.js -> src/livetv.js`
- 2-file cycle: `src/playback.js -> src/preview.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/touchui.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/playerpanels.js -> src/playback.js`
- 2-file cycle: `src/guide.js -> src/rows.js -> src/guide.js`
- 2-file cycle: `src/app.js -> src/livetv.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/tvtab.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/detailui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/discover.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/rows.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/settingsui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/playback.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/downloadsui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/heroui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/profilesui.js -> src/app.js`

## Communities (135 total, 23 thin omitted)

### Community 0 - "potimarron.lua"
Cohesion: 0.11
Nodes (34): activity(), behind(), behind_s(), cycle_aspect(), ep_title(), esc(), go_live(), goto_index() (+26 more)

### Community 1 - "teams.js"
Cohesion: 0.14
Nodes (20): matchInfo(), mem, num(), parseInfo(), RES, STATS, ESPN, frName() (+12 more)

### Community 5 - "api.js"
Cohesion: 0.11
Nodes (31): 27 déc. 2026 : améliorations issues de l'audit par personas, base(), bgQ, bgRun(), call(), decEpg(), defaultProxy(), DEMO_M3U (+23 more)

### Community 6 - "tmdb.js"
Cohesion: 0.11
Nodes (38): AFTER_DET, bestTrailer(), cache, cap1(), collection(), collMem, DEF, detailMem (+30 more)

### Community 7 - "download.mjs"
Cohesion: 0.17
Nodes (18): adb(), connect(), consoleLines, diag(), ev(), front(), home(), inPlayer() (+10 more)

### Community 8 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 9 - "quality.js"
Cohesion: 0.08
Nodes (41): Performance et cache (3 déc.), ALIAS, aliases(), AUDIO_TAGS, BARE_RE, bestTitle(), BKP_RE, catsOf() (+33 more)

### Community 10 - "fill"
Cohesion: 0.24
Nodes (20): f1(), ICON.aspect(), ICON.back(), ICON.cc(), ICON.check(), ICON.chev(), ICON.fullscreen(), ICON.gear() (+12 more)

### Community 11 - "with"
Cohesion: 0.06
Nodes (34): jobs, preview, name, on, push, workflow_dispatch, permissions, contents (+26 more)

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
Cohesion: 0.12
Nodes (41): 29 décembre (minuit) : tuiles de match neutres, face à face, isLive(), isSoon(), langOf(), SPORTS, US, chanName(), clock() (+33 more)

### Community 17 - "rows.js"
Cohesion: 0.09
Nodes (39): 28 déc. 2026 : avancement des épisodes, catSel, panes, discoverRows(), found(), lastSeen(), ref(), refreshDiscover() (+31 more)

### Community 18 - "nav.js"
Cohesion: 0.11
Nodes (34): ahead(), centerX(), closestX(), endGlide(), glide(), glideOf(), glides, goBackTrail() (+26 more)

### Community 19 - "e2e/android.mjs"
Cohesion: 0.19
Nodes (14): click(), count(), report(), scenario(), sleep(), until(), { chromium }, KEYS (+6 more)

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
Cohesion: 0.16
Nodes (17): args(), connect(), crypto, fetchEpg(), fs, LANGS, languages(), linuxEnv() (+9 more)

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
Cohesion: 0.05
Nodes (41): 27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows), Reprise instantanée Android (4 déc.), dependencies, @capacitor/android@^7.6.11, @capacitor/app@^7.1.2, @capacitor/core@^7.6.11, hls.js@1.5.17, mpegts.js@1.7.3 (+33 more)

### Community 30 - "render.js"
Cohesion: 0.11
Nodes (13): { chromium }, fs, http, MIME, path, [prefix, part = 'all', yawsArg = '0', w = '900', h = '900', pitch = '0', n = '6'], srv, runall.sh script (+5 more)

### Community 31 - "DownloadPlugin.java"
Cohesion: 0.10
Nodes (4): HomeRowPlugin, NativePlayerPlugin, UpdatePlugin, Écrans de démarrage, installation, mise à jour (3 déc.)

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
Cohesion: 0.07
Nodes (51): 27 déc. 2026 : Réglages épurés et aperçu des sous-titres, 27 déc. 2026 : version Linux, lecture réelle avant publication, app, applyMenu(), applyText(), logText(), abList(), aboutView() (+43 more)

### Community 36 - "Icon"
Cohesion: 0.13
Nodes (5): Bar, Icon, View.OnLayoutChangeListener, android.view.ViewOutlineProvider, Slider

### Community 37 - "build.mjs"
Cohesion: 0.25
Nodes (7): best, ch, from, list, ORDER, out, rank()

### Community 38 - "android"
Cohesion: 0.33
Nodes (6): env, needs, runs-on, APP_BUILD, APP_VERSION, android

### Community 39 - "DownloadService"
Cohesion: 0.18
Nodes (3): DownloadService, Job, Listener

### Community 40 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.16
Nodes (12): { app, shell }, buildOf(), download(), fetchUpdate(), find(), fs, getJson(), https (+4 more)

### Community 41 - "prefetch.js"
Cohesion: 0.16
Nodes (24): 29-30 décembre (nuit) : onglet TV refait, quatre vues, buildCatalogPane(), failing(), seriesToWarm(), homeRowInit(), launch(), publishHome(), liveCand() (+16 more)

### Community 42 - "netdiag.js"
Cohesion: 0.33
Nodes (4): diagnose(), dns, net, tcp()

### Community 43 - "jobs"
Cohesion: 0.33
Nodes (6): jobs, version, build, label, outputs, runs-on

### Community 44 - "env"
Cohesion: 0.17
Nodes (12): GH_TOKEN, KEYSTORE_B64, KEYSTORE_PASSWORD, LABEL, VERSION, VERSION_LABEL, VITE_BUILD, VITE_PROXY_URL (+4 more)

### Community 45 - "État du projet (au 5 décembre 2026)"
Cohesion: 0.09
Nodes (22): av_apply(), 10 déc. 2026 : synchronisation réactivée, 14 déc. 2026 (soir) : aperçu des chaînes, 22 déc. : démo réelle, audit navigation, ouverture épurée, 22 déc. (suite) : tests par support, irritants, aperçu au doigt, 24 déc. 2026 : ménage du dépôt (rien de visible), 24 déc. 2026 : pages Télécharger et installation Mac refaites, 27 déc. 2026 : APK Android allégé (bibliothèques natives compressées) (+14 more)

### Community 46 - "draw_bottom"
Cohesion: 0.22
Nodes (30): a2(), button(), c3(), circ(), clamp(), draw_bottom(), draw_bottom_vod(), draw_center() (+22 more)

### Community 48 - "updates"
Cohesion: 0.25
Nodes (7): interval, updates, directory, open-pull-requests-limit, package-ecosystem, schedule, version

### Community 49 - "with"
Cohesion: 0.06
Nodes (36): SEUL, arch, profile, support, target, lecture, name, runs-on (+28 more)

### Community 50 - "windows"
Cohesion: 0.33
Nodes (6): MPV_SHA256, MPV_URL, windows, env, needs, runs-on

### Community 51 - "lecteur"
Cohesion: 0.11
Nodes (18): GH_TOKEN, jobs, lecteur, runs-on, steps, strategy, timeout-minutes, os (+10 more)

### Community 52 - "playback.js"
Cohesion: 0.10
Nodes (39): dropPane(), goHome(), setCat(), showTab(), EYE, ICONS, TI, pushRecent() (+31 more)

### Community 53 - "steps"
Cohesion: 0.09
Nodes (21): env, runs-on, steps, CF_ACCOUNT, CF_TOKEN, jobs, deploy, name (+13 more)

### Community 54 - "screens.js"
Cohesion: 0.15
Nodes (20): Nom et design (3 déc.), cnReady(), cnSprites, loading, markUrl, calm(), closeAudio(), fillNotes() (+12 more)

### Community 55 - "app.js"
Cohesion: 0.14
Nodes (24): clearSeries(), keepSeries(), boot(), catAt(), catSig(), ckey(), demoAsked, dlBadge() (+16 more)

### Community 56 - "pumpkin/package.json"
Cohesion: 0.40
Nodes (4): description, name, private, type

### Community 57 - "tv_preview.sh"
Cohesion: 0.90
Nodes (4): key(), pistes(), tv_preview.sh script, shot()

### Community 58 - "gradlew script"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, workflow_dispatch, permissions (+3 more)

### Community 59 - "fetch"
Cohesion: 0.67
Nodes (3): CORS, fetch(), text()

### Community 67 - "telechargement-test.yml"
Cohesion: 0.10
Nodes (19): concurrency, env, runs-on, steps, timeout-minutes, IPTV_PASS, IPTV_URL, IPTV_USER (+11 more)

### Community 68 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.12
Nodes (23): alpha_bbox(), android(), app_mark(), banner(), canvas(), circle_mask(), free_icon(), Hero (+15 more)

### Community 69 - "env"
Cohesion: 0.15
Nodes (17): steps, ESSAI, GH_TOKEN, TAG, VITE_PROXY_URL, VITE_SYNC_URL, VITE_TMDB_KEY, steps (+9 more)

### Community 71 - "desktop/downloads.js"
Cohesion: 0.15
Nodes (14): fetchPart(), FINAL, fs, http, https, path, pump(), remove() (+6 more)

### Community 72 - "steps"
Cohesion: 0.17
Nodes (17): steps, GH_TOKEN, VITE_PROXY_URL, VITE_SYNC_URL, VITE_TMDB_KEY, steps, steps, continue-on-error (+9 more)

### Community 73 - "reprise.mjs"
Cohesion: 0.14
Nodes (12): acct, cases, data, { _electron }, exe, film, FILMS, frame (+4 more)

### Community 74 - "redraw"
Cohesion: 0.13
Nodes (26): add_volume(), channel(), close_menu(), k_back(), k_down(), k_up(), langs_pick(), langs_rows() (+18 more)

### Community 75 - "gradlew script"
Cohesion: 0.13
Nodes (12): concurrency, cancel-in-progress, group, jobs, name, on, push, workflow_dispatch (+4 more)

### Community 76 - "sportRows"
Cohesion: 0.13
Nodes (18): VlcPlayerActivity, 23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé, group(), loadCatalog(), loadM3u(), parseM3u(), fillLogos(), index() (+10 more)

### Community 77 - "Lot « Direct, séries, réglages » (3 déc.)"
Cohesion: 0.22
Nodes (27): Lot « Direct, séries, réglages » (3 déc.), actorView(), byAdded(), creditLookup(), matchCredits(), plotMore(), top(), cardEl() (+19 more)

### Community 79 - "$"
Cohesion: 0.17
Nodes (41): catBar(), pickCat(), chooseSheet(), closeDetail(), sameCard(), takeOver(), topOf(), $ (+33 more)

### Community 80 - "notes-neutres.yml"
Cohesion: 0.13
Nodes (14): runs-on, steps, GH_TOKEN, jobs, clean, name, on, push (+6 more)

### Community 81 - "mac-lecture.cjs"
Cohesion: 0.13
Nodes (14): mpvBin(), data, details(), { execFileSync }, file, fin(), fs, http (+6 more)

### Community 82 - "worker-sync/sync.js"
Cohesion: 0.67
Nodes (3): CORS, fetch(), reply()

### Community 83 - "PlayerActivity"
Cohesion: 0.08
Nodes (3): PlayerActivity, 28 déc. 2026 : sélection des épisodes, 28 déc. 2026 : vignettes des épisodes dans les lecteurs

### Community 84 - "features.test.js"
Cohesion: 0.21
Nodes (24): addProfile(), clean(), currentProfile(), dropProfile(), isMain(), nameError(), OWN, profiles() (+16 more)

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
Cohesion: 0.14
Nodes (13): create, FILM, reply(), api(), build(), cat(), ff(), MOVIES (+5 more)

### Community 90 - "sportdata.js"
Cohesion: 0.07
Nodes (47): aged(), ALIAS, CC_RANK, channelIndex(), COMPS, CP, ctx(), DZ_ES (+39 more)

### Community 91 - "heroui.js"
Cohesion: 0.14
Nodes (27): Lecteur (Android / TV / Windows), demoSeries(), maybeQuiet(), seriesInfo(), siKey(), vodInfo(), prebuild(), warmUp() (+19 more)

### Community 92 - "store.js"
Cohesion: 0.14
Nodes (23): account, defaults, get(), m3u, set(), tmdbKey, watchSet(), base() (+15 more)

### Community 93 - "jobs"
Cohesion: 0.22
Nodes (9): jobs, web, windows, name, runs-on, timeout-minutes, name, runs-on (+1 more)

### Community 94 - "downloadsui.js"
Cohesion: 0.08
Nodes (65): 30 déc. 2026 : téléchargements hors connexion (Android téléphone et tablette), again(), all(), amend(), busy(), canDownload, freeSpace(), get() (+57 more)

### Community 95 - "ajout"
Cohesion: 0.18
Nodes (10): if, needs, permissions, runs-on, concurrency, group, ajout, name (+2 more)

### Community 96 - "on"
Cohesion: 0.18
Nodes (11): on, push, schedule, workflow_dispatch, workflow_run, branches, paths, cron (+3 more)

### Community 97 - "ref_node_fs"
Cohesion: 0.13
Nodes (9): adb(), bad, connect(), KEYS, waiting, { chromium }, server, SIZES0 (+1 more)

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

### Community 105 - "screens.js"
Cohesion: 0.08
Nodes (55): brandRows(), BRANDS, capLive(), casing(), ccMem, ccOf(), chBase(), chName() (+47 more)

### Community 106 - "with"
Cohesion: 0.08
Nodes (24): X, env, if, name, run, uses, with, working-directory (+16 more)

### Community 107 - "norm"
Cohesion: 0.15
Nodes (20): 29 déc. 2026 (nuit) : audit de toute l'app en mode TV, Tennis, 29 déc. 2026 (soir) : espace Sport plus clair, tvsCol(), bare(), covers(), full(), has(), keysOf() (+12 more)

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

### Community 114 - "core.test.js"
Cohesion: 0.29
Nodes (7): publish, permissions, contents, if, needs, permissions, runs-on

### Community 118 - "log"
Cohesion: 0.24
Nodes (6): proxied, lines, log(), mask(), save(), createPlayer()

### Community 119 - "Où on en est"
Cohesion: 0.13
Nodes (15): 29 décembre (20 h 40) : grands rendez-vous français, 29 décembre (suite) : gros matchs, épisodes, démarrage, Backlog (à faire plus tard, proprement), Outils installés pour économiser des jetons, Où on en est, Règles et pièges à retenir, À faire / idées, État du projet (au 23 décembre 2026) (+7 more)

### Community 121 - "introdb.js"
Cohesion: 0.27
Nodes (11): first(), keyOf(), loadMarks(), marksOf(), mem, pack(), parse(), sec() (+3 more)

### Community 122 - "tvtab.js"
Cohesion: 0.15
Nodes (39): eventInfo(), downloading(), hm(), loadArt(), isLiked(), likeKey(), likes(), liveSearchBar() (+31 more)

### Community 123 - "gradlew script"
Cohesion: 0.15
Nodes (12): jobs, telechargement, name, on, push, workflow_dispatch, permissions, contents (+4 more)

### Community 124 - "k_enter"
Cohesion: 0.19
Nodes (14): draw_top_vod(), exact_now(), intro_chapter(), intro_due(), k_enter(), learn(), learn_early(), marks_now() (+6 more)

### Community 125 - "demovod.js"
Cohesion: 0.48
Nodes (6): demoEpisodes(), demoVod(), img(), MOVIES, SHOWS, url()

### Community 126 - "sport.test.js"
Cohesion: 0.09
Nodes (24): 29 décembre (19 h) : aiguillage match → chaîne, bigEvent(), EVENTS, plain(), clockOf(), compOf(), parseEvents(), loadTv() (+16 more)

### Community 128 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.29
Nodes (5): mono_layer(), part(), Ce que fabrique `build_brand.py`, Potimarron : rendu 3D, animation et logos, Refaire les images après un changement (couleur, forme, éclairage dans `scene.html`)

### Community 129 - "touchui.js"
Cohesion: 0.19
Nodes (28): 27 déc. 2026 (soir) : avance maintenue, Échap, fin d'épisode, replayUrl(), serverStamp(), fmt(), canReplay(), liveRange(), lv, lvLag() (+20 more)

### Community 130 - "av_options"
Cohesion: 0.32
Nodes (8): av_options(), best_sub(), current_track(), is_fr(), lang_name(), sub_is_on(), sub_score(), tracks()

### Community 132 - "h"
Cohesion: 0.09
Nodes (43): 22 déc. (suite) : la suite après la lecture, preloadWarm(), backToCard(), byRating(), chooseSeason(), episodesOf(), fillDetails(), fillTitles() (+35 more)

### Community 136 - "Potimarron TV : consignes pour Claude"
Cohesion: 0.29
Nodes (6): graphify, Potimarron TV : consignes pour Claude, Règles, Structure, Vérifier, Économiser les jetons

## Knowledge Gaps
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `État du projet (au 5 décembre 2026)` connect `État du projet (au 5 décembre 2026)` to `potimarron.lua`, `PlayerActivity`, `api.js`, `tmdb.js`, `quality.js`, `fill`, `tvpage.js`, `rows.js`, `main.js`, `package.json`, `DownloadPlugin.java`, `app.js`, `prefetch.js`, `draw_bottom`, `playback.js`, `screens.js`, `app.js`, `sportRows`, `Lot « Direct, séries, réglages » (3 déc.)`, `$`, `PlayerActivity`, `heroui.js`, `downloadsui.js`, `screens.js`, `norm`, `Où on en est`, `k_enter`, `sport.test.js`, `touchui.js`, `av_options`, `h`?**
  _High betweenness centrality (0.193) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `PlayerActivity` (e.g. with `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé` and `27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows)`) actually correct?**
  _`PlayerActivity` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Should `potimarron.lua` be split into smaller, more focused modules?**
  _Cohesion score 0.10609756097560975 - nodes in this community are weakly interconnected._
- **Why does `PlayerActivity` connect `PlayerActivity` to `PlayerActivity.java`, `PlayerActivity`, `package.json`, `Icon`, `État du projet (au 5 décembre 2026)`, `VlcPlayer`, `sportRows`, `Lot « Direct, séries, réglages » (3 déc.)`, `heroui.js`, `MainActivity.java`, `.onStart`, `Où on en est`, `Pick`, `android.view.MotionEvent`, `touchui.js`, `android.view.ScaleGestureDetector`?**
  _High betweenness centrality (0.141) - this node is a cross-community bridge._
- **Are the 148 inferred relationships involving `Lot « Direct, séries, réglages » (3 déc.)` (e.g. with `.immersive()` and `NativePlayerPlugin`) actually correct?**
  _`Lot « Direct, séries, réglages » (3 déc.)` has 148 INFERRED edges - model-reasoned connections that need verification._
- **Should `teams.js` be split into smaller, more focused modules?**
  _Cohesion score 0.14492753623188406 - nodes in this community are weakly interconnected._
- **Why does `Lot « Direct, séries, réglages » (3 déc.)` connect `Lot « Direct, séries, réglages » (3 déc.)` to `potimarron.lua`, `teams.js`, `PlayerActivity`, `api.js`, `tmdb.js`, `rows.js`, `nav.js`, `package.json`, `DownloadPlugin.java`, `app.js`, `prefetch.js`, `État du projet (au 5 décembre 2026)`, `draw_bottom`, `playback.js`, `screens.js`, `app.js`, `redraw`, `sportRows`, `$`, `PlayerActivity`, `heroui.js`, `ref_node_fs`, `MainActivity.java`, `screens.js`, `tvtab.js`, `android.view.MotionEvent`, `touchui.js`, `av_options`, `h`?**
  _High betweenness centrality (0.136) - this node is a cross-community bridge._