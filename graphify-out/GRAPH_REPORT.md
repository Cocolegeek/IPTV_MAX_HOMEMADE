# Graph Report - IPTV_MAX_HOMEMADE  (2026-12-23)

## Corpus Check
- 117 files · ~145,770 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .xml 9, .woff2 9, (none) 5)

## Summary
- 1714 nodes · 4575 edges · 86 communities (69 shown, 17 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 286 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `04c8747c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- potimarron.lua
- settingsui.js
- État du projet (au 5 décembre 2026)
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
- heroui.js
- rows.js
- Player.Listener
- build_brand.py
- nav.js
- server.mjs
- steps
- droplets.py
- ExampleInstrumentedTest.java
- banner
- mpv.js
- desktop/package.json
- Potimarron TV : lecteur IPTV (Xtream) perso
- with
- main.js
- render.js
- build_sprites.py
- build
- with
- steps
- settingsui.js
- VlcPlayerActivity
- boot
- jobs
- android
- Potimarron : rendu 3D, animation et logos
- on
- netdiag.js
- release_notes.py
- env
- publish
- package.json
- app.js
- updates
- tv-preview.yml
- windows
- log
- @capacitor/core
- steps
- .__init__
- player.js
- pumpkin/package.json
- tv_preview.sh
- gradlew script
- fetch
- .claude/CLAUDE.md
- Lot « Direct, séries, réglages » (3 déc.)
- groupLive
- store.js
- steps
- État du projet (au 9 décembre 2026)
- playback.js
- MainActivity
- film-test.yml
- livetv.js
- film
- api
- e2e/README.md
- demovod.js
- steps
- plainGet
- worker-sync/sync.js
- on
- scripts
- film_test.sh

## God Nodes (most connected - your core abstractions)
1. `PlayerActivity` - 121 edges
2. `$` - 81 edges
3. `h()` - 58 edges
4. `VlcPlayerActivity` - 56 edges
5. `focus()` - 51 edges
6. `open()` - 43 edges
7. `esc()` - 36 edges
8. `redraw()` - 33 edges
9. `norm()` - 25 edges
10. `boot()` - 24 edges

## Surprising Connections (you probably didn't know these)
- `14 déc. 2026 (soir) : aperçu des chaînes` --references--> `liveNow()`  [INFERRED]
  docs/HISTORIQUE.md → src/livetv.js
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `swBuild()`  [INFERRED]
  docs/HISTORIQUE.md → vite.config.js
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `NativePlayerPlugin`  [INFERRED]
  docs/HISTORIQUE.md → android/app/src/main/java/com/cocolegeek/flux/NativePlayerPlugin.java
- `État du projet (au 5 décembre 2026)` --references--> `NativePlayerPlugin`  [INFERRED]
  docs/HISTORIQUE.md → android/app/src/main/java/com/cocolegeek/flux/NativePlayerPlugin.java
- `Lecteur (Android / TV / Windows)` --references--> `PlayerActivity`  [INFERRED]
  docs/HISTORIQUE.md → android/app/src/main/java/com/cocolegeek/flux/PlayerActivity.java

## Import Cycles
- 2-file cycle: `src/homerow.js -> src/livetv.js -> src/homerow.js`
- 2-file cycle: `src/app.js -> src/detailui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/heroui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/livetv.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/playback.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/rows.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/settingsui.js -> src/app.js`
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
- 2-file cycle: `src/playerpanels.js -> src/touchui.js -> src/playerpanels.js`
- 3-file cycle: `src/app.js -> src/detailui.js -> src/playback.js -> src/app.js`

## Communities (86 total, 17 thin omitted)

### Community 0 - "potimarron.lua"
Cohesion: 0.06
Nodes (118): a2(), activity(), add_volume(), av_apply(), av_options(), behind(), behind_s(), button() (+110 more)

### Community 1 - "settingsui.js"
Cohesion: 0.20
Nodes (16): base(), digest(), enabled(), KINDS, mergeDead(), mergeMaps(), newest(), onRemote() (+8 more)

### Community 2 - "État du projet (au 5 décembre 2026)"
Cohesion: 0.09
Nodes (44): Performance et cache (3 déc.), catSel, panes, brandRows(), BRANDS, capLive(), casing(), ccMem (+36 more)

### Community 5 - "api.js"
Cohesion: 0.12
Nodes (29): base(), bgChain, call(), decEpg(), defaultProxy(), DEMO_M3U, demoCatalog(), demoSeries() (+21 more)

### Community 6 - "tmdb.js"
Cohesion: 0.11
Nodes (33): AFTER_DET, cache, cap1(), DEF, detailMem, episodeStills(), flush(), FR (+25 more)

### Community 7 - "android.view.MotionEvent"
Cohesion: 0.14
Nodes (3): GestureDetector.SimpleOnGestureListener, ScaleGestureDetector.SimpleOnScaleGestureListener, GestureDetector.SimpleOnGestureListener

### Community 8 - "with"
Cohesion: 0.05
Nodes (48): name, runs-on, steps, strategy, timeout-minutes, CHANNEL, arch, profile (+40 more)

### Community 9 - "quality.js"
Cohesion: 0.08
Nodes (39): ALIAS, aliases(), AUDIO_TAGS, BARE_RE, bestTitle(), BKP_RE, catsOf(), compact() (+31 more)

### Community 10 - "UpdatePlugin.java"
Cohesion: 0.07
Nodes (10): HomeRowPlugin, NativePlayerPlugin, UpdatePlugin, graphify, Potimarron TV : consignes pour Claude, Règles, Structure, Vérifier (+2 more)

### Community 11 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 12 - "pages.yml"
Cohesion: 0.06
Nodes (34): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+26 more)

### Community 13 - "steps"
Cohesion: 0.13
Nodes (14): runs-on, steps, jobs, check, name, on, pull_request, push (+6 more)

### Community 14 - "heroui.js"
Cohesion: 0.12
Nodes (36): Lecteur (Android / TV / Windows), streamUrl(), idbGet(), idbSet(), bindHeroSwipe(), featureHero(), fullInfo(), heroDots() (+28 more)

### Community 15 - "rows.js"
Cohesion: 0.13
Nodes (30): homeRowInit(), launch(), publishHome(), HEART, isLiked(), keyIn(), keysOf(), likeKey() (+22 more)

### Community 17 - "build_brand.py"
Cohesion: 0.16
Nodes (15): android(), circle_mask(), mono_layer(), part(), path(), radial(), rounded_mask(), save_png() (+7 more)

### Community 18 - "nav.js"
Cohesion: 0.14
Nodes (23): centerX(), closestX(), goBackTrail(), handlers, inRail(), map, move(), onBack() (+15 more)

### Community 19 - "server.mjs"
Cohesion: 0.08
Nodes (30): adb(), bad, connect(), KEYS, waiting, click(), count(), report() (+22 more)

### Community 20 - "steps"
Cohesion: 0.10
Nodes (20): env, runs-on, steps, CF_TOKEN, jobs, deploy, name, on (+12 more)

### Community 21 - "droplets.py"
Cohesion: 0.22
Nodes (9): bbox(), compose(), _camera(), paint(), _patch(), project(), rot(), _smooth() (+1 more)

### Community 23 - "banner"
Cohesion: 0.18
Nodes (10): alpha_bbox(), app_mark(), banner(), canvas(), free_icon(), Hero, over(), shadow_layer() (+2 more)

### Community 24 - "mpv.js"
Cohesion: 0.15
Nodes (16): args(), connect(), crypto, fetchEpg(), fs, LANGS, languages(), net (+8 more)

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
Cohesion: 0.13
Nodes (17): { app, BrowserWindow, ipcMain, protocol, net, session, dialog, Menu }, { autoUpdater }, checkNow(), createWindow(), downloadNow(), logFile(), macCheck(), macDownload() (+9 more)

### Community 30 - "render.js"
Cohesion: 0.11
Nodes (13): { chromium }, fs, http, MIME, path, [prefix, part = 'all', yawsArg = '0', w = '900', h = '900', pitch = '0', n = '6'], srv, runall.sh script (+5 more)

### Community 31 - "build_sprites.py"
Cohesion: 0.15
Nodes (4): bbox(), bez(), load(), time_for_angle_fraction()

### Community 32 - "build"
Cohesion: 0.10
Nodes (20): build, appId, dmg, extraResources, files, mac, nsis, productName (+12 more)

### Community 33 - "with"
Cohesion: 0.15
Nodes (13): with, cache, cache-dependency-path, distribution, fetch-depth, fetch-tags, if-no-files-found, java-version (+5 more)

### Community 34 - "steps"
Cohesion: 0.27
Nodes (13): steps, steps, steps, continue-on-error, id, if, name, run (+5 more)

### Community 35 - "settingsui.js"
Cohesion: 0.05
Nodes (68): 10 déc. 2026 : synchronisation réactivée, 14 déc. 2026 (soir) : aperçu des chaînes, 22 déc. : démo réelle, audit navigation, ouverture épurée, 22 déc. (suite) : tests par support, irritants, aperçu au doigt, Branches, Dernière construction des applications (3 déc., commit b268116, run 47137266661), Jamais vérifié, Nom et design (3 déc.) (+60 more)

### Community 36 - "VlcPlayerActivity"
Cohesion: 0.08
Nodes (4): Bar, Icon, Slider, VlcPlayerActivity

### Community 37 - "boot"
Cohesion: 0.22
Nodes (11): loadCatalog(), loadM3u(), boot(), quickIntro(), groupMovies(), groupSeries(), liveCat(), pickVariant() (+3 more)

### Community 38 - "jobs"
Cohesion: 0.18
Nodes (11): jobs, macos, version, continue-on-error, needs, runs-on, timeout-minutes, build (+3 more)

### Community 39 - "android"
Cohesion: 0.33
Nodes (6): env, needs, runs-on, APP_BUILD, APP_VERSION, android

### Community 40 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.18
Nodes (12): { app, shell }, buildOf(), download(), fetchUpdate(), find(), fs, getJson(), https (+4 more)

### Community 41 - "on"
Cohesion: 0.40
Nodes (5): on, push, workflow_dispatch, branches, paths

### Community 42 - "netdiag.js"
Cohesion: 0.33
Nodes (4): diagnose(), dns, net, tcp()

### Community 44 - "env"
Cohesion: 0.18
Nodes (11): GH_TOKEN, KEYSTORE_B64, KEYSTORE_PASSWORD, LABEL, VERSION, VITE_BUILD, VITE_PROXY_URL, VITE_SYNC_URL (+3 more)

### Community 45 - "publish"
Cohesion: 0.18
Nodes (10): concurrency, group, publish, name, permissions, contents, if, needs (+2 more)

### Community 46 - "package.json"
Cohesion: 0.22
Nodes (9): dependencies, @capacitor/android@^7.6.11, @capacitor/app@^7.1.2, @capacitor/core@^7.6.11, hls.js@1.5.17, @capacitor/android, @capacitor/app, @capacitor/core (+1 more)

### Community 47 - "app.js"
Cohesion: 0.13
Nodes (30): applyMenu(), buildCatalogPane(), catAt(), catSig(), ckey(), goHome(), markCat(), maxOf() (+22 more)

### Community 48 - "updates"
Cohesion: 0.25
Nodes (7): interval, updates, directory, open-pull-requests-limit, package-ecosystem, schedule, version

### Community 49 - "tv-preview.yml"
Cohesion: 0.15
Nodes (12): jobs, preview, name, on, push, workflow_dispatch, permissions, contents (+4 more)

### Community 50 - "windows"
Cohesion: 0.33
Nodes (6): MPV_SHA256, MPV_URL, windows, env, needs, runs-on

### Community 51 - "log"
Cohesion: 0.19
Nodes (38): catBar(), pickCat(), chooseSheet(), takeOver(), $, esc(), h(), guideList() (+30 more)

### Community 52 - "@capacitor/core"
Cohesion: 0.23
Nodes (27): fmt(), hm(), canReplay(), liveRange(), lv, lvLag(), lvWall(), lvWindow() (+19 more)

### Community 53 - "steps"
Cohesion: 0.09
Nodes (21): env, runs-on, steps, CF_ACCOUNT, CF_TOKEN, jobs, deploy, name (+13 more)

### Community 54 - ".__init__"
Cohesion: 0.33
Nodes (3): alpha_points(), hull(), min_circle()

### Community 55 - "player.js"
Cohesion: 0.25
Nodes (6): proxied, lines, log(), logText(), mask(), createPlayer()

### Community 56 - "pumpkin/package.json"
Cohesion: 0.40
Nodes (4): description, name, private, type

### Community 57 - "tv_preview.sh"
Cohesion: 0.83
Nodes (3): key(), tv_preview.sh script, shot()

### Community 58 - "gradlew script"
Cohesion: 0.22
Nodes (6): concurrency, cancel-in-progress, group, name, permissions, contents

### Community 59 - "fetch"
Cohesion: 0.67
Nodes (3): CORS, fetch(), text()

### Community 67 - "Lot « Direct, séries, réglages » (3 déc.)"
Cohesion: 0.11
Nodes (55): 22 déc. (suite) : la suite après la lecture, Lot « Direct, séries, réglages » (3 déc.), app, actorView(), backToCard(), byAdded(), byRating(), chooseSeason() (+47 more)

### Community 68 - "groupLive"
Cohesion: 0.26
Nodes (10): replayUrl(), serverStamp(), baseName(), cleanName(), groupLive(), idCmp(), isSeparator(), liveKey() (+2 more)

### Community 69 - "store.js"
Cohesion: 0.29
Nodes (7): account, defaults, get(), m3u, set(), tmdbKey, watchSet()

### Community 70 - "steps"
Cohesion: 0.20
Nodes (10): FILM, IPTV_PASS, IPTV_URL, IPTV_USER, steps, env, name, run (+2 more)

### Community 71 - "État du projet (au 9 décembre 2026)"
Cohesion: 0.29
Nodes (6): Backlog (à faire plus tard, proprement), Outils installés pour économiser des jetons, Où on en est, Règles et pièges à retenir, À faire / idées, État du projet (au 9 décembre 2026)

### Community 72 - "playback.js"
Cohesion: 0.18
Nodes (17): ICONS, TI, pushRecent(), isNative, isPhone, isTv, onNativeBack(), playNative() (+9 more)

### Community 74 - "film-test.yml"
Cohesion: 0.22
Nodes (8): concurrency, runs-on, timeout-minutes, jobs, film, name, permissions, contents

### Community 75 - "livetv.js"
Cohesion: 0.14
Nodes (17): devDependencies, @capacitor/cli@^7.6.11, jsdom@^25.0.1, terser@5.36.0, vite@5.4.11, @vitejs/plugin-legacy@5.4.3, vitest@^2.1.9, name (+9 more)

### Community 76 - "film"
Cohesion: 0.22
Nodes (9): default, description, film, on, push, workflow_dispatch, branches, paths (+1 more)

### Community 77 - "api"
Cohesion: 0.25
Nodes (3): mpegts.js@1.7.3, mpegts.js, api

### Community 79 - "demovod.js"
Cohesion: 0.48
Nodes (6): demoEpisodes(), demoVod(), img(), MOVIES, SHOWS, url()

### Community 80 - "steps"
Cohesion: 0.33
Nodes (6): steps, if, name, run, uses, working-directory

### Community 82 - "worker-sync/sync.js"
Cohesion: 0.67
Nodes (3): CORS, fetch(), reply()

### Community 83 - "on"
Cohesion: 0.40
Nodes (5): on, push, workflow_dispatch, branches, paths

### Community 84 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, preview, test

## Knowledge Gaps
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Lot « Direct, séries, réglages » (3 déc.)` connect `Lot « Direct, séries, réglages » (3 déc.)` to `potimarron.lua`, `État du projet (au 5 décembre 2026)`, `PlayerActivity`, `api.js`, `tmdb.js`, `android.view.MotionEvent`, `quality.js`, `UpdatePlugin.java`, `heroui.js`, `rows.js`, `Player.Listener`, `nav.js`, `server.mjs`, `settingsui.js`, `VlcPlayerActivity`, `boot`, `app.js`, `log`, `@capacitor/core`, `groupLive`, `playback.js`, `MainActivity`?**
  _High betweenness centrality (0.393) - this node is a cross-community bridge._
- **Are the 147 inferred relationships involving `Lot « Direct, séries, réglages » (3 déc.)` (e.g. with `.immersive()` and `NativePlayerPlugin`) actually correct?**
  _`Lot « Direct, séries, réglages » (3 déc.)` has 147 INFERRED edges - model-reasoned connections that need verification._
- **Should `potimarron.lua` be split into smaller, more focused modules?**
  _Cohesion score 0.05874639391555206 - nodes in this community are weakly interconnected._
- **Why does `État du projet (au 5 décembre 2026)` connect `settingsui.js` to `potimarron.lua`, `État du projet (au 5 décembre 2026)`, `PlayerActivity`, `api.js`, `quality.js`, `UpdatePlugin.java`, `heroui.js`, `Player.Listener`, `main.js`, `.buildPanel`, `VlcPlayerActivity`, `boot`, `app.js`, `log`, `Lot « Direct, séries, réglages » (3 déc.)`, `playback.js`?**
  _High betweenness centrality (0.248) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `PlayerActivity` (e.g. with `Lecteur (Android / TV / Windows)` and `Lot « Direct, séries, réglages » (3 déc.)`) actually correct?**
  _`PlayerActivity` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `État du projet (au 5 décembre 2026)` be split into smaller, more focused modules?**
  _Cohesion score 0.0935374149659864 - nodes in this community are weakly interconnected._
- **Why does `swBuild()` connect `server.mjs` to `Lot « Direct, séries, réglages » (3 déc.)`?**
  _High betweenness centrality (0.216) - this node is a cross-community bridge._