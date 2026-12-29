# Graph Report - IPTV_MAX_HOMEMADE  (2026-12-29)

## Corpus Check
- 155 files · ~208,095 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .xml 9, .woff2 9, (none) 5)

## Summary
- 2691 nodes · 6816 edges · 124 communities (103 shown, 21 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 398 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5396cfaa`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- potimarron.lua
- playback.js
- Lot « Direct, séries, réglages » (3 déc.)
- PlayerActivity.java
- PlayerActivity
- api.js
- tmdb.js
- screens.js
- with
- quality.js
- UpdatePlugin.java
- with
- pages.yml
- steps
- testbed/android.mjs
- livetv.js
- tvpage.js
- app.js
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
- playback.js
- build
- with
- steps
- app.js
- Icon
- build.mjs
- android
- app.js
- Potimarron : rendu 3D, animation et logos
- État du projet (au 5 décembre 2026)
- netdiag.js
- jobs
- env
- État du projet (au 5 décembre 2026)
- banner
- models.py
- updates
- with
- windows
- lecteur
- log
- steps
- boot
- preview.js
- pumpkin/package.json
- tv_preview.sh
- gradlew script
- fetch
- .claude/CLAUDE.md
- h
- Potimarron : rendu 3D, animation et logos
- env
- VlcPlayer
- livesearch.js
- steps
- reprise.mjs
- features.test.js
- tvguide.js
- sportRows
- tv-preview.yml
- e2e/README.md
- film
- notes-neutres.yml
- mac-lecture.cjs
- worker-sync/sync.js
- PlayerActivity
- steps
- film_test.sh
- android
- ordinateur.mjs
- steps
- server.mjs
- sportdata.js
- demovod.js
- core.test.js
- jobs
- android.view.ScaleGestureDetector
- ajout
- on
- ref_node_fs
- jobs
- with
- mac.yml
- on
- linux
- with
- stills.js
- channels.js
- sport.test.js
- mac
- relance
- .__init__
- release.yml
- mac
- .onStart
- core.test.js
- appareils3d/README.md
- env
- steps
- env
- État du projet (au 23 décembre 2026)
- Pick
- plainGet
- gradlew script
- h
- bg4k/README.md

## God Nodes (most connected - your core abstractions)
1. `PlayerActivity` - 161 edges
2. `$` - 100 edges
3. `h()` - 72 edges
4. `focus()` - 63 edges
5. `open()` - 57 edges
6. `esc()` - 54 edges
7. `sportRows()` - 44 edges
8. `norm()` - 44 edges
9. `VlcPlayer` - 41 edges
10. `redraw()` - 40 edges

## Surprising Connections (you probably didn't know these)
- `14 déc. 2026 (soir) : aperçu des chaînes` --references--> `liveNow()`  [INFERRED]
  docs/HISTORIQUE.md → src/livetv.js
- `29 décembre : préchargement (programmes, matchs, vignettes)` --references--> `getImage()`  [INFERRED]
  docs/HISTORIQUE.md → src/rows.js
- `Nom et design (3 déc.)` --references--> `logoMark()`  [INFERRED]
  docs/HISTORIQUE.md → src/screens.js
- `Ce que fabrique `build_brand.py`` --references--> `logoMark()`  [INFERRED]
  tools/pumpkin/README.md → src/screens.js
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `swBuild()`  [INFERRED]
  docs/HISTORIQUE.md → vite.config.js

## Import Cycles
- 2-file cycle: `src/app.js -> src/detailui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/discover.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/heroui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/livetv.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/playback.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/profilesui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/rows.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/settingsui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/tvpage.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/ui.js -> src/app.js`
- 2-file cycle: `src/detailui.js -> src/heroui.js -> src/detailui.js`
- 2-file cycle: `src/detailui.js -> src/rows.js -> src/detailui.js`
- 2-file cycle: `src/endscreen.js -> src/playback.js -> src/endscreen.js`
- 2-file cycle: `src/heroui.js -> src/rows.js -> src/heroui.js`
- 2-file cycle: `src/livetv.js -> src/playback.js -> src/livetv.js`
- 2-file cycle: `src/livetv.js -> src/rows.js -> src/livetv.js`
- 2-file cycle: `src/playback.js -> src/playerpanels.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/preview.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/touchui.js -> src/playback.js`
- 2-file cycle: `src/preview.js -> src/rows.js -> src/preview.js`

## Communities (124 total, 21 thin omitted)

### Community 0 - "potimarron.lua"
Cohesion: 0.05
Nodes (132): a2(), activity(), add_volume(), av_apply(), av_options(), behind(), behind_s(), best_sub() (+124 more)

### Community 1 - "playback.js"
Cohesion: 0.10
Nodes (75): 27 déc. 2026 : améliorations issues de l'audit par personas, 28 déc. 2026 : avancement des épisodes, $, fmt(), hm(), pack(), epPct(), epRec() (+67 more)

### Community 2 - "Lot « Direct, séries, réglages » (3 déc.)"
Cohesion: 0.09
Nodes (46): 22 déc. (suite) : la suite après la lecture, Lecteur (Android / TV / Windows), Lot « Direct, séries, réglages » (3 déc.), quickIntro(), backToCard(), chooseSeason(), closeDetail(), episodesOf() (+38 more)

### Community 5 - "api.js"
Cohesion: 0.11
Nodes (31): 29 décembre (suite) : gros matchs, épisodes, démarrage, base(), bgChain, call(), decEpg(), defaultProxy(), DEMO_M3U, demoCatalog() (+23 more)

### Community 6 - "tmdb.js"
Cohesion: 0.11
Nodes (37): AFTER_DET, bestTrailer(), cache, cap1(), collection(), collMem, DEF, detailMem (+29 more)

### Community 7 - "screens.js"
Cohesion: 0.19
Nodes (16): cnReady(), cnSprites, loading, markUrl, calm(), closeAudio(), holdHome(), leaver() (+8 more)

### Community 8 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 9 - "quality.js"
Cohesion: 0.09
Nodes (37): ALIAS, aliases(), AUDIO_TAGS, BARE_RE, bestTitle(), BKP_RE, catsOf(), compact() (+29 more)

### Community 10 - "UpdatePlugin.java"
Cohesion: 0.07
Nodes (11): HomeRowPlugin, NativePlayerPlugin, UpdatePlugin, graphify, Potimarron TV : consignes pour Claude, Règles, Structure, Vérifier (+3 more)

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

### Community 15 - "livetv.js"
Cohesion: 0.21
Nodes (15): LIVE_GROUPS, PRIO, current(), epgAlts(), epgLive, epgMem, epgNow(), epgPeek() (+7 more)

### Community 16 - "tvpage.js"
Cohesion: 0.13
Nodes (39): 29 déc. 2026 (soir) : espace Sport plus clair, hash(), playerOpen(), isLive(), isSoon(), langOf(), SPORTS, US (+31 more)

### Community 17 - "app.js"
Cohesion: 0.11
Nodes (46): @capacitor/core, preloadWarm(), warmUp(), discoverRows(), found(), failing(), episodeThumbs(), seriesToWarm() (+38 more)

### Community 18 - "nav.js"
Cohesion: 0.12
Nodes (32): 29 déc. 2026 (nuit) : audit de toute l'app en mode TV, Tennis, ahead(), centerX(), closestX(), endGlide(), glide(), glideOf(), glides (+24 more)

### Community 19 - "e2e/android.mjs"
Cohesion: 0.17
Nodes (15): adb(), bad, connect(), KEYS, waiting, click(), count(), report() (+7 more)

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
Cohesion: 0.14
Nodes (14): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+6 more)

### Community 28 - "main.js"
Cohesion: 0.12
Nodes (18): { app, BrowserWindow, ipcMain, protocol, net, session, dialog, Menu, shell }, { autoUpdater }, checkNow(), createWindow(), downloadNow(), logFile(), macCheck(), macDownload() (+10 more)

### Community 29 - "package.json"
Cohesion: 0.08
Nodes (32): dependencies, @capacitor/android@^7.6.11, @capacitor/app@^7.1.2, @capacitor/core@^7.6.11, hls.js@1.5.17, mpegts.js@1.7.3, devDependencies, @capacitor/cli@^7.6.11 (+24 more)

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
Cohesion: 0.07
Nodes (54): 27 déc. 2026 : Réglages épurés et aperçu des sous-titres, app, applyMenu(), applyText(), logText(), abList(), aboutView(), actionRow() (+46 more)

### Community 36 - "Icon"
Cohesion: 0.12
Nodes (5): Bar, Icon, View.OnLayoutChangeListener, android.view.ViewOutlineProvider, Slider

### Community 37 - "build.mjs"
Cohesion: 0.25
Nodes (7): best, ch, from, list, ORDER, out, rank()

### Community 38 - "android"
Cohesion: 0.33
Nodes (6): env, needs, runs-on, APP_BUILD, APP_VERSION, android

### Community 39 - "app.js"
Cohesion: 0.11
Nodes (25): catSel, demoAsked, dropPane(), goHome(), isLink(), setCat(), shell(), showTab() (+17 more)

### Community 40 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.18
Nodes (12): { app, shell }, buildOf(), download(), fetchUpdate(), find(), fs, getJson(), https (+4 more)

### Community 41 - "État du projet (au 5 décembre 2026)"
Cohesion: 0.20
Nodes (18): bare(), covers(), full(), has(), kinds(), linkMatch(), named(), names() (+10 more)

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
Cohesion: 0.08
Nodes (23): VlcPlayerActivity, 10 déc. 2026 : synchronisation réactivée, 14 déc. 2026 (soir) : aperçu des chaînes, 22 déc. : démo réelle, audit navigation, ouverture épurée, 22 déc. (suite) : tests par support, irritants, aperçu au doigt, 24 déc. 2026 : ménage du dépôt (rien de visible), 24 déc. 2026 : pages Télécharger et installation Mac refaites, 27 déc. 2026 : APK Android allégé (bibliothèques natives compressées) (+15 more)

### Community 46 - "banner"
Cohesion: 0.12
Nodes (23): alpha_bbox(), android(), app_mark(), banner(), canvas(), circle_mask(), free_icon(), Hero (+15 more)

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

### Community 52 - "log"
Cohesion: 0.14
Nodes (7): proxied, lines, log(), mask(), save(), createPlayer(), api

### Community 53 - "steps"
Cohesion: 0.09
Nodes (21): env, runs-on, steps, CF_ACCOUNT, CF_TOKEN, jobs, deploy, name (+13 more)

### Community 54 - "boot"
Cohesion: 0.13
Nodes (25): 23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé, Performance et cache (3 déc.), loadCatalog(), loadM3u(), boot(), catAt(), catSig(), ckey() (+17 more)

### Community 55 - "preview.js"
Cohesion: 0.17
Nodes (21): clearSeries(), idbGet(), idbSet(), busy, clear(), fresh(), get(), keyOf() (+13 more)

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

### Community 67 - "h"
Cohesion: 0.22
Nodes (28): buildCatalogPane(), catBar(), failView(), loginView(), pickCat(), prebuild(), chooseSheet(), field() (+20 more)

### Community 68 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.29
Nodes (5): mono_layer(), part(), Ce que fabrique `build_brand.py`, Potimarron : rendu 3D, animation et logos, Refaire les images après un changement (couleur, forme, éclairage dans `scene.html`)

### Community 69 - "env"
Cohesion: 0.15
Nodes (17): steps, ESSAI, GH_TOKEN, TAG, VITE_PROXY_URL, VITE_SYNC_URL, VITE_TMDB_KEY, steps (+9 more)

### Community 71 - "livesearch.js"
Cohesion: 0.33
Nodes (10): ccOf(), chName(), cleanCat(), isHome(), findChannels(), keyOf(), rankMap(), textCol() (+2 more)

### Community 72 - "steps"
Cohesion: 0.17
Nodes (17): steps, GH_TOKEN, VITE_PROXY_URL, VITE_SYNC_URL, VITE_TMDB_KEY, steps, steps, continue-on-error (+9 more)

### Community 73 - "reprise.mjs"
Cohesion: 0.14
Nodes (12): acct, cases, data, { _electron }, exe, film, FILMS, frame (+4 more)

### Community 74 - "features.test.js"
Cohesion: 0.06
Nodes (66): 28 déc. 2026 : repères exacts TheIntroDB, login(), first(), keyOf(), loadMarks(), marksOf(), mem, parse() (+58 more)

### Community 75 - "tvguide.js"
Cohesion: 0.38
Nodes (6): 29 décembre (19 h) : aiguillage match → chaîne, guideState(), NAMES, sundayNight(), tvData(), tvProgs()

### Community 76 - "sportRows"
Cohesion: 0.24
Nodes (14): Où on en est, isBig(), jobsOf(), loadKept, loadRuns(), matches(), peekMatches(), usDay() (+6 more)

### Community 77 - "tv-preview.yml"
Cohesion: 0.15
Nodes (12): jobs, preview, name, on, push, workflow_dispatch, permissions, contents (+4 more)

### Community 79 - "film"
Cohesion: 0.22
Nodes (9): default, description, film, on, push, workflow_dispatch, branches, paths (+1 more)

### Community 80 - "notes-neutres.yml"
Cohesion: 0.13
Nodes (14): runs-on, steps, GH_TOKEN, jobs, clean, name, on, push (+6 more)

### Community 81 - "mac-lecture.cjs"
Cohesion: 0.14
Nodes (13): data, details(), { execFileSync }, file, fin(), fs, http, journal (+5 more)

### Community 82 - "worker-sync/sync.js"
Cohesion: 0.67
Nodes (3): CORS, fetch(), reply()

### Community 83 - "PlayerActivity"
Cohesion: 0.08
Nodes (3): PlayerActivity, 28 déc. 2026 : sélection des épisodes, 28 déc. 2026 : vignettes des épisodes dans les lecteurs

### Community 84 - "steps"
Cohesion: 0.22
Nodes (9): runs-on, steps, timeout-minutes, jobs, film, name, run, uses (+1 more)

### Community 86 - "android"
Cohesion: 0.17
Nodes (12): name, runs-on, strategy, timeout-minutes, arch, profile, support, target (+4 more)

### Community 87 - "ordinateur.mjs"
Cohesion: 0.31
Nodes (13): appli, appuiLong(), attendre(), capture(), fermer(), fin(), finEpisode(), image (+5 more)

### Community 88 - "steps"
Cohesion: 0.35
Nodes (11): steps, steps, if, name, run, shell, timeout-minutes, uses (+3 more)

### Community 89 - "server.mjs"
Cohesion: 0.22
Nodes (11): reply(), api(), build(), cat(), ff(), MOVIES, now(), send() (+3 more)

### Community 90 - "sportdata.js"
Cohesion: 0.06
Nodes (47): 29 décembre (20 h 40) : grands rendez-vous français, aged(), ALIAS, CC_RANK, channelIndex(), COMPS, CP, ctx() (+39 more)

### Community 91 - "demovod.js"
Cohesion: 0.48
Nodes (6): demoEpisodes(), demoVod(), img(), MOVIES, SHOWS, url()

### Community 92 - "core.test.js"
Cohesion: 0.70
Nodes (3): parseAccount(), replayUrl(), serverStamp()

### Community 93 - "jobs"
Cohesion: 0.22
Nodes (9): jobs, web, windows, name, runs-on, timeout-minutes, name, runs-on (+1 more)

### Community 95 - "ajout"
Cohesion: 0.18
Nodes (10): if, needs, permissions, runs-on, concurrency, group, ajout, name (+2 more)

### Community 96 - "on"
Cohesion: 0.18
Nodes (11): on, push, schedule, workflow_dispatch, workflow_run, branches, paths, cron (+3 more)

### Community 97 - "ref_node_fs"
Cohesion: 0.14
Nodes (8): { chromium }, server, SIZES0, { chromium }, KEYS, server, SUPPORTS, swBuild()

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

### Community 104 - "stills.js"
Cohesion: 0.43
Nodes (6): finish(), load(), { nativeImage, net }, sources, still(), vivid()

### Community 105 - "channels.js"
Cohesion: 0.18
Nodes (17): brandRows(), BRANDS, capLive(), casing(), ccMem, chBase(), eventInfo(), FIX (+9 more)

### Community 106 - "sport.test.js"
Cohesion: 0.11
Nodes (20): bigEvent(), EVENTS, plain(), clockOf(), compOf(), parseEvents(), parseRuns(), at() (+12 more)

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

### Community 117 - "steps"
Cohesion: 0.33
Nodes (6): steps, if, name, run, uses, working-directory

### Community 118 - "env"
Cohesion: 0.40
Nodes (5): FILM, IPTV_PASS, IPTV_URL, IPTV_USER, env

### Community 119 - "État du projet (au 23 décembre 2026)"
Cohesion: 0.33
Nodes (5): Backlog (à faire plus tard, proprement), Outils installés pour économiser des jetons, Règles et pièges à retenir, À faire / idées, État du projet (au 23 décembre 2026)

### Community 124 - "gradlew script"
Cohesion: 0.28
Nodes (4): concurrency, name, permissions, contents

### Community 132 - "h"
Cohesion: 0.07
Nodes (72): panes, actorView(), byAdded(), byRating(), creditLookup(), fillDetails(), fillTitles(), I_CHECK (+64 more)

## Knowledge Gaps
- **21 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `État du projet (au 5 décembre 2026)` connect `État du projet (au 5 décembre 2026)` to `potimarron.lua`, `playback.js`, `Lot « Direct, séries, réglages » (3 déc.)`, `PlayerActivity`, `api.js`, `tmdb.js`, `screens.js`, `UpdatePlugin.java`, `livetv.js`, `tvpage.js`, `app.js`, `nav.js`, `mpv.js`, `main.js`, `app.js`, `Icon`, `app.js`, `État du projet (au 5 décembre 2026)`, `boot`, `h`, `livesearch.js`, `features.test.js`, `tvguide.js`, `sportRows`, `PlayerActivity`, `sportdata.js`, `channels.js`, `h`?**
  _High betweenness centrality (0.160) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `PlayerActivity` (e.g. with `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé` and `27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows)`) actually correct?**
  _`PlayerActivity` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Should `potimarron.lua` be split into smaller, more focused modules?**
  _Cohesion score 0.052966322594098635 - nodes in this community are weakly interconnected._
- **Why does `Lot « Direct, séries, réglages » (3 déc.)` connect `Lot « Direct, séries, réglages » (3 déc.)` to `potimarron.lua`, `playback.js`, `PlayerActivity`, `api.js`, `tmdb.js`, `screens.js`, `UpdatePlugin.java`, `livetv.js`, `app.js`, `nav.js`, `playback.js`, `app.js`, `app.js`, `État du projet (au 5 décembre 2026)`, `boot`, `h`, `livesearch.js`, `features.test.js`, `PlayerActivity`, `sportdata.js`, `ref_node_fs`, `channels.js`, `h`?**
  _High betweenness centrality (0.148) - this node is a cross-community bridge._
- **Are the 147 inferred relationships involving `Lot « Direct, séries, réglages » (3 déc.)` (e.g. with `.immersive()` and `NativePlayerPlugin`) actually correct?**
  _`Lot « Direct, séries, réglages » (3 déc.)` has 147 INFERRED edges - model-reasoned connections that need verification._
- **Should `playback.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09620253164556962 - nodes in this community are weakly interconnected._
- **Why does `PlayerActivity` connect `PlayerActivity` to `Lot « Direct, séries, réglages » (3 déc.)`, `PlayerActivity.java`, `PlayerActivity`, `UpdatePlugin.java`, `playback.js`, `Icon`, `État du projet (au 5 décembre 2026)`, `boot`, `VlcPlayer`, `features.test.js`, `sportRows`, `android.view.ScaleGestureDetector`, `.onStart`, `Pick`?**
  _High betweenness centrality (0.147) - this node is a cross-community bridge._