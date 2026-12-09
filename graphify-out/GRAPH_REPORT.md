# Graph Report - IPTV_MAX_HOMEMADE  (2026-12-09)

## Corpus Check
- 67 files · ~125,246 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 31 file(s) not represented in the graph (top: .woff2 9, .xml 8, (none) 5)

## Summary
- 1342 nodes · 3334 edges · 75 communities (54 shown, 21 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 280 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `25c56557`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- potimarron.lua
- app.js
- screens.js
- PlayerActivity
- api.js
- tmdb.js
- h
- play
- VlcPlayerActivity
- UpdatePlugin.java
- with
- pages.yml
- pumpkin.js
- Lot « Direct, séries, réglages » (3 déc.)
- Icon
- Override
- build_brand.py
- nav.js
- steps
- droplets.py
- open
- banner
- mpv.js
- desktop/package.json
- Potimarron TV : lecteur IPTV (Xtream) perso
- .refresh
- main.js
- render.js
- build_sprites.py
- build
- with
- steps
- package.json
- ExampleInstrumentedTest.java
- .buildPills
- jobs
- native.js
- api
- release.yml
- netdiag.js
- release_notes.py
- env
- publish
- dependencies
- wordmark.js
- search.js
- MainActivity.java
- windows
- player.js
- vite.config.js
- resumeMenu
- .__init__
- on
- pumpkin/package.json
- tv_preview.sh
- scripts
- fetch
- .claude/CLAUDE.md
- Override
- État du projet (au 5 décembre 2026)
- showTab
- playOnDevice
- État du projet (au 9 décembre 2026)
- vectorLogo
- .say
- logoMark

## God Nodes (most connected - your core abstractions)
1. `Lot « Direct, séries, réglages » (3 déc.)` - 160 edges
2. `PlayerActivity` - 118 edges
3. `État du projet (au 5 décembre 2026)` - 65 edges
4. `h()` - 41 edges
5. `focus()` - 38 edges
6. `VlcPlayerActivity` - 36 edges
7. `redraw()` - 33 edges
8. `open()` - 24 edges
9. `draw_bottom()` - 23 edges
10. `esc()` - 22 edges

## Surprising Connections (you probably didn't know these)
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `holdSeek()`  [INFERRED]
  docs/HISTORIQUE.md → src/app.js
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `swBuild()`  [INFERRED]
  docs/HISTORIQUE.md → vite.config.js
- `Lecteur (Android / TV / Windows)` --references--> `PlayerActivity`  [INFERRED]
  docs/HISTORIQUE.md → android/app/src/main/java/com/cocolegeek/flux/PlayerActivity.java
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `PlayerActivity`  [INFERRED]
  docs/HISTORIQUE.md → android/app/src/main/java/com/cocolegeek/flux/PlayerActivity.java
- `État du projet (au 5 décembre 2026)` --references--> `PlayerActivity`  [INFERRED]
  docs/HISTORIQUE.md → android/app/src/main/java/com/cocolegeek/flux/PlayerActivity.java

## Import Cycles
- None detected.

## Communities (75 total, 21 thin omitted)

### Community 0 - "potimarron.lua"
Cohesion: 0.06
Nodes (118): a2(), activity(), add_volume(), av_apply(), av_options(), behind(), behind_s(), button() (+110 more)

### Community 1 - "app.js"
Cohesion: 0.04
Nodes (64): acct, ago(), app, bcMem, born(), BRANDS, buildLabel(), catSel (+56 more)

### Community 2 - "screens.js"
Cohesion: 0.15
Nodes (23): beams(), CN_BOX, CN_DEPTH, CN_RIBS, CN_TONE, cnBox(), cnLayer(), cnWord() (+15 more)

### Community 5 - "api.js"
Cohesion: 0.06
Nodes (61): Performance et cache (3 déc.), base(), bgChain, call(), defaultProxy(), demoCatalog(), demoSeries(), group() (+53 more)

### Community 6 - "tmdb.js"
Cohesion: 0.08
Nodes (43): Lecteur (Android / TV / Windows), fullInfo(), account, defaults, kv, m3u, settings, tmdbKey (+35 more)

### Community 7 - "h"
Cohesion: 0.19
Nodes (26): aboutView(), actionRow(), applyMenu(), applyOpt(), avPanel(), buildCatalogPane(), catBar(), chooseOpt() (+18 more)

### Community 8 - "play"
Cohesion: 0.17
Nodes (27): barDrag(), canReplay(), fmt(), goLive(), hm(), holdFast(), liveRange(), lvEpg() (+19 more)

### Community 10 - "UpdatePlugin.java"
Cohesion: 0.08
Nodes (9): NativePlayerPlugin, UpdatePlugin, graphify, Potimarron TV : consignes pour Claude, Règles, Structure, Vérifier, Économiser les jetons (+1 more)

### Community 11 - "with"
Cohesion: 0.06
Nodes (34): jobs, preview, name, on, push, workflow_dispatch, permissions, contents (+26 more)

### Community 12 - "pages.yml"
Cohesion: 0.06
Nodes (33): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+25 more)

### Community 13 - "pumpkin.js"
Cohesion: 0.10
Nodes (6): Reprise de session (5 déc. 2026, nuit) — à lire en premier, cnReady(), cnSprites, load(), markUrl, probeVideo()

### Community 14 - "Lot « Direct, séries, réglages » (3 déc.)"
Cohesion: 0.12
Nodes (41): Lot « Direct, séries, réglages » (3 déc.), actorView(), allItems(), backToCard(), bindHeroSwipe(), byAdded(), cardEl(), closeDetail() (+33 more)

### Community 15 - "Icon"
Cohesion: 0.13
Nodes (3): Bar, Icon, Slider

### Community 17 - "build_brand.py"
Cohesion: 0.16
Nodes (15): android(), circle_mask(), mono_layer(), part(), path(), radial(), rounded_mask(), save_png() (+7 more)

### Community 19 - "nav.js"
Cohesion: 0.16
Nodes (22): centerX(), closestX(), goBackTrail(), handlers, inRail(), map, move(), onBack() (+14 more)

### Community 20 - "steps"
Cohesion: 0.10
Nodes (20): env, runs-on, steps, CF_TOKEN, jobs, deploy, name, on (+12 more)

### Community 21 - "droplets.py"
Cohesion: 0.22
Nodes (9): bbox(), compose(), _camera(), paint(), _patch(), project(), rot(), _smooth() (+1 more)

### Community 22 - "open"
Cohesion: 0.08
Nodes (38): byCat(), byCat0(), byRating(), chName(), cleanCat(), epgNow(), epName(), fillDetails() (+30 more)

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
Cohesion: 0.21
Nodes (11): devDependencies, @capacitor/cli@^7.6.11, terser@5.36.0, @vitejs/plugin-legacy@5.4.3, name, private, type, version (+3 more)

### Community 38 - "jobs"
Cohesion: 0.20
Nodes (10): env, needs, runs-on, APP_BUILD, jobs, android, version, build (+2 more)

### Community 39 - "native.js"
Cohesion: 0.22
Nodes (9): Reprise instantanée Android (4 déc.), @capacitor/core@^7.6.11, @capacitor/core, isNative, isPhone, isTv, leave(), onNativeBack() (+1 more)

### Community 40 - "api"
Cohesion: 0.25
Nodes (3): mpegts.js@1.7.3, mpegts.js, api

### Community 41 - "release.yml"
Cohesion: 0.32
Nodes (3): concurrency, group, name

### Community 42 - "netdiag.js"
Cohesion: 0.33
Nodes (4): diagnose(), dns, net, tcp()

### Community 44 - "env"
Cohesion: 0.29
Nodes (7): GH_TOKEN, KEYSTORE_B64, KEYSTORE_PASSWORD, VERSION, VITE_BUILD, VITE_TMDB_KEY, env

### Community 45 - "publish"
Cohesion: 0.29
Nodes (7): publish, permissions, contents, if, needs, permissions, runs-on

### Community 46 - "dependencies"
Cohesion: 0.29
Nodes (7): dependencies, @capacitor/android@^7.6.11, @capacitor/app@^7.1.2, hls.js@1.5.17, @capacitor/android, @capacitor/app, hls.js

### Community 47 - "wordmark.js"
Cohesion: 0.29
Nodes (4): { chromium }, font, fs, path

### Community 48 - "search.js"
Cohesion: 0.42
Nodes (8): creditLookup(), builder(), createIndex(), distance(), indexBuilder(), norm(), searcher(), matchWord()

### Community 50 - "windows"
Cohesion: 0.33
Nodes (6): MPV_SHA256, MPV_URL, windows, env, needs, runs-on

### Community 52 - "vite.config.js"
Cohesion: 0.33
Nodes (3): vite@5.4.11, vite, swBuild()

### Community 53 - "resumeMenu"
Cohesion: 0.24
Nodes (10): isLiked(), likeButton(), likeKey(), likes(), prog(), progKey(), progPct(), progSub() (+2 more)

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
Cohesion: 0.50
Nodes (4): scripts, build, dev, preview

### Community 59 - "fetch"
Cohesion: 0.67
Nodes (3): CORS, fetch(), text()

### Community 68 - "État du projet (au 5 décembre 2026)"
Cohesion: 0.18
Nodes (16): Branches, Dernière construction des applications (3 déc., commit b268116, run 47137266661), Jamais vérifié, Plugins Claude (3 déc.), Signature Android réparée (3 déc.), À faire ensuite, À savoir, État du projet (au 5 décembre 2026) (+8 more)

### Community 69 - "showTab"
Cohesion: 0.33
Nodes (9): closePlayer(), dropDetails(), goBack(), goHome(), playerOpen(), shell(), showTab(), tabIcon() (+1 more)

### Community 70 - "playOnDevice"
Cohesion: 0.18
Nodes (21): streamUrl(), chosen(), episodesPanel(), go(), hideLoading(), learnSkip(), liveQ(), playOnDevice() (+13 more)

### Community 71 - "État du projet (au 9 décembre 2026)"
Cohesion: 0.33
Nodes (5): Outils installés pour économiser des jetons, Où on en est, Règles et pièges à retenir, À faire / idées, État du projet (au 9 décembre 2026)

### Community 72 - "vectorLogo"
Cohesion: 0.49
Nodes (11): blur(), cnCut(), cnMirror(), cnPlay(), cnRib(), cnShadow(), cnSpec(), cnStem() (+3 more)

### Community 74 - "logoMark"
Cohesion: 0.29
Nodes (6): Nom et design (3 déc.), logoMark(), updateBanner(), Ce que fabrique `build_brand.py`, Potimarron : rendu 3D, animation et logos, Refaire les images après un changement (couleur, forme, éclairage dans `scene.html`)

## Knowledge Gaps
- **21 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Lot « Direct, séries, réglages » (3 déc.)` connect `Lot « Direct, séries, réglages » (3 déc.)` to `potimarron.lua`, `app.js`, `screens.js`, `PlayerActivity`, `api.js`, `tmdb.js`, `h`, `play`, `VlcPlayerActivity`, `UpdatePlugin.java`, `Override`, `nav.js`, `open`, `.refresh`, `.buildPills`, `native.js`, `search.js`, `MainActivity.java`, `vite.config.js`, `resumeMenu`, `État du projet (au 5 décembre 2026)`, `showTab`, `playOnDevice`, `vectorLogo`, `.say`, `logoMark`?**
  _High betweenness centrality (0.309) - this node is a cross-community bridge._
- **Are the 159 inferred relationships involving `Lot « Direct, séries, réglages » (3 déc.)` (e.g. with `.immersive()` and `NativePlayerPlugin`) actually correct?**
  _`Lot « Direct, séries, réglages » (3 déc.)` has 159 INFERRED edges - model-reasoned connections that need verification._
- **Should `potimarron.lua` be split into smaller, more focused modules?**
  _Cohesion score 0.05861526357199056 - nodes in this community are weakly interconnected._
- **Why does `État du projet (au 5 décembre 2026)` connect `État du projet (au 5 décembre 2026)` to `potimarron.lua`, `app.js`, `screens.js`, `PlayerActivity`, `api.js`, `tmdb.js`, `h`, `UpdatePlugin.java`, `pumpkin.js`, `Lot « Direct, séries, réglages » (3 déc.)`, `Icon`, `open`, `main.js`, `.buildPanel`, `.buildPills`, `native.js`, `search.js`, `playOnDevice`, `logoMark`?**
  _High betweenness centrality (0.261) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `PlayerActivity` (e.g. with `Lecteur (Android / TV / Windows)` and `Lot « Direct, séries, réglages » (3 déc.)`) actually correct?**
  _`PlayerActivity` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `app.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0418622848200313 - nodes in this community are weakly interconnected._
- **Why does `PlayerActivity` connect `PlayerActivity` to `PlayerActivity.java`, `État du projet (au 5 décembre 2026)`, `.buildPills`, `tmdb.js`, `.say`, `Lot « Direct, séries, réglages » (3 déc.)`, `Icon`, `Override`, `VlcPlayerActivity.java`, `.refresh`, `.buildPanel`?**
  _High betweenness centrality (0.208) - this node is a cross-community bridge._