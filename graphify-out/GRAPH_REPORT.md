# Graph Report - IPTV_MAX_HOMEMADE  (2026-12-29)

## Corpus Check
- 158 files · ~211,390 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .xml 9, .woff2 9, (none) 5)

## Summary
- 2718 nodes · 6901 edges · 132 communities (110 shown, 22 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 399 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e4e82cd7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- potimarron.lua
- $
- open
- PlayerActivity.java
- PlayerActivity
- api.js
- tmdb.js
- android.view.MotionEvent
- with
- quality.js
- UpdatePlugin.java
- with
- pages.yml
- steps
- testbed/android.mjs
- rows.js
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
- $
- Potimarron : rendu 3D, animation et logos
- playback.js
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
- introdb.js
- steps
- Lot « Direct, séries, réglages » (3 déc.)
- channels.js
- pumpkin/package.json
- tv_preview.sh
- gradlew script
- fetch
- .claude/CLAUDE.md
- detailui.js
- Potimarron : rendu 3D, animation et logos
- env
- VlcPlayer
- touchui.js
- steps
- reprise.mjs
- profilesui.js
- app.js
- boot
- searchui.js
- e2e/README.md
- idbSet
- notes-neutres.yml
- mac-lecture.cjs
- worker-sync/sync.js
- .dp
- src/sync.js
- film_test.sh
- android
- ordinateur.mjs
- steps
- server.mjs
- sportdata.js
- lecture
- log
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
- discover.js
- screens.js
- sport.test.js
- gradlew script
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
- dependencies
- Où on en est
- .buildPanel
- api
- preview.js
- steps
- gradlew script
- demovod.js
- guideState
- on
- scripts
- core.test.js
- h
- bg4k/README.md

## God Nodes (most connected - your core abstractions)
1. `PlayerActivity` - 161 edges
2. `$` - 102 edges
3. `h()` - 75 edges
4. `focus()` - 64 edges
5. `open()` - 57 edges
6. `esc()` - 55 edges
7. `norm()` - 46 edges
8. `sportRows()` - 45 edges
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
- `29 décembre (minuit) : tuiles de match neutres, face à face` --references--> `tileHtml()`  [INFERRED]
  docs/HISTORIQUE.md → src/tvpage.js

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

## Communities (132 total, 22 thin omitted)

### Community 0 - "potimarron.lua"
Cohesion: 0.05
Nodes (132): a2(), activity(), add_volume(), av_apply(), av_options(), behind(), behind_s(), best_sub() (+124 more)

### Community 1 - "$"
Cohesion: 0.32
Nodes (7): matchInfo(), mem, num(), parseInfo(), RES, STATS, ESPN

### Community 2 - "open"
Cohesion: 0.16
Nodes (28): 22 déc. (suite) : la suite après la lecture, maybeQuiet(), seriesInfo(), vodInfo(), backToCard(), episodesOf(), leaveFor(), open() (+20 more)

### Community 5 - "api.js"
Cohesion: 0.11
Nodes (26): base(), bgChain, call(), clearSeries(), decEpg(), defaultProxy(), DEMO_M3U, demoCatalog() (+18 more)

### Community 6 - "tmdb.js"
Cohesion: 0.11
Nodes (38): AFTER_DET, bestTrailer(), cache, cap1(), collection(), collMem, DEF, detailMem (+30 more)

### Community 7 - "android.view.MotionEvent"
Cohesion: 0.19
Nodes (16): cnReady(), cnSprites, loading, markUrl, calm(), closeAudio(), holdHome(), leaver() (+8 more)

### Community 8 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 9 - "quality.js"
Cohesion: 0.08
Nodes (39): Performance et cache (3 déc.), ALIAS, aliases(), AUDIO_TAGS, BARE_RE, bestTitle(), BKP_RE, catsOf() (+31 more)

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

### Community 15 - "rows.js"
Cohesion: 0.43
Nodes (6): finish(), load(), { nativeImage, net }, sources, still(), vivid()

### Community 16 - "tvpage.js"
Cohesion: 0.11
Nodes (47): 29 déc. 2026 (nuit) : audit de toute l'app en mode TV, Tennis, playerOpen(), isLive(), isSoon(), langOf(), tennisShows(), tennisTies(), LEAGUES (+39 more)

### Community 17 - "app.js"
Cohesion: 0.10
Nodes (41): 28 déc. 2026 : avancement des épisodes, failing(), seriesToWarm(), epPct(), epRec(), epResume(), HEART, isLiked() (+33 more)

### Community 18 - "nav.js"
Cohesion: 0.11
Nodes (35): ahead(), centerX(), closestX(), endGlide(), glide(), glideOf(), glides, goBackTrail() (+27 more)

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
Nodes (20): args(), connect(), crypto, fetchEpg(), fs, LANGS, languages(), linuxEnv() (+12 more)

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
Nodes (18): { app, BrowserWindow, ipcMain, protocol, net, session, dialog, Menu, shell }, { autoUpdater }, checkNow(), createWindow(), downloadNow(), logFile(), macCheck(), macDownload() (+10 more)

### Community 29 - "package.json"
Cohesion: 0.14
Nodes (17): devDependencies, @capacitor/cli@^7.6.11, jsdom@^25.0.1, terser@5.36.0, vite@5.4.11, @vitejs/plugin-legacy@5.4.3, vitest@^2.1.9, name (+9 more)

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
Cohesion: 0.08
Nodes (49): 27 déc. 2026 : Réglages épurés et aperçu des sous-titres, applyMenu(), applyText(), logText(), fillNotes(), abList(), aboutView(), actionRow() (+41 more)

### Community 36 - "Icon"
Cohesion: 0.12
Nodes (5): Bar, Icon, View.OnLayoutChangeListener, android.view.ViewOutlineProvider, Slider

### Community 37 - "build.mjs"
Cohesion: 0.25
Nodes (7): best, ch, from, list, ORDER, out, rank()

### Community 38 - "android"
Cohesion: 0.33
Nodes (6): env, needs, runs-on, APP_BUILD, APP_VERSION, android

### Community 40 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.18
Nodes (12): { app, shell }, buildOf(), download(), fetchUpdate(), find(), fs, getJson(), https (+4 more)

### Community 41 - "playback.js"
Cohesion: 0.16
Nodes (20): 27 déc. 2026 : améliorations issues de l'audit par personas, @capacitor/app, @capacitor/core, serverTz(), homeRowInit(), launch(), isNative, isPhone (+12 more)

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
Cohesion: 0.07
Nodes (29): VlcPlayerActivity, 10 déc. 2026 : synchronisation réactivée, 14 déc. 2026 (soir) : aperçu des chaînes, 22 déc. : démo réelle, audit navigation, ouverture épurée, 22 déc. (suite) : tests par support, irritants, aperçu au doigt, 24 déc. 2026 : ménage du dépôt (rien de visible), 24 déc. 2026 : pages Télécharger et installation Mac refaites, 27 déc. 2026 : APK Android allégé (bibliothèques natives compressées) (+21 more)

### Community 46 - "banner"
Cohesion: 0.12
Nodes (23): alpha_bbox(), android(), app_mark(), banner(), canvas(), circle_mask(), free_icon(), Hero (+15 more)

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

### Community 52 - "introdb.js"
Cohesion: 0.16
Nodes (21): first(), keyOf(), loadMarks(), marksOf(), mem, pack(), parse(), sec() (+13 more)

### Community 53 - "steps"
Cohesion: 0.09
Nodes (21): env, runs-on, steps, CF_ACCOUNT, CF_TOKEN, jobs, deploy, name (+13 more)

### Community 54 - "Lot « Direct, séries, réglages » (3 déc.)"
Cohesion: 0.18
Nodes (22): Lot « Direct, séries, réglages » (3 déc.), buildCatalogPane(), prebuild(), warmUp(), cleanCat(), nearArrows(), rowHints(), bindHeroSwipe() (+14 more)

### Community 55 - "channels.js"
Cohesion: 0.16
Nodes (19): brandRows(), BRANDS, capLive(), casing(), ccMem, ccOf(), chBase(), eventInfo() (+11 more)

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

### Community 67 - "detailui.js"
Cohesion: 0.20
Nodes (34): catBar(), pickCat(), chooseSheet(), $, esc(), h(), guideList(), guideMenu() (+26 more)

### Community 68 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.29
Nodes (5): mono_layer(), part(), Ce que fabrique `build_brand.py`, Potimarron : rendu 3D, animation et logos, Refaire les images après un changement (couleur, forme, éclairage dans `scene.html`)

### Community 69 - "env"
Cohesion: 0.15
Nodes (17): steps, ESSAI, GH_TOKEN, TAG, VITE_PROXY_URL, VITE_SYNC_URL, VITE_TMDB_KEY, steps (+9 more)

### Community 71 - "touchui.js"
Cohesion: 0.18
Nodes (34): streamUrl(), fmt(), hm(), canReplay(), liveRange(), lv, lvLag(), lvWall() (+26 more)

### Community 72 - "steps"
Cohesion: 0.17
Nodes (17): steps, GH_TOKEN, VITE_PROXY_URL, VITE_SYNC_URL, VITE_TMDB_KEY, steps, steps, continue-on-error (+9 more)

### Community 73 - "reprise.mjs"
Cohesion: 0.14
Nodes (12): acct, cases, data, { _electron }, exe, film, FILMS, frame (+4 more)

### Community 74 - "profilesui.js"
Cohesion: 0.18
Nodes (29): login(), whyNot(), addProfile(), clean(), currentProfile(), dropProfile(), isMain(), nameError() (+21 more)

### Community 75 - "app.js"
Cohesion: 0.09
Nodes (38): app, catAt(), catSig(), ckey(), demoAsked, dropPane(), failView(), goHome() (+30 more)

### Community 76 - "boot"
Cohesion: 0.29
Nodes (14): 23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé, loadCatalog(), loadM3u(), boot(), quickIntro(), fillLogos(), index(), groupLive() (+6 more)

### Community 77 - "searchui.js"
Cohesion: 0.18
Nodes (28): byAdded(), creditLookup(), cardEl(), titleOf2(), wireCards(), builder(), createIndex(), distance() (+20 more)

### Community 79 - "idbSet"
Cohesion: 0.13
Nodes (24): idbGet(), idbSet(), busy, clear(), fresh(), get(), keyOf(), open() (+16 more)

### Community 80 - "notes-neutres.yml"
Cohesion: 0.13
Nodes (14): runs-on, steps, GH_TOKEN, jobs, clean, name, on, push (+6 more)

### Community 81 - "mac-lecture.cjs"
Cohesion: 0.14
Nodes (13): data, details(), { execFileSync }, file, fin(), fs, http, journal (+5 more)

### Community 82 - "worker-sync/sync.js"
Cohesion: 0.67
Nodes (3): CORS, fetch(), reply()

### Community 83 - ".dp"
Cohesion: 0.08
Nodes (3): PlayerActivity, 28 déc. 2026 : sélection des épisodes, 28 déc. 2026 : vignettes des épisodes dans les lecteurs

### Community 84 - "src/sync.js"
Cohesion: 0.21
Nodes (17): base(), digest(), enabled(), KINDS, mergeDead(), mergeEps(), mergeMaps(), newest() (+9 more)

### Community 86 - "android"
Cohesion: 0.17
Nodes (12): name, runs-on, strategy, timeout-minutes, arch, profile, support, target (+4 more)

### Community 87 - "ordinateur.mjs"
Cohesion: 0.28
Nodes (13): appli, appuiLong(), attendre(), capture(), fermer(), fin(), finEpisode(), image (+5 more)

### Community 88 - "steps"
Cohesion: 0.35
Nodes (11): steps, steps, if, name, run, shell, timeout-minutes, uses (+3 more)

### Community 89 - "server.mjs"
Cohesion: 0.22
Nodes (11): reply(), api(), build(), cat(), ff(), MOVIES, now(), send() (+3 more)

### Community 90 - "sportdata.js"
Cohesion: 0.06
Nodes (68): 29 déc. 2026 (soir) : espace Sport plus clair, norm(), aged(), ALIAS, bare(), CC_RANK, channelIndex(), clockOf() (+60 more)

### Community 91 - "lecture"
Cohesion: 0.17
Nodes (12): arch, profile, support, target, lecture, name, runs-on, strategy (+4 more)

### Community 92 - "log"
Cohesion: 0.24
Nodes (6): proxied, lines, log(), mask(), save(), createPlayer()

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

### Community 104 - "discover.js"
Cohesion: 0.31
Nodes (9): panes, discoverRows(), found(), lastSeen(), ref(), refreshDiscover(), nice(), trending() (+1 more)

### Community 105 - "screens.js"
Cohesion: 0.12
Nodes (30): catSel, chName(), isHome(), isSportCh(), current(), publishHome(), findChannels(), keyOf() (+22 more)

### Community 106 - "sport.test.js"
Cohesion: 0.14
Nodes (14): bigEvent(), EVENTS, plain(), at(), ev(), ix, prog(), T (+6 more)

### Community 107 - "gradlew script"
Cohesion: 0.28
Nodes (4): jobs, name, permissions, contents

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
Cohesion: 0.22
Nodes (9): preview, runs-on, steps, timeout-minutes, if, name, run, uses (+1 more)

### Community 118 - "dependencies"
Cohesion: 0.22
Nodes (9): dependencies, @capacitor/android@^7.6.11, @capacitor/app@^7.1.2, @capacitor/core@^7.6.11, hls.js@1.5.17, mpegts.js@1.7.3, @capacitor/android, hls.js (+1 more)

### Community 119 - "Où on en est"
Cohesion: 0.12
Nodes (16): 29 décembre (20 h 40) : grands rendez-vous français, Backlog (à faire plus tard, proprement), Outils installés pour économiser des jetons, Où on en est, Règles et pièges à retenir, À faire / idées, État du projet (au 23 décembre 2026), field() (+8 more)

### Community 122 - "preview.js"
Cohesion: 0.50
Nodes (8): ago(), applySnap(), armPreview(), keep(), snapOf(), snapsReady(), start(), stopPreview()

### Community 123 - "steps"
Cohesion: 0.25
Nodes (8): SEUL, steps, env, if, name, run, uses, working-directory

### Community 124 - "gradlew script"
Cohesion: 0.15
Nodes (12): concurrency, cancel-in-progress, group, jobs, name, on, push, workflow_dispatch (+4 more)

### Community 125 - "demovod.js"
Cohesion: 0.48
Nodes (6): demoEpisodes(), demoVod(), img(), MOVIES, SHOWS, url()

### Community 126 - "guideState"
Cohesion: 0.40
Nodes (5): 29 décembre (19 h) : aiguillage match → chaîne, guideState(), sundayNight(), tvData(), tvProgs()

### Community 127 - "on"
Cohesion: 0.40
Nodes (5): on, push, workflow_dispatch, branches, paths

### Community 128 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, preview, test

### Community 129 - "core.test.js"
Cohesion: 0.70
Nodes (3): parseAccount(), replayUrl(), serverStamp()

### Community 132 - "h"
Cohesion: 0.09
Nodes (41): preloadWarm(), actorView(), byRating(), chooseSeason(), closeDetail(), dropDetails(), fillDetails(), fillTitles() (+33 more)

## Knowledge Gaps
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `État du projet (au 5 décembre 2026)` connect `État du projet (au 5 décembre 2026)` to `potimarron.lua`, `open`, `PlayerActivity`, `api.js`, `tmdb.js`, `android.view.MotionEvent`, `quality.js`, `UpdatePlugin.java`, `tvpage.js`, `app.js`, `mpv.js`, `main.js`, `app.js`, `Icon`, `playback.js`, `Lot « Direct, séries, réglages » (3 déc.)`, `channels.js`, `detailui.js`, `app.js`, `boot`, `searchui.js`, `.dp`, `sportdata.js`, `screens.js`, `Où on en est`, `guideState`, `h`?**
  _High betweenness centrality (0.183) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `PlayerActivity` (e.g. with `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé` and `27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows)`) actually correct?**
  _`PlayerActivity` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Should `potimarron.lua` be split into smaller, more focused modules?**
  _Cohesion score 0.052966322594098635 - nodes in this community are weakly interconnected._
- **Why does `Lot « Direct, séries, réglages » (3 déc.)` connect `Lot « Direct, séries, réglages » (3 déc.)` to `potimarron.lua`, `open`, `PlayerActivity`, `api.js`, `tmdb.js`, `android.view.MotionEvent`, `UpdatePlugin.java`, `app.js`, `nav.js`, `playback.js`, `app.js`, `playback.js`, `État du projet (au 5 décembre 2026)`, `introdb.js`, `channels.js`, `detailui.js`, `touchui.js`, `app.js`, `boot`, `searchui.js`, `.dp`, `sportdata.js`, `ref_node_fs`, `discover.js`, `screens.js`, `h`?**
  _High betweenness centrality (0.182) - this node is a cross-community bridge._
- **Are the 147 inferred relationships involving `Lot « Direct, séries, réglages » (3 déc.)` (e.g. with `.immersive()` and `NativePlayerPlugin`) actually correct?**
  _`Lot « Direct, séries, réglages » (3 déc.)` has 147 INFERRED edges - model-reasoned connections that need verification._
- **Should `PlayerActivity.java` be split into smaller, more focused modules?**
  _Cohesion score 0.04625346901017576 - nodes in this community are weakly interconnected._
- **Why does `PlayerActivity` connect `.dp` to `PlayerActivity.java`, `PlayerActivity`, `UpdatePlugin.java`, `mpv.js`, `playback.js`, `Icon`, `État du projet (au 5 décembre 2026)`, `Lot « Direct, séries, réglages » (3 déc.)`, `VlcPlayer`, `boot`, `android.view.ScaleGestureDetector`, `.onStart`, `Où on en est`, `.buildPanel`?**
  _High betweenness centrality (0.151) - this node is a cross-community bridge._