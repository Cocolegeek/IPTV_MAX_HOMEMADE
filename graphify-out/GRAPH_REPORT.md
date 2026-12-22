# Graph Report - IPTV_MAX_HOMEMADE  (2026-12-22)

## Corpus Check
- 112 files · ~137,889 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .xml 9, .woff2 9, (none) 5)

## Summary
- 1598 nodes · 4267 edges · 81 communities (58 shown, 23 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 283 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `049bc6f6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- potimarron.lua
- preview.js
- État du projet (au 5 décembre 2026)
- PlayerActivity
- api.js
- tmdb.js
- android.view.MotionEvent
- with
- .build
- UpdatePlugin.java
- with
- pages.yml
- steps
- searchui.js
- rows.js
- Player.Listener
- build_brand.py
- nav.js
- android.mjs
- steps
- droplets.py
- ExampleInstrumentedTest.java
- banner
- mpv.js
- desktop/package.json
- Potimarron TV : lecteur IPTV (Xtream) perso
- main.js
- render.js
- build_sprites.py
- build
- with
- steps
- app.js
- android.view.View
- jobs
- android
- Potimarron : rendu 3D, animation et logos
- release.yml
- netdiag.js
- release_notes.py
- env
- publish
- package.json
- wordmark.js
- updates
- tests-supports.yml
- windows
- android
- dependencies
- steps
- .__init__
- web.mjs
- pumpkin/package.json
- tv_preview.sh
- steps
- fetch
- .claude/CLAUDE.md
- Lot « Direct, séries, réglages » (3 déc.)
- windows.mjs
- on
- VlcPlayerActivity.java
- État du projet (au 9 décembre 2026)
- playback.js
- MainActivity.java
- scripts
- livetv.js
- web
- e2e/README.md
- Pick
- worker-sync/sync.js

## God Nodes (most connected - your core abstractions)
1. `PlayerActivity` - 119 edges
2. `$` - 79 edges
3. `h()` - 56 edges
4. `focus()` - 49 edges
5. `VlcPlayerActivity` - 37 edges
6. `open()` - 36 edges
7. `esc()` - 36 edges
8. `redraw()` - 33 edges
9. `norm()` - 25 edges
10. `draw_bottom()` - 23 edges

## Surprising Connections (you probably didn't know these)
- `14 déc. 2026 (soir) : aperçu des chaînes` --references--> `liveNow()`  [INFERRED]
  docs/HISTORIQUE.md → src/livetv.js
- `Nom et design (3 déc.)` --references--> `logoMark()`  [INFERRED]
  docs/HISTORIQUE.md → src/screens.js
- `Ce que fabrique `build_brand.py`` --references--> `logoMark()`  [INFERRED]
  tools/pumpkin/README.md → src/screens.js
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `swBuild()`  [INFERRED]
  docs/HISTORIQUE.md → vite.config.js
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `NativePlayerPlugin`  [INFERRED]
  docs/HISTORIQUE.md → android/app/src/main/java/com/cocolegeek/flux/NativePlayerPlugin.java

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
- 2-file cycle: `src/detailui.js -> src/playback.js -> src/detailui.js`
- 2-file cycle: `src/detailui.js -> src/rows.js -> src/detailui.js`
- 2-file cycle: `src/heroui.js -> src/rows.js -> src/heroui.js`
- 2-file cycle: `src/livetv.js -> src/playback.js -> src/livetv.js`
- 2-file cycle: `src/livetv.js -> src/rows.js -> src/livetv.js`
- 2-file cycle: `src/playback.js -> src/playerpanels.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/preview.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/touchui.js -> src/playback.js`
- 2-file cycle: `src/preview.js -> src/rows.js -> src/preview.js`
- 2-file cycle: `src/playerpanels.js -> src/touchui.js -> src/playerpanels.js`
- 3-file cycle: `src/app.js -> src/detailui.js -> src/playback.js -> src/app.js`

## Communities (81 total, 23 thin omitted)

### Community 0 - "potimarron.lua"
Cohesion: 0.06
Nodes (118): a2(), activity(), add_volume(), av_apply(), av_options(), behind(), behind_s(), button() (+110 more)

### Community 1 - "preview.js"
Cohesion: 0.06
Nodes (40): proxied, idbGet(), idbSet(), providerInfo(), liveNow(), lines, log(), mask() (+32 more)

### Community 2 - "État du projet (au 5 décembre 2026)"
Cohesion: 0.08
Nodes (33): 10 déc. 2026 : synchronisation réactivée, 14 déc. 2026 (soir) : aperçu des chaînes, 22 déc. : démo réelle, audit navigation, ouverture épurée, Branches, Dernière construction des applications (3 déc., commit b268116, run 47137266661), Jamais vérifié, Nom et design (3 déc.), Plugins Claude (3 déc.) (+25 more)

### Community 5 - "api.js"
Cohesion: 0.06
Nodes (66): Performance et cache (3 déc.), base(), bgChain, call(), decEpg(), defaultProxy(), DEMO_M3U, demoCatalog() (+58 more)

### Community 6 - "tmdb.js"
Cohesion: 0.12
Nodes (34): AFTER_DET, cache, cap1(), DEF, detailMem, details(), enrich(), episodeStills() (+26 more)

### Community 8 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 10 - "UpdatePlugin.java"
Cohesion: 0.07
Nodes (10): HomeRowPlugin, NativePlayerPlugin, UpdatePlugin, graphify, Potimarron TV : consignes pour Claude, Règles, Structure, Vérifier (+2 more)

### Community 11 - "with"
Cohesion: 0.06
Nodes (34): jobs, preview, name, on, push, workflow_dispatch, permissions, contents (+26 more)

### Community 12 - "pages.yml"
Cohesion: 0.06
Nodes (34): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+26 more)

### Community 13 - "steps"
Cohesion: 0.13
Nodes (14): runs-on, steps, jobs, check, name, on, pull_request, push (+6 more)

### Community 14 - "searchui.js"
Cohesion: 0.28
Nodes (18): byAdded(), creditLookup(), top(), cardEl(), titleOf2(), createIndex(), allItems(), index() (+10 more)

### Community 15 - "rows.js"
Cohesion: 0.13
Nodes (27): homeRowInit(), launch(), publishHome(), HEART, isLiked(), likeKey(), likes(), prog() (+19 more)

### Community 17 - "build_brand.py"
Cohesion: 0.16
Nodes (15): android(), circle_mask(), mono_layer(), part(), path(), radial(), rounded_mask(), save_png() (+7 more)

### Community 18 - "nav.js"
Cohesion: 0.14
Nodes (23): centerX(), closestX(), goBackTrail(), handlers, inRail(), map, move(), onBack() (+15 more)

### Community 19 - "android.mjs"
Cohesion: 0.25
Nodes (11): adb(), bad, connect(), KEYS, waiting, click(), count(), report() (+3 more)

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

### Community 35 - "app.js"
Cohesion: 0.05
Nodes (116): Lecteur (Android / TV / Windows), @capacitor/core, app, applyMenu(), boot(), buildCatalogPane(), catAt(), catBar() (+108 more)

### Community 36 - "android.view.View"
Cohesion: 0.17
Nodes (3): Bar, Icon, Slider

### Community 38 - "jobs"
Cohesion: 0.18
Nodes (11): jobs, macos, version, continue-on-error, needs, runs-on, timeout-minutes, build (+3 more)

### Community 39 - "android"
Cohesion: 0.33
Nodes (6): env, needs, runs-on, APP_BUILD, APP_VERSION, android

### Community 40 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.18
Nodes (12): { app, shell }, buildOf(), download(), fetchUpdate(), find(), fs, getJson(), https (+4 more)

### Community 41 - "release.yml"
Cohesion: 0.18
Nodes (8): concurrency, group, name, on, push, workflow_dispatch, branches, paths

### Community 42 - "netdiag.js"
Cohesion: 0.33
Nodes (4): diagnose(), dns, net, tcp()

### Community 44 - "env"
Cohesion: 0.18
Nodes (11): GH_TOKEN, KEYSTORE_B64, KEYSTORE_PASSWORD, LABEL, VERSION, VITE_BUILD, VITE_PROXY_URL, VITE_SYNC_URL (+3 more)

### Community 45 - "publish"
Cohesion: 0.29
Nodes (7): publish, permissions, contents, if, needs, permissions, runs-on

### Community 46 - "package.json"
Cohesion: 0.14
Nodes (17): devDependencies, @capacitor/cli@^7.6.11, jsdom@^25.0.1, terser@5.36.0, vite@5.4.11, @vitejs/plugin-legacy@5.4.3, vitest@^2.1.9, name (+9 more)

### Community 48 - "updates"
Cohesion: 0.25
Nodes (7): interval, updates, directory, open-pull-requests-limit, package-ecosystem, schedule, version

### Community 49 - "tests-supports.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, jobs, windows, name, permissions, contents (+3 more)

### Community 50 - "windows"
Cohesion: 0.33
Nodes (6): MPV_SHA256, MPV_URL, windows, env, needs, runs-on

### Community 51 - "android"
Cohesion: 0.17
Nodes (12): name, runs-on, strategy, timeout-minutes, arch, profile, support, target (+4 more)

### Community 52 - "dependencies"
Cohesion: 0.20
Nodes (10): dependencies, @capacitor/android@^7.6.11, @capacitor/app@^7.1.2, @capacitor/core@^7.6.11, hls.js@1.5.17, mpegts.js@1.7.3, @capacitor/android, @capacitor/app (+2 more)

### Community 53 - "steps"
Cohesion: 0.09
Nodes (21): env, runs-on, steps, CF_ACCOUNT, CF_TOKEN, jobs, deploy, name (+13 more)

### Community 54 - ".__init__"
Cohesion: 0.33
Nodes (3): alpha_points(), hull(), min_circle()

### Community 55 - "web.mjs"
Cohesion: 0.20
Nodes (5): { chromium }, KEYS, server, SUPPORTS, swBuild()

### Community 56 - "pumpkin/package.json"
Cohesion: 0.40
Nodes (4): description, name, private, type

### Community 57 - "tv_preview.sh"
Cohesion: 0.83
Nodes (3): key(), tv_preview.sh script, shot()

### Community 58 - "steps"
Cohesion: 0.36
Nodes (9): steps, if, name, run, shell, uses, working-directory, steps (+1 more)

### Community 59 - "fetch"
Cohesion: 0.67
Nodes (3): CORS, fetch(), text()

### Community 67 - "Lot « Direct, séries, réglages » (3 déc.)"
Cohesion: 0.11
Nodes (47): Lot « Direct, séries, réglages » (3 déc.), cleanCat(), actorView(), backToCard(), byRating(), closeDetail(), dropDetails(), fillDetails() (+39 more)

### Community 68 - "windows.mjs"
Cohesion: 0.29
Nodes (4): bad, { _electron }, exe, KEYS

### Community 69 - "on"
Cohesion: 0.40
Nodes (5): on, push, workflow_dispatch, branches, paths

### Community 71 - "État du projet (au 9 décembre 2026)"
Cohesion: 0.29
Nodes (6): Backlog (à faire plus tard, proprement), Outils installés pour économiser des jetons, Où on en est, Règles et pièges à retenir, À faire / idées, État du projet (au 9 décembre 2026)

### Community 72 - "playback.js"
Cohesion: 0.12
Nodes (54): fmt(), hm(), ICONS, TI, canReplay(), liveRange(), lv, lvLag() (+46 more)

### Community 74 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, preview, test

### Community 75 - "livetv.js"
Cohesion: 0.14
Nodes (28): catSel, panes, preloadWarm(), warmUp(), chName(), findChannels(), keyOf(), rankMap() (+20 more)

### Community 77 - "web"
Cohesion: 0.50
Nodes (4): web, name, runs-on, timeout-minutes

### Community 82 - "worker-sync/sync.js"
Cohesion: 0.67
Nodes (3): CORS, fetch(), reply()

## Knowledge Gaps
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Lot « Direct, séries, réglages » (3 déc.)` connect `Lot « Direct, séries, réglages » (3 déc.)` to `potimarron.lua`, `État du projet (au 5 décembre 2026)`, `PlayerActivity`, `api.js`, `tmdb.js`, `UpdatePlugin.java`, `searchui.js`, `rows.js`, `Player.Listener`, `nav.js`, `.refresh`, `app.js`, `.buildPills`, `web.mjs`, `VlcPlayerActivity.java`, `playback.js`, `MainActivity.java`, `livetv.js`, `.tvScrubBy`?**
  _High betweenness centrality (0.347) - this node is a cross-community bridge._
- **Are the 150 inferred relationships involving `Lot « Direct, séries, réglages » (3 déc.)` (e.g. with `.immersive()` and `NativePlayerPlugin`) actually correct?**
  _`Lot « Direct, séries, réglages » (3 déc.)` has 150 INFERRED edges - model-reasoned connections that need verification._
- **Should `potimarron.lua` be split into smaller, more focused modules?**
  _Cohesion score 0.05874639391555206 - nodes in this community are weakly interconnected._
- **Why does `État du projet (au 5 décembre 2026)` connect `État du projet (au 5 décembre 2026)` to `potimarron.lua`, `PlayerActivity`, `api.js`, `UpdatePlugin.java`, `rows.js`, `Player.Listener`, `main.js`, `.buildPanel`, `app.js`, `.buildPills`, `Lot « Direct, séries, réglages » (3 déc.)`, `VlcPlayerActivity.java`, `playback.js`, `livetv.js`?**
  _High betweenness centrality (0.260) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `PlayerActivity` (e.g. with `Lecteur (Android / TV / Windows)` and `Lot « Direct, séries, réglages » (3 déc.)`) actually correct?**
  _`PlayerActivity` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `preview.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0647307924984876 - nodes in this community are weakly interconnected._
- **Why does `swBuild()` connect `web.mjs` to `Lot « Direct, séries, réglages » (3 déc.)`?**
  _High betweenness centrality (0.175) - this node is a cross-community bridge._