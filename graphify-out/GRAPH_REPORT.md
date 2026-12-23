# Graph Report - IPTV_MAX_HOMEMADE  (2026-12-23)

## Corpus Check
- 120 files · ~146,582 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .xml 9, .woff2 9, (none) 5)

## Summary
- 1788 nodes · 4656 edges · 94 communities (69 shown, 25 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 307 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `dc2b4a76`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- potimarron.lua
- settingsui.js
- État du projet (au 5 décembre 2026)
- PlayerActivity
- api.js
- tmdb.js
- .tvScrubBy
- with
- quality.js
- UpdatePlugin.java
- with
- pages.yml
- steps
- $
- rows.js
- .onStart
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
- Icon
- boot
- jobs
- android
- Potimarron : rendu 3D, animation et logos
- gradlew script
- netdiag.js
- release_notes.py
- env
- publish
- package.json
- app.js
- updates
- with
- windows
- log
- playback.js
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
- VlcPlayer
- État du projet (au 9 décembre 2026)
- MainActivity.java
- .buildPanel
- livetv.js
- Lecteur (Android / TV / Windows)
- api
- e2e/README.md
- demovod.js
- open
- plainGet
- worker-sync/sync.js
- on
- scripts
- film_test.sh
- android
- steps
- Potimarron : rendu 3D, animation et logos
- Pick
- android.view.ScaleGestureDetector
- web

## God Nodes (most connected - your core abstractions)
1. `PlayerActivity` - 130 edges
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
- `Nom et design (3 déc.)` --references--> `logoMark()`  [INFERRED]
  docs/HISTORIQUE.md → src/screens.js
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `swBuild()`  [INFERRED]
  docs/HISTORIQUE.md → vite.config.js
- `Ce que fabrique `build_brand.py`` --references--> `logoMark()`  [INFERRED]
  tools/pumpkin/README.md → src/screens.js
- `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé` --references--> `PlayerActivity`  [INFERRED]
  docs/HISTORIQUE.md → android/app/src/main/java/com/cocolegeek/flux/PlayerActivity.java
- `Lecteur (Android / TV / Windows)` --references--> `PlayerActivity`  [INFERRED]
  docs/HISTORIQUE.md → android/app/src/main/java/com/cocolegeek/flux/PlayerActivity.java

## Import Cycles
- 2-file cycle: `src/app.js -> src/heroui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/rows.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/livetv.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/settingsui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/detailui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/playback.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/ui.js -> src/app.js`
- 2-file cycle: `src/heroui.js -> src/rows.js -> src/heroui.js`
- 2-file cycle: `src/preview.js -> src/rows.js -> src/preview.js`
- 2-file cycle: `src/detailui.js -> src/heroui.js -> src/detailui.js`
- 2-file cycle: `src/detailui.js -> src/rows.js -> src/detailui.js`
- 2-file cycle: `src/endscreen.js -> src/playback.js -> src/endscreen.js`
- 2-file cycle: `src/livetv.js -> src/rows.js -> src/livetv.js`
- 2-file cycle: `src/livetv.js -> src/playback.js -> src/livetv.js`
- 2-file cycle: `src/playback.js -> src/preview.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/playerpanels.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/touchui.js -> src/playback.js`
- 2-file cycle: `src/homerow.js -> src/livetv.js -> src/homerow.js`
- 2-file cycle: `src/playerpanels.js -> src/touchui.js -> src/playerpanels.js`
- 3-file cycle: `src/app.js -> src/playback.js -> src/preview.js -> src/app.js`

## Communities (94 total, 25 thin omitted)

### Community 0 - "potimarron.lua"
Cohesion: 0.06
Nodes (118): a2(), activity(), add_volume(), av_apply(), av_options(), behind(), behind_s(), button() (+110 more)

### Community 1 - "settingsui.js"
Cohesion: 0.23
Nodes (14): base(), digest(), enabled(), KINDS, mergeDead(), mergeMaps(), newest(), onRemote() (+6 more)

### Community 2 - "État du projet (au 5 décembre 2026)"
Cohesion: 0.06
Nodes (68): 10 déc. 2026 : synchronisation réactivée, 14 déc. 2026 (soir) : aperçu des chaînes, 22 déc. : démo réelle, audit navigation, ouverture épurée, 22 déc. (suite) : tests par support, irritants, aperçu au doigt, Branches, Dernière construction des applications (3 déc., commit b268116, run 47137266661), Jamais vérifié, Nom et design (3 déc.) (+60 more)

### Community 5 - "api.js"
Cohesion: 0.15
Nodes (20): base(), bgChain, call(), decEpg(), defaultProxy(), DEMO_M3U, demoCatalog(), demoSeries() (+12 more)

### Community 6 - "tmdb.js"
Cohesion: 0.11
Nodes (35): AFTER_DET, cache, cap1(), DEF, detailMem, details(), enrich(), episodeStills() (+27 more)

### Community 8 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 9 - "quality.js"
Cohesion: 0.08
Nodes (39): ALIAS, aliases(), AUDIO_TAGS, BARE_RE, bestTitle(), BKP_RE, catsOf(), compact() (+31 more)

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

### Community 14 - "$"
Cohesion: 0.23
Nodes (19): goHome(), prebuild(), $, bindHeroSwipe(), featureHero(), fullInfo(), heroDots(), heroEl() (+11 more)

### Community 15 - "rows.js"
Cohesion: 0.12
Nodes (30): app, catSel, panes, HEART, isLiked(), keyIn(), keysOf(), likeKey() (+22 more)

### Community 17 - "build_brand.py"
Cohesion: 0.20
Nodes (12): android(), circle_mask(), path(), radial(), rounded_mask(), save_png(), tile(), tile_with_pumpkin() (+4 more)

### Community 18 - "nav.js"
Cohesion: 0.14
Nodes (23): centerX(), closestX(), goBackTrail(), handlers, inRail(), map, move(), onBack() (+15 more)

### Community 19 - "server.mjs"
Cohesion: 0.06
Nodes (50): adb(), bad, connect(), KEYS, waiting, click(), count(), report() (+42 more)

### Community 20 - "steps"
Cohesion: 0.10
Nodes (20): env, runs-on, steps, CF_TOKEN, jobs, deploy, name, on (+12 more)

### Community 21 - "droplets.py"
Cohesion: 0.22
Nodes (9): bbox(), compose(), _camera(), paint(), _patch(), project(), rot(), _smooth() (+1 more)

### Community 23 - "banner"
Cohesion: 0.18
Nodes (11): alpha_bbox(), app_mark(), banner(), canvas(), free_icon(), Hero, over(), shadow_layer() (+3 more)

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
Cohesion: 0.05
Nodes (41): concurrency, FILM, IPTV_PASS, IPTV_URL, IPTV_USER, default, description, runs-on (+33 more)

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
Cohesion: 0.13
Nodes (33): loginView(), logText(), fillNotes(), hideUpdateBanner(), logoMark(), wordmark(), ago(), checkNow() (+25 more)

### Community 36 - "Icon"
Cohesion: 0.16
Nodes (3): Bar, Icon, Slider

### Community 37 - "boot"
Cohesion: 0.15
Nodes (13): VlcPlayerActivity, 23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé, group(), loadCatalog(), loadM3u(), parseM3u(), groupMovies(), groupSeries() (+5 more)

### Community 38 - "jobs"
Cohesion: 0.18
Nodes (11): jobs, macos, version, continue-on-error, needs, runs-on, timeout-minutes, build (+3 more)

### Community 39 - "android"
Cohesion: 0.33
Nodes (6): env, needs, runs-on, APP_BUILD, APP_VERSION, android

### Community 40 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.18
Nodes (12): { app, shell }, buildOf(), download(), fetchUpdate(), find(), fs, getJson(), https (+4 more)

### Community 41 - "gradlew script"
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
Cohesion: 0.22
Nodes (9): dependencies, @capacitor/android@^7.6.11, @capacitor/app@^7.1.2, @capacitor/core@^7.6.11, @capacitor/android, @capacitor/app, @capacitor/core, isNative (+1 more)

### Community 47 - "app.js"
Cohesion: 0.10
Nodes (35): applyMenu(), boot(), catAt(), catSig(), ckey(), firstFrame(), isLink(), markCat() (+27 more)

### Community 48 - "updates"
Cohesion: 0.25
Nodes (7): interval, updates, directory, open-pull-requests-limit, package-ecosystem, schedule, version

### Community 49 - "with"
Cohesion: 0.04
Nodes (46): concurrency, cancel-in-progress, group, arch, profile, support, target, jobs (+38 more)

### Community 50 - "windows"
Cohesion: 0.33
Nodes (6): MPV_SHA256, MPV_URL, windows, env, needs, runs-on

### Community 51 - "log"
Cohesion: 0.20
Nodes (32): buildCatalogPane(), catBar(), pickCat(), setCat(), showTab(), chooseSheet(), takeOver(), esc() (+24 more)

### Community 52 - "playback.js"
Cohesion: 0.11
Nodes (58): serverTz(), streamUrl(), fmt(), hm(), ICONS, TI, canReplay(), liveRange() (+50 more)

### Community 53 - "steps"
Cohesion: 0.09
Nodes (21): env, runs-on, steps, CF_ACCOUNT, CF_TOKEN, jobs, deploy, name (+13 more)

### Community 54 - ".__init__"
Cohesion: 0.33
Nodes (3): alpha_points(), hull(), min_circle()

### Community 55 - "player.js"
Cohesion: 0.32
Nodes (4): proxied, lines, log(), mask()

### Community 56 - "pumpkin/package.json"
Cohesion: 0.40
Nodes (4): description, name, private, type

### Community 57 - "tv_preview.sh"
Cohesion: 0.83
Nodes (3): key(), tv_preview.sh script, shot()

### Community 58 - "gradlew script"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, jobs, windows, name, permissions, contents (+3 more)

### Community 59 - "fetch"
Cohesion: 0.67
Nodes (3): CORS, fetch(), text()

### Community 67 - "Lot « Direct, séries, réglages » (3 déc.)"
Cohesion: 0.12
Nodes (46): Lot « Direct, séries, réglages » (3 déc.), actorView(), byAdded(), byRating(), chooseSeason(), closeDetail(), creditLookup(), fillDetails() (+38 more)

### Community 68 - "groupLive"
Cohesion: 0.26
Nodes (10): parseAccount(), replayUrl(), serverStamp(), baseName(), cleanName(), groupLive(), idCmp(), liveKey() (+2 more)

### Community 69 - "store.js"
Cohesion: 0.33
Nodes (6): defaults, get(), m3u, set(), tmdbKey, watchSet()

### Community 71 - "État du projet (au 9 décembre 2026)"
Cohesion: 0.33
Nodes (5): Backlog (à faire plus tard, proprement), Outils installés pour économiser des jetons, Règles et pièges à retenir, À faire / idées, État du projet (au 23 décembre 2026)

### Community 75 - "livetv.js"
Cohesion: 0.14
Nodes (17): devDependencies, @capacitor/cli@^7.6.11, jsdom@^25.0.1, terser@5.36.0, vite@5.4.11, @vitejs/plugin-legacy@5.4.3, vitest@^2.1.9, name (+9 more)

### Community 76 - "Lecteur (Android / TV / Windows)"
Cohesion: 0.17
Nodes (16): Lecteur (Android / TV / Windows), cnReady(), cnSprites, loading, markUrl, holdHome(), leaver(), mount() (+8 more)

### Community 77 - "api"
Cohesion: 0.20
Nodes (5): hls.js@1.5.17, mpegts.js@1.7.3, hls.js, mpegts.js, api

### Community 79 - "demovod.js"
Cohesion: 0.48
Nodes (6): demoEpisodes(), demoVod(), img(), MOVIES, SHOWS, url()

### Community 80 - "open"
Cohesion: 0.29
Nodes (15): 22 déc. (suite) : la suite après la lecture, maybeQuiet(), seriesInfo(), vodInfo(), backToCard(), episodesOf(), leaveFor(), open() (+7 more)

### Community 82 - "worker-sync/sync.js"
Cohesion: 0.67
Nodes (3): CORS, fetch(), reply()

### Community 83 - "on"
Cohesion: 0.40
Nodes (5): on, push, workflow_dispatch, branches, paths

### Community 84 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, preview, test

### Community 86 - "android"
Cohesion: 0.17
Nodes (12): name, runs-on, strategy, timeout-minutes, arch, profile, support, target (+4 more)

### Community 88 - "steps"
Cohesion: 0.27
Nodes (11): steps, CHANNEL, env, if, name, run, shell, uses (+3 more)

### Community 89 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.29
Nodes (5): mono_layer(), part(), Ce que fabrique `build_brand.py`, Potimarron : rendu 3D, animation et logos, Refaire les images après un changement (couleur, forme, éclairage dans `scene.html`)

### Community 93 - "web"
Cohesion: 0.50
Nodes (4): web, name, runs-on, timeout-minutes

## Knowledge Gaps
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Lot « Direct, séries, réglages » (3 déc.)` connect `Lot « Direct, séries, réglages » (3 déc.)` to `potimarron.lua`, `État du projet (au 5 décembre 2026)`, `PlayerActivity`, `api.js`, `tmdb.js`, `.tvScrubBy`, `quality.js`, `UpdatePlugin.java`, `$`, `rows.js`, `.onStart`, `nav.js`, `server.mjs`, `settingsui.js`, `boot`, `app.js`, `log`, `playback.js`, `groupLive`, `MainActivity.java`, `.buildPanel`, `Lecteur (Android / TV / Windows)`, `open`, `.refresh`?**
  _High betweenness centrality (0.366) - this node is a cross-community bridge._
- **Are the 150 inferred relationships involving `Lot « Direct, séries, réglages » (3 déc.)` (e.g. with `.immersive()` and `NativePlayerPlugin`) actually correct?**
  _`Lot « Direct, séries, réglages » (3 déc.)` has 150 INFERRED edges - model-reasoned connections that need verification._
- **Should `potimarron.lua` be split into smaller, more focused modules?**
  _Cohesion score 0.05874639391555206 - nodes in this community are weakly interconnected._
- **Why does `PlayerActivity` connect `PlayerActivity` to `État du projet (au 5 décembre 2026)`, `PlayerActivity.java`, `.tvScrubBy`, `.onStart`, `.buildPanel`, `Icon`, `boot`, `Lot « Direct, séries, réglages » (3 déc.)`, `VlcPlayer`, `VlcPlayer.java`, `.buildPanel`, `Lecteur (Android / TV / Windows)`, `.refresh`, `Pick`, `android.view.ScaleGestureDetector`, `android.os.Bundle`?**
  _High betweenness centrality (0.228) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `PlayerActivity` (e.g. with `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé` and `Lecteur (Android / TV / Windows)`) actually correct?**
  _`PlayerActivity` has 5 INFERRED edges - model-reasoned connections that need verification._
- **Should `État du projet (au 5 décembre 2026)` be split into smaller, more focused modules?**
  _Cohesion score 0.06018018018018018 - nodes in this community are weakly interconnected._
- **Why does `swBuild()` connect `server.mjs` to `Lot « Direct, séries, réglages » (3 déc.)`?**
  _High betweenness centrality (0.200) - this node is a cross-community bridge._