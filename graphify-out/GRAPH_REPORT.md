# Graph Report - IPTV_MAX_HOMEMADE  (2026-12-27)

## Corpus Check
- 126 files · ~157,351 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .xml 9, .woff2 9, (none) 5)

## Summary
- 2241 nodes · 5178 edges · 103 communities (86 shown, 17 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 315 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1310e72e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- potimarron.lua
- detailui.js
- livetv.js
- .buildUi
- api.js
- tmdb.js
- .tvScrubBy
- with
- quality.js
- UpdatePlugin.java
- with
- pages.yml
- steps
- testbed/android.mjs
- rows.js
- .finish
- app.js
- nav.js
- e2e/android.mjs
- steps
- build_brand.py
- Notes des versions avant neutralisation (27/12/2026)
- maj-windows.yml
- mpv.js
- desktop/package.json
- Potimarron TV : lecteur IPTV (Xtream) perso
- with
- main.js
- render.js
- h
- build
- with
- steps
- settingsui.js
- Icon
- boot
- jobs
- android
- Potimarron : rendu 3D, animation et logos
- gradlew script
- netdiag.js
- tv-preview.yml
- env
- film
- steps
- publish
- updates
- with
- windows
- lecteur
- playback.js
- steps
- État du projet (au 5 décembre 2026)
- demovod.js
- pumpkin/package.json
- tv_preview.sh
- gradlew script
- fetch
- .claude/CLAUDE.md
- Lot « Direct, séries, réglages » (3 déc.)
- groupLive
- env
- VlcPlayer
- steps
- steps
- reprise.mjs
- .buildPills
- package.json
- env
- e2e/README.md
- MainActivity.java
- notes-neutres.yml
- mac-lecture.cjs
- worker-sync/sync.js
- film_test.sh
- android
- ordinateur.mjs
- steps
- server.mjs
- .refresh
- jobs
- ajout
- on
- windows.mjs
- jobs
- with
- mac.yml
- on
- linux
- with
- wordmark.js
- mac
- relance
- on
- mac

## God Nodes (most connected - your core abstractions)
1. `PlayerActivity` - 138 edges
2. `$` - 81 edges
3. `h()` - 58 edges
4. `focus()` - 51 edges
5. `open()` - 43 edges
6. `VlcPlayer` - 40 edges
7. `esc()` - 36 edges
8. `redraw()` - 33 edges
9. `norm()` - 25 edges
10. `boot()` - 24 edges

## Surprising Connections (you probably didn't know these)
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `swBuild()`  [INFERRED]
  docs/HISTORIQUE.md → vite.config.js
- `14 déc. 2026 (soir) : aperçu des chaînes` --references--> `liveNow()`  [INFERRED]
  docs/HISTORIQUE.md → src/livetv.js
- `Lecteur (Android / TV / Windows)` --references--> `languages()`  [INFERRED]
  docs/HISTORIQUE.md → desktop/mpv.js
- `Où on en est` --references--> `PlayerActivity`  [INFERRED]
  MEMORY.md → android/app/src/main/java/com/cocolegeek/flux/PlayerActivity.java
- `État du projet (au 5 décembre 2026)` --references--> `NativePlayerPlugin`  [INFERRED]
  docs/HISTORIQUE.md → android/app/src/main/java/com/cocolegeek/flux/NativePlayerPlugin.java

## Import Cycles
- 2-file cycle: `src/app.js -> src/rows.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/ui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/detailui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/heroui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/livetv.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/playback.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/settingsui.js -> src/app.js`
- 2-file cycle: `src/detailui.js -> src/rows.js -> src/detailui.js`
- 2-file cycle: `src/detailui.js -> src/heroui.js -> src/detailui.js`
- 2-file cycle: `src/livetv.js -> src/rows.js -> src/livetv.js`
- 2-file cycle: `src/livetv.js -> src/playback.js -> src/livetv.js`
- 2-file cycle: `src/playback.js -> src/preview.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/touchui.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/playerpanels.js -> src/playback.js`
- 2-file cycle: `src/preview.js -> src/rows.js -> src/preview.js`
- 2-file cycle: `src/endscreen.js -> src/playback.js -> src/endscreen.js`
- 2-file cycle: `src/heroui.js -> src/rows.js -> src/heroui.js`
- 2-file cycle: `src/homerow.js -> src/livetv.js -> src/homerow.js`
- 2-file cycle: `src/playerpanels.js -> src/touchui.js -> src/playerpanels.js`
- 3-file cycle: `src/detailui.js -> src/playback.js -> src/searchui.js -> src/detailui.js`

## Communities (103 total, 17 thin omitted)

### Community 0 - "potimarron.lua"
Cohesion: 0.06
Nodes (120): a2(), activity(), add_volume(), av_apply(), av_options(), behind(), behind_s(), best_sub() (+112 more)

### Community 1 - "detailui.js"
Cohesion: 0.09
Nodes (58): preloadWarm(), warmUp(), actorView(), byAdded(), byRating(), creditLookup(), fillDetails(), fillTitles() (+50 more)

### Community 2 - "livetv.js"
Cohesion: 0.09
Nodes (43): catSel, panes, brandRows(), BRANDS, capLive(), casing(), ccMem, ccOf() (+35 more)

### Community 5 - "api.js"
Cohesion: 0.13
Nodes (28): base(), bgChain, call(), decEpg(), defaultProxy(), DEMO_M3U, demoCatalog(), demoSeries() (+20 more)

### Community 6 - "tmdb.js"
Cohesion: 0.11
Nodes (26): AFTER_DET, cache, cap1(), DEF, detailMem, flush(), FR, FUNC (+18 more)

### Community 8 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 9 - "quality.js"
Cohesion: 0.09
Nodes (37): ALIAS, aliases(), AUDIO_TAGS, BARE_RE, bestTitle(), BKP_RE, catsOf(), compact() (+29 more)

### Community 10 - "UpdatePlugin.java"
Cohesion: 0.07
Nodes (12): HomeRowPlugin, NativePlayerPlugin, UpdatePlugin, graphify, Potimarron TV : consignes pour Claude, Règles, Structure, Vérifier (+4 more)

### Community 11 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 12 - "pages.yml"
Cohesion: 0.06
Nodes (34): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+26 more)

### Community 13 - "steps"
Cohesion: 0.13
Nodes (14): runs-on, steps, jobs, check, name, on, pull_request, push (+6 more)

### Community 14 - "testbed/android.mjs"
Cohesion: 0.19
Nodes (24): adb(), alive(), connect(), consoleLines, diag(), ev(), FILMS, front() (+16 more)

### Community 15 - "rows.js"
Cohesion: 0.19
Nodes (23): HEART, isLiked(), keyIn(), keysOf(), likeKey(), likes(), prog(), progKey() (+15 more)

### Community 17 - "app.js"
Cohesion: 0.09
Nodes (45): Performance et cache (3 déc.), boot(), catAt(), catSig(), ckey(), firstFrame(), goHome(), markCat() (+37 more)

### Community 18 - "nav.js"
Cohesion: 0.16
Nodes (20): centerX(), closestX(), goBackTrail(), handlers, inRail(), map, move(), onBack() (+12 more)

### Community 19 - "e2e/android.mjs"
Cohesion: 0.17
Nodes (15): adb(), bad, connect(), KEYS, waiting, click(), count(), report() (+7 more)

### Community 20 - "steps"
Cohesion: 0.10
Nodes (20): env, runs-on, steps, CF_TOKEN, jobs, deploy, name, on (+12 more)

### Community 21 - "build_brand.py"
Cohesion: 0.06
Nodes (39): main(), notes(), alpha_bbox(), alpha_points(), android(), app_mark(), banner(), canvas() (+31 more)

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
Cohesion: 0.14
Nodes (14): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+6 more)

### Community 28 - "main.js"
Cohesion: 0.12
Nodes (18): { app, BrowserWindow, ipcMain, protocol, net, session, dialog, Menu }, { autoUpdater }, checkNow(), createWindow(), downloadNow(), logFile(), macCheck(), macDownload() (+10 more)

### Community 30 - "render.js"
Cohesion: 0.12
Nodes (10): plainGet(), { chromium }, fs, http, MIME, path, [prefix, part = 'all', yawsArg = '0', w = '900', h = '900', pitch = '0', n = '6'], srv (+2 more)

### Community 31 - "h"
Cohesion: 0.18
Nodes (33): Lecteur (Android / TV / Windows), buildCatalogPane(), catBar(), pickCat(), prebuild(), setCat(), chooseSheet(), rowHints() (+25 more)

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
Cohesion: 0.06
Nodes (56): applyMenu(), ICONS, lines, log(), logText(), mask(), ago(), applyOpt() (+48 more)

### Community 36 - "Icon"
Cohesion: 0.17
Nodes (3): Bar, Icon, Slider

### Community 37 - "boot"
Cohesion: 0.19
Nodes (12): 23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé, group(), loadCatalog(), loadM3u(), parseM3u(), groupMovies(), groupSeries(), isSeparator() (+4 more)

### Community 38 - "jobs"
Cohesion: 0.33
Nodes (6): jobs, version, build, label, outputs, runs-on

### Community 39 - "android"
Cohesion: 0.33
Nodes (6): env, needs, runs-on, APP_BUILD, APP_VERSION, android

### Community 40 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.18
Nodes (12): { app, shell }, buildOf(), download(), fetchUpdate(), find(), fs, getJson(), https (+4 more)

### Community 41 - "gradlew script"
Cohesion: 0.28
Nodes (4): concurrency, name, permissions, contents

### Community 42 - "netdiag.js"
Cohesion: 0.33
Nodes (4): diagnose(), dns, net, tcp()

### Community 43 - "tv-preview.yml"
Cohesion: 0.15
Nodes (12): jobs, preview, name, on, push, workflow_dispatch, permissions, contents (+4 more)

### Community 44 - "env"
Cohesion: 0.17
Nodes (12): GH_TOKEN, KEYSTORE_B64, KEYSTORE_PASSWORD, LABEL, VERSION, VERSION_LABEL, VITE_BUILD, VITE_PROXY_URL (+4 more)

### Community 45 - "film"
Cohesion: 0.22
Nodes (9): default, description, film, on, push, workflow_dispatch, branches, paths (+1 more)

### Community 46 - "steps"
Cohesion: 0.22
Nodes (9): runs-on, steps, timeout-minutes, jobs, film, name, run, uses (+1 more)

### Community 47 - "publish"
Cohesion: 0.29
Nodes (7): publish, permissions, contents, if, needs, permissions, runs-on

### Community 48 - "updates"
Cohesion: 0.25
Nodes (7): interval, updates, directory, open-pull-requests-limit, package-ecosystem, schedule, version

### Community 49 - "with"
Cohesion: 0.04
Nodes (46): concurrency, cancel-in-progress, group, arch, profile, support, target, jobs (+38 more)

### Community 50 - "windows"
Cohesion: 0.33
Nodes (6): MPV_SHA256, MPV_URL, windows, env, needs, runs-on

### Community 51 - "lecteur"
Cohesion: 0.11
Nodes (18): GH_TOKEN, jobs, lecteur, runs-on, steps, strategy, timeout-minutes, os (+10 more)

### Community 52 - "playback.js"
Cohesion: 0.15
Nodes (50): $, fmt(), TI, canReplay(), liveRange(), lv, lvLag(), lvWall() (+42 more)

### Community 53 - "steps"
Cohesion: 0.09
Nodes (21): env, runs-on, steps, CF_ACCOUNT, CF_TOKEN, jobs, deploy, name (+13 more)

### Community 54 - "État du projet (au 5 décembre 2026)"
Cohesion: 0.07
Nodes (38): VlcPlayerActivity, 10 déc. 2026 : synchronisation réactivée, 14 déc. 2026 (soir) : aperçu des chaînes, 22 déc. : démo réelle, audit navigation, ouverture épurée, 22 déc. (suite) : tests par support, irritants, aperçu au doigt, 24 déc. 2026 : ménage du dépôt (rien de visible), 24 déc. 2026 : pages Télécharger et installation Mac refaites, 27 déc. 2026 : APK Android allégé (bibliothèques natives compressées) (+30 more)

### Community 55 - "demovod.js"
Cohesion: 0.48
Nodes (6): demoEpisodes(), demoVod(), img(), MOVIES, SHOWS, url()

### Community 56 - "pumpkin/package.json"
Cohesion: 0.40
Nodes (4): description, name, private, type

### Community 57 - "tv_preview.sh"
Cohesion: 0.83
Nodes (3): key(), tv_preview.sh script, shot()

### Community 58 - "gradlew script"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, workflow_dispatch, permissions (+3 more)

### Community 59 - "fetch"
Cohesion: 0.67
Nodes (3): CORS, fetch(), text()

### Community 67 - "Lot « Direct, séries, réglages » (3 déc.)"
Cohesion: 0.11
Nodes (40): 22 déc. (suite) : la suite après la lecture, Lot « Direct, séries, réglages » (3 déc.), app, backToCard(), chooseSeason(), closeDetail(), episodesOf(), leaveFor() (+32 more)

### Community 68 - "groupLive"
Cohesion: 0.29
Nodes (9): replayUrl(), serverStamp(), baseName(), cleanName(), groupLive(), idCmp(), liveKey(), liveParse() (+1 more)

### Community 69 - "env"
Cohesion: 0.15
Nodes (17): steps, ESSAI, GH_TOKEN, TAG, VITE_PROXY_URL, VITE_SYNC_URL, VITE_TMDB_KEY, steps (+9 more)

### Community 71 - "steps"
Cohesion: 0.33
Nodes (6): steps, if, name, run, uses, working-directory

### Community 72 - "steps"
Cohesion: 0.18
Nodes (16): steps, GH_TOKEN, VITE_PROXY_URL, VITE_SYNC_URL, VITE_TMDB_KEY, steps, steps, env (+8 more)

### Community 73 - "reprise.mjs"
Cohesion: 0.14
Nodes (12): acct, cases, data, { _electron }, exe, film, FILMS, frame (+4 more)

### Community 75 - "package.json"
Cohesion: 0.06
Nodes (35): dependencies, @capacitor/android@^7.6.11, @capacitor/app@^7.1.2, @capacitor/core@^7.6.11, hls.js@1.5.17, mpegts.js@1.7.3, devDependencies, @capacitor/cli@^7.6.11 (+27 more)

### Community 76 - "env"
Cohesion: 0.40
Nodes (5): FILM, IPTV_PASS, IPTV_URL, IPTV_USER, env

### Community 80 - "notes-neutres.yml"
Cohesion: 0.13
Nodes (14): runs-on, steps, GH_TOKEN, jobs, clean, name, on, push (+6 more)

### Community 81 - "mac-lecture.cjs"
Cohesion: 0.14
Nodes (13): data, details(), { execFileSync }, file, fin(), fs, http, journal (+5 more)

### Community 82 - "worker-sync/sync.js"
Cohesion: 0.67
Nodes (3): CORS, fetch(), reply()

### Community 86 - "android"
Cohesion: 0.17
Nodes (12): name, runs-on, strategy, timeout-minutes, arch, profile, support, target (+4 more)

### Community 87 - "ordinateur.mjs"
Cohesion: 0.26
Nodes (11): appli, attendre(), capture(), fermer(), fin(), image, lecture(), maj() (+3 more)

### Community 88 - "steps"
Cohesion: 0.30
Nodes (12): steps, CHANNEL, steps, env, if, name, run, shell (+4 more)

### Community 89 - "server.mjs"
Cohesion: 0.27
Nodes (10): api(), build(), cat(), ff(), MOVIES, now(), send(), source() (+2 more)

### Community 91 - ".refresh"
Cohesion: 0.15
Nodes (6): Backlog (à faire plus tard, proprement), Outils installés pour économiser des jetons, Où on en est, Règles et pièges à retenir, À faire / idées, État du projet (au 23 décembre 2026)

### Community 93 - "jobs"
Cohesion: 0.22
Nodes (9): jobs, web, windows, name, runs-on, timeout-minutes, name, runs-on (+1 more)

### Community 95 - "ajout"
Cohesion: 0.18
Nodes (10): if, needs, permissions, runs-on, concurrency, group, ajout, name (+2 more)

### Community 96 - "on"
Cohesion: 0.18
Nodes (11): on, push, schedule, workflow_dispatch, workflow_run, branches, paths, cron (+3 more)

### Community 97 - "windows.mjs"
Cohesion: 0.18
Nodes (5): bad, { _electron }, exe, KEYS, swBuild()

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

### Community 107 - "wordmark.js"
Cohesion: 0.29
Nodes (4): { chromium }, font, fs, path

### Community 108 - "mac"
Cohesion: 0.18
Nodes (12): jobs, mac, version, if, needs, outputs, runs-on, timeout-minutes (+4 more)

### Community 109 - "relance"
Cohesion: 0.33
Nodes (6): relance, actions, if, needs, permissions, runs-on

### Community 111 - "on"
Cohesion: 0.22
Nodes (8): concurrency, group, name, on, push, workflow_dispatch, branches, paths

### Community 112 - "mac"
Cohesion: 0.40
Nodes (5): mac, continue-on-error, name, runs-on, timeout-minutes

## Knowledge Gaps
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Lot « Direct, séries, réglages » (3 déc.)` connect `Lot « Direct, séries, réglages » (3 déc.)` to `potimarron.lua`, `detailui.js`, `livetv.js`, `.buildUi`, `api.js`, `tmdb.js`, `.tvScrubBy`, `UpdatePlugin.java`, `rows.js`, `.finish`, `app.js`, `nav.js`, `.buildPanel`, `h`, `settingsui.js`, `boot`, `playback.js`, `État du projet (au 5 décembre 2026)`, `groupLive`, `MainActivity.java`, `.refresh`, `windows.mjs`?**
  _High betweenness centrality (0.220) - this node is a cross-community bridge._
- **Are the 148 inferred relationships involving `Lot « Direct, séries, réglages » (3 déc.)` (e.g. with `.immersive()` and `NativePlayerPlugin`) actually correct?**
  _`Lot « Direct, séries, réglages » (3 déc.)` has 148 INFERRED edges - model-reasoned connections that need verification._
- **Should `potimarron.lua` be split into smaller, more focused modules?**
  _Cohesion score 0.057523809523809526 - nodes in this community are weakly interconnected._
- **Why does `État du projet (au 5 décembre 2026)` connect `État du projet (au 5 décembre 2026)` to `potimarron.lua`, `detailui.js`, `livetv.js`, `.buildUi`, `api.js`, `UpdatePlugin.java`, `.finish`, `app.js`, `main.js`, `.buildPanel`, `h`, `settingsui.js`, `boot`, `playback.js`, `Lot « Direct, séries, réglages » (3 déc.)`, `.buildPills`, `.refresh`?**
  _High betweenness centrality (0.167) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `PlayerActivity` (e.g. with `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé` and `27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows)`) actually correct?**
  _`PlayerActivity` has 6 INFERRED edges - model-reasoned connections that need verification._
- **Should `detailui.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09413008989952407 - nodes in this community are weakly interconnected._
- **Why does `PlayerActivity` connect `.buildUi` to `PlayerActivity.java`, `.tvScrubBy`, `UpdatePlugin.java`, `.finish`, `.buildPanel`, `h`, `Icon`, `boot`, `État du projet (au 5 décembre 2026)`, `Lot « Direct, séries, réglages » (3 déc.)`, `VlcPlayer`, `.buildPills`, `MainActivity.java`, `.refresh`?**
  _High betweenness centrality (0.142) - this node is a cross-community bridge._