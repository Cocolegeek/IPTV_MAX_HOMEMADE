# Graph Report - IPTV_MAX_HOMEMADE  (2026-12-09)

## Corpus Check
- 99 files · ~129,818 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 32 file(s) not represented in the graph (top: .woff2 9, .xml 8, (none) 5)

## Summary
- 1459 nodes · 3866 edges · 83 communities (61 shown, 22 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 182 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7a26187f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- potimarron.lua
- settingsui.js
- screens.js
- PlayerActivity
- api.js
- tmdb.js
- $
- heroui.js
- VlcPlayerActivity
- UpdatePlugin.java
- with
- pages.yml
- steps
- searchui.js
- rows.js
- Override
- build_brand.py
- nav.js
- app.js
- steps
- droplets.py
- livetv.js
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
- package.json
- android.view.View
- jobs
- État du projet (au 5 décembre 2026)
- api
- release.yml
- netdiag.js
- release_notes.py
- env
- publish
- package.json
- wordmark.js
- updates
- h
- windows
- player.js
- vite.config.js
- steps
- .__init__
- on
- pumpkin/package.json
- tv_preview.sh
- scripts
- fetch
- .claude/CLAUDE.md
- detailui.js
- .buildUi
- pumpkin.js
- État du projet (au 9 décembre 2026)
- $
- MainActivity.java
- src/sync.js
- channels.js
- Lot « Direct, séries, réglages » (3 déc.)
- Override
- vectorLogo
- guide.js
- Pick
- worker-sync/sync.js
- cnLayer

## God Nodes (most connected - your core abstractions)
1. `PlayerActivity` - 118 edges
2. `Lot « Direct, séries, réglages » (3 déc.)` - 86 edges
3. `$` - 76 edges
4. `h()` - 53 edges
5. `État du projet (au 5 décembre 2026)` - 51 edges
6. `focus()` - 47 edges
7. `VlcPlayerActivity` - 36 edges
8. `open()` - 34 edges
9. `redraw()` - 33 edges
10. `esc()` - 32 edges

## Surprising Connections (you probably didn't know these)
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `swBuild()`  [INFERRED]
  docs/HISTORIQUE.md → vite.config.js
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `loadCatalog()`  [INFERRED]
  docs/HISTORIQUE.md → src/api.js
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `quiet()`  [INFERRED]
  docs/HISTORIQUE.md → src/api.js
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `applyMenu()`  [INFERRED]
  docs/HISTORIQUE.md → src/app.js
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `warmUp()`  [INFERRED]
  docs/HISTORIQUE.md → src/app.js

## Import Cycles
- 2-file cycle: `src/app.js -> src/detailui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/heroui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/livetv.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/playback.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/rows.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/settingsui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/ui.js -> src/app.js`
- 2-file cycle: `src/detailui.js -> src/rows.js -> src/detailui.js`
- 2-file cycle: `src/detailui.js -> src/heroui.js -> src/detailui.js`
- 2-file cycle: `src/detailui.js -> src/playback.js -> src/detailui.js`
- 2-file cycle: `src/heroui.js -> src/rows.js -> src/heroui.js`
- 2-file cycle: `src/livetv.js -> src/rows.js -> src/livetv.js`
- 2-file cycle: `src/playback.js -> src/playerpanels.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/touchui.js -> src/playback.js`
- 2-file cycle: `src/playerpanels.js -> src/touchui.js -> src/playerpanels.js`
- 3-file cycle: `src/app.js -> src/detailui.js -> src/playback.js -> src/app.js`
- 3-file cycle: `src/app.js -> src/heroui.js -> src/playback.js -> src/app.js`
- 3-file cycle: `src/app.js -> src/livetv.js -> src/playback.js -> src/app.js`
- 3-file cycle: `src/app.js -> src/playerpanels.js -> src/playback.js -> src/app.js`
- 3-file cycle: `src/app.js -> src/rows.js -> src/playback.js -> src/app.js`

## Communities (83 total, 22 thin omitted)

### Community 0 - "potimarron.lua"
Cohesion: 0.06
Nodes (118): a2(), activity(), add_volume(), av_apply(), av_options(), behind(), behind_s(), button() (+110 more)

### Community 1 - "settingsui.js"
Cohesion: 0.16
Nodes (26): fillNotes(), hideUpdateBanner(), ago(), buildLabel(), checkNow(), checkUpdate(), justUpdated(), loadNotes() (+18 more)

### Community 2 - "screens.js"
Cohesion: 0.17
Nodes (20): Écrans de démarrage, installation, mise à jour (3 déc.), beams(), CN_BOX, CN_DEPTH, CN_RIBS, CN_TONE, cnWord(), holdHome() (+12 more)

### Community 5 - "api.js"
Cohesion: 0.06
Nodes (60): base(), bgChain, call(), decEpg(), defaultProxy(), demoCatalog(), demoSeries(), epgList() (+52 more)

### Community 6 - "tmdb.js"
Cohesion: 0.12
Nodes (34): AFTER_DET, cache, cap1(), DEF, detailMem, details(), enrich(), episodeStills() (+26 more)

### Community 7 - "$"
Cohesion: 0.19
Nodes (19): backToCard(), playNative(), chosen(), hideLoading(), liveQ(), playOnDevice(), qk(), rememberQ() (+11 more)

### Community 8 - "heroui.js"
Cohesion: 0.15
Nodes (26): idbGet(), idbSet(), leaveFor(), open(), bindHeroSwipe(), featureHero(), fullInfo(), hash() (+18 more)

### Community 10 - "UpdatePlugin.java"
Cohesion: 0.08
Nodes (8): NativePlayerPlugin, UpdatePlugin, graphify, Potimarron TV : consignes pour Claude, Règles, Structure, Vérifier, Économiser les jetons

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
Cohesion: 0.24
Nodes (19): Performance et cache (3 déc.), byAdded(), top(), progSearch(), cardEl(), titleOf2(), whenVisible(), indexBuilder() (+11 more)

### Community 15 - "rows.js"
Cohesion: 0.13
Nodes (27): app, catSel, panes, HEART, isLiked(), likeKey(), likes(), prog() (+19 more)

### Community 17 - "build_brand.py"
Cohesion: 0.16
Nodes (15): android(), circle_mask(), mono_layer(), part(), path(), radial(), rounded_mask(), save_png() (+7 more)

### Community 18 - "nav.js"
Cohesion: 0.15
Nodes (23): centerX(), closestX(), goBackTrail(), handlers, inRail(), map, move(), onBack() (+15 more)

### Community 19 - "app.js"
Cohesion: 0.09
Nodes (29): applyMenu(), catSig(), goHome(), maxOf(), shell(), tabs, dropDetails(), ICONS (+21 more)

### Community 20 - "steps"
Cohesion: 0.10
Nodes (20): env, runs-on, steps, CF_TOKEN, jobs, deploy, name, on (+12 more)

### Community 21 - "droplets.py"
Cohesion: 0.22
Nodes (9): bbox(), compose(), _camera(), paint(), _patch(), project(), rot(), _smooth() (+1 more)

### Community 22 - "livetv.js"
Cohesion: 0.20
Nodes (18): preloadWarm(), warmUp(), chName(), epgLive, epgMem, epgNow(), epgWait, liveById() (+10 more)

### Community 23 - "banner"
Cohesion: 0.18
Nodes (10): alpha_bbox(), app_mark(), banner(), canvas(), free_icon(), Hero, over(), shadow_layer() (+2 more)

### Community 24 - "mpv.js"
Cohesion: 0.16
Nodes (15): args(), connect(), crypto, fetchEpg(), fs, LANGS, languages(), net (+7 more)

### Community 25 - "desktop/package.json"
Cohesion: 0.13
Nodes (16): author, dependencies, electron-updater@6.8.11, description, devDependencies, electron@45.6.0, electron-builder@26.18.0, main (+8 more)

### Community 26 - "Potimarron TV : lecteur IPTV (Xtream) perso"
Cohesion: 0.11
Nodes (16): Composants tiers, Crédits et licences, Données, Application Android et Google TV, Clé TMDB par défaut, Construire, Google TV Streamer 4K / Android / iOS (Capacitor), Hébergement gratuit (GitHub Pages + proxy Cloudflare) (+8 more)

### Community 28 - "main.js"
Cohesion: 0.14
Nodes (11): { app, BrowserWindow, ipcMain, protocol, net, session, dialog, Menu }, { autoUpdater }, createWindow(), logFile(), path, { pathToFileURL }, reveal(), root (+3 more)

### Community 30 - "render.js"
Cohesion: 0.12
Nodes (10): plainGet(), { chromium }, fs, http, MIME, path, [prefix, part = 'all', yawsArg = '0', w = '900', h = '900', pitch = '0', n = '6'], srv (+2 more)

### Community 31 - "build_sprites.py"
Cohesion: 0.15
Nodes (4): bbox(), bez(), load(), time_for_angle_fraction()

### Community 32 - "build"
Cohesion: 0.15
Nodes (13): build, appId, extraResources, files, nsis, productName, publish, win (+5 more)

### Community 33 - "with"
Cohesion: 0.15
Nodes (13): with, cache, cache-dependency-path, distribution, fetch-depth, fetch-tags, if-no-files-found, java-version (+5 more)

### Community 34 - "steps"
Cohesion: 0.26
Nodes (12): steps, steps, continue-on-error, id, if, name, run, shell (+4 more)

### Community 35 - "package.json"
Cohesion: 0.20
Nodes (9): devDependencies, @capacitor/cli@^7.6.11, jsdom@^25.0.1, terser@5.36.0, vitest@^2.1.9, @capacitor/cli, jsdom, terser (+1 more)

### Community 36 - "android.view.View"
Cohesion: 0.10
Nodes (5): ExampleInstrumentedTest, Bar, Icon, Slider, ExampleUnitTest

### Community 38 - "jobs"
Cohesion: 0.20
Nodes (10): env, needs, runs-on, APP_BUILD, jobs, android, version, build (+2 more)

### Community 39 - "État du projet (au 5 décembre 2026)"
Cohesion: 0.11
Nodes (20): Branches, Dernière construction des applications (3 déc., commit b268116, run 47137266661), Jamais vérifié, Lecteur (Android / TV / Windows), Nom et design (3 déc.), Plugins Claude (3 déc.), Reprise de session (5 déc. 2026, nuit) — à lire en premier, Reprise instantanée Android (4 déc.) (+12 more)

### Community 41 - "release.yml"
Cohesion: 0.32
Nodes (3): concurrency, group, name

### Community 42 - "netdiag.js"
Cohesion: 0.33
Nodes (4): diagnose(), dns, net, tcp()

### Community 44 - "env"
Cohesion: 0.22
Nodes (9): GH_TOKEN, KEYSTORE_B64, KEYSTORE_PASSWORD, VERSION, VITE_BUILD, VITE_PROXY_URL, VITE_SYNC_URL, VITE_TMDB_KEY (+1 more)

### Community 45 - "publish"
Cohesion: 0.29
Nodes (7): publish, permissions, contents, if, needs, permissions, runs-on

### Community 46 - "package.json"
Cohesion: 0.17
Nodes (15): dependencies, @capacitor/android@^7.6.11, @capacitor/app@^7.1.2, @capacitor/core@^7.6.11, hls.js@1.5.17, mpegts.js@1.7.3, name, private (+7 more)

### Community 47 - "wordmark.js"
Cohesion: 0.29
Nodes (4): { chromium }, font, fs, path

### Community 48 - "updates"
Cohesion: 0.25
Nodes (7): interval, updates, directory, open-pull-requests-limit, package-ecosystem, schedule, version

### Community 49 - "h"
Cohesion: 0.24
Nodes (25): buildCatalogPane(), catBar(), pickCat(), prebuild(), setCat(), showTab(), chooseSeason(), rowHints() (+17 more)

### Community 50 - "windows"
Cohesion: 0.33
Nodes (6): MPV_SHA256, MPV_URL, windows, env, needs, runs-on

### Community 51 - "player.js"
Cohesion: 0.28
Nodes (5): proxied, lines, log(), logText(), mask()

### Community 52 - "vite.config.js"
Cohesion: 0.25
Nodes (5): vite@5.4.11, @vitejs/plugin-legacy@5.4.3, vite, @vitejs/plugin-legacy, swBuild()

### Community 53 - "steps"
Cohesion: 0.09
Nodes (21): env, runs-on, steps, CF_ACCOUNT, CF_TOKEN, jobs, deploy, name (+13 more)

### Community 54 - ".__init__"
Cohesion: 0.33
Nodes (3): alpha_points(), hull(), min_circle()

### Community 55 - "on"
Cohesion: 0.40
Nodes (5): on, push, workflow_dispatch, branches, paths

### Community 56 - "pumpkin/package.json"
Cohesion: 0.40
Nodes (4): description, name, private, type

### Community 57 - "tv_preview.sh"
Cohesion: 0.83
Nodes (3): key(), tv_preview.sh script, shot()

### Community 58 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, preview, test

### Community 59 - "fetch"
Cohesion: 0.67
Nodes (3): CORS, fetch(), text()

### Community 67 - "detailui.js"
Cohesion: 0.18
Nodes (22): actorView(), byRating(), closeDetail(), creditLookup(), fillDetails(), fillTitles(), kindIdx, matchCredits() (+14 more)

### Community 69 - "pumpkin.js"
Cohesion: 0.11
Nodes (4): cnReady(), cnSprites, load(), markUrl

### Community 71 - "État du projet (au 9 décembre 2026)"
Cohesion: 0.33
Nodes (5): Outils installés pour économiser des jetons, Où on en est, Règles et pièges à retenir, À faire / idées, État du projet (au 9 décembre 2026)

### Community 72 - "$"
Cohesion: 0.21
Nodes (36): streamUrl(), $, fmt(), canReplay(), liveRange(), lv, lvLag(), lvWall() (+28 more)

### Community 74 - "src/sync.js"
Cohesion: 0.24
Nodes (13): base(), digest(), KINDS, mergeDead(), mergeMaps(), newest(), onRemote(), onRemoteChange() (+5 more)

### Community 75 - "channels.js"
Cohesion: 0.17
Nodes (20): brandRows(), BRANDS, capLive(), casing(), ccMem, ccOf(), chBase(), cleanCat() (+12 more)

### Community 78 - "vectorLogo"
Cohesion: 0.49
Nodes (11): blur(), cnCut(), cnMirror(), cnPlay(), cnRib(), cnShadow(), cnSpec(), cnStem() (+3 more)

### Community 79 - "guide.js"
Cohesion: 0.33
Nodes (6): hm(), guideList(), guideMenu(), mem, minutes(), S

### Community 82 - "worker-sync/sync.js"
Cohesion: 0.67
Nodes (3): CORS, fetch(), reply()

### Community 83 - "cnLayer"
Cohesion: 0.67
Nodes (3): cnBox(), cnLayer(), pc()

## Knowledge Gaps
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `État du projet (au 5 décembre 2026)` connect `État du projet (au 5 décembre 2026)` to `potimarron.lua`, `settingsui.js`, `screens.js`, `PlayerActivity`, `.buildPills`, `api.js`, `$`, `UpdatePlugin.java`, `channels.js`, `Lot « Direct, séries, réglages » (3 déc.)`, `searchui.js`, `h`, `main.js`, `.buildPanel`?**
  _High betweenness centrality (0.291) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `PlayerActivity` (e.g. with `Lecteur (Android / TV / Windows)` and `Lot « Direct, séries, réglages » (3 déc.)`) actually correct?**
  _`PlayerActivity` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `potimarron.lua` be split into smaller, more focused modules?**
  _Cohesion score 0.05861526357199056 - nodes in this community are weakly interconnected._
- **Why does `Lot « Direct, séries, réglages » (3 déc.)` connect `Lot « Direct, séries, réglages » (3 déc.)` to `potimarron.lua`, `settingsui.js`, `screens.js`, `PlayerActivity`, `api.js`, `tmdb.js`, `$`, `heroui.js`, `VlcPlayerActivity`, `UpdatePlugin.java`, `searchui.js`, `nav.js`, `app.js`, `livetv.js`, `.refresh`, `.buildPills`, `État du projet (au 5 décembre 2026)`, `h`, `vite.config.js`, `detailui.js`, `.buildUi`, `MainActivity.java`, `vectorLogo`, `cnLayer`?**
  _High betweenness centrality (0.243) - this node is a cross-community bridge._
- **Are the 85 inferred relationships involving `Lot « Direct, séries, réglages » (3 déc.)` (e.g. with `.immersive()` and `NativePlayerPlugin`) actually correct?**
  _`Lot « Direct, séries, réglages » (3 déc.)` has 85 INFERRED edges - model-reasoned connections that need verification._
- **Should `PlayerActivity.java` be split into smaller, more focused modules?**
  _Cohesion score 0.046511627906976744 - nodes in this community are weakly interconnected._
- **Why does `Potimarron : rendu 3D, animation et logos` connect `État du projet (au 5 décembre 2026)` to `build_brand.py`?**
  _High betweenness centrality (0.213) - this node is a cross-community bridge._