# Graph Report - IPTV_MAX_HOMEMADE  (2026-12-28)

## Corpus Check
- 145 files · ~180,731 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .xml 9, .woff2 9, (none) 5)

## Summary
- 2461 nodes · 5940 edges · 119 communities (98 shown, 21 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 355 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `78d45b54`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- potimarron.lua
- $
- livetv.js
- PlayerActivity.java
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
- testbed/android.mjs
- rows.js
- gradlew script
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
- log
- render.js
- touchui.js
- build
- with
- steps
- app.js
- Icon
- build.mjs
- android
- src/sync.js
- Potimarron : rendu 3D, animation et logos
- État du projet (au 5 décembre 2026)
- netdiag.js
- jobs
- env
- searchui.js
- banner
- models.py
- updates
- with
- windows
- lecteur
- playback.js
- steps
- playerpanels.js
- heroui.js
- pumpkin/package.json
- tv_preview.sh
- gradlew script
- fetch
- .claude/CLAUDE.md
- Lot « Direct, séries, réglages » (3 déc.)
- catalog.test.js
- env
- VlcPlayer
- store.js
- steps
- reprise.mjs
- Pick
- package.json
- subscription.js
- profilesui.js
- e2e/README.md
- core.test.js
- notes-neutres.yml
- mac-lecture.cjs
- worker-sync/sync.js
- .buildPanel
- tv-preview.yml
- film_test.sh
- android
- ordinateur.mjs
- steps
- server.mjs
- norm
- publish
- film
- jobs
- steps
- ajout
- on
- windows.mjs
- jobs
- with
- mac.yml
- on
- linux
- with
- stills.js
- env
- android.view.ScaleGestureDetector
- .buildPanel
- mac
- relance
- .__init__
- release.yml
- mac
- .onStart
- appareils3d/README.md
- env
- fillLogos
- steps
- État du projet (au 23 décembre 2026)

## God Nodes (most connected - your core abstractions)
1. `PlayerActivity` - 157 edges
2. `$` - 95 edges
3. `h()` - 69 edges
4. `focus()` - 56 edges
5. `open()` - 51 edges
6. `esc()` - 45 edges
7. `VlcPlayer` - 41 edges
8. `redraw()` - 40 edges
9. `playOnDevice()` - 33 edges
10. `norm()` - 30 edges

## Surprising Connections (you probably didn't know these)
- `28 déc. 2026 (matin) : remplissage continu, « Passer l'intro » retiré` --references--> `intro_due()`  [INFERRED]
  docs/HISTORIQUE.md → desktop/mpv-ui/potimarron.lua
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `swBuild()`  [INFERRED]
  docs/HISTORIQUE.md → vite.config.js
- `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé` --references--> `NativePlayerPlugin`  [INFERRED]
  docs/HISTORIQUE.md → android/app/src/main/java/com/cocolegeek/flux/NativePlayerPlugin.java
- `27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows)` --references--> `NativePlayerPlugin`  [INFERRED]
  docs/HISTORIQUE.md → android/app/src/main/java/com/cocolegeek/flux/NativePlayerPlugin.java
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `NativePlayerPlugin`  [INFERRED]
  docs/HISTORIQUE.md → android/app/src/main/java/com/cocolegeek/flux/NativePlayerPlugin.java

## Import Cycles
- 2-file cycle: `src/homerow.js -> src/livetv.js -> src/homerow.js`
- 2-file cycle: `src/app.js -> src/detailui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/discover.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/heroui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/livetv.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/playback.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/profilesui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/rows.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/settingsui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/ui.js -> src/app.js`
- 2-file cycle: `src/detailui.js -> src/heroui.js -> src/detailui.js`
- 2-file cycle: `src/detailui.js -> src/rows.js -> src/detailui.js`
- 2-file cycle: `src/endscreen.js -> src/playback.js -> src/endscreen.js`
- 2-file cycle: `src/guide.js -> src/rows.js -> src/guide.js`
- 2-file cycle: `src/heroui.js -> src/rows.js -> src/heroui.js`
- 2-file cycle: `src/livetv.js -> src/playback.js -> src/livetv.js`
- 2-file cycle: `src/livetv.js -> src/rows.js -> src/livetv.js`
- 2-file cycle: `src/playback.js -> src/playerpanels.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/preview.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/touchui.js -> src/playback.js`

## Communities (119 total, 21 thin omitted)

### Community 0 - "potimarron.lua"
Cohesion: 0.05
Nodes (130): a2(), activity(), add_volume(), av_options(), behind(), behind_s(), best_sub(), button() (+122 more)

### Community 1 - "$"
Cohesion: 0.17
Nodes (41): 27 déc. 2026 : Réglages épurés et aperçu des sous-titres, Lecteur (Android / TV / Windows), catBar(), failView(), loginView(), pickCat(), chooseSheet(), takeOver() (+33 more)

### Community 2 - "livetv.js"
Cohesion: 0.10
Nodes (42): catSel, brandRows(), BRANDS, capLive(), casing(), ccMem, ccOf(), chBase() (+34 more)

### Community 5 - "api.js"
Cohesion: 0.11
Nodes (32): base(), bgChain, call(), decEpg(), defaultProxy(), DEMO_M3U, demoCatalog(), demoSeries() (+24 more)

### Community 6 - "tmdb.js"
Cohesion: 0.10
Nodes (39): AFTER_DET, bestTrailer(), cache, cap1(), collection(), collMem, DEF, detailMem (+31 more)

### Community 8 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 9 - "quality.js"
Cohesion: 0.10
Nodes (27): ALIAS, AUDIO_TAGS, BARE_RE, bestTitle(), BKP_RE, catsOf(), EDITIONS, frenchness() (+19 more)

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

### Community 14 - "testbed/android.mjs"
Cohesion: 0.20
Nodes (28): adb(), alive(), attach(), connect(), consoleLines, diag(), endShots(), ev() (+20 more)

### Community 15 - "rows.js"
Cohesion: 0.11
Nodes (33): panes, discoverRows(), found(), lastSeen(), ref(), refreshDiscover(), HEART, isLiked() (+25 more)

### Community 16 - "gradlew script"
Cohesion: 0.28
Nodes (4): concurrency, name, permissions, contents

### Community 17 - "app.js"
Cohesion: 0.09
Nodes (41): boot(), buildCatalogPane(), catAt(), catSig(), ckey(), demoAsked, firstFrame(), goHome() (+33 more)

### Community 18 - "nav.js"
Cohesion: 0.15
Nodes (25): Lot « Direct, séries, réglages » (3 déc.), centerX(), closestX(), goBackTrail(), handlers, inRail(), map, move() (+17 more)

### Community 19 - "e2e/android.mjs"
Cohesion: 0.17
Nodes (15): adb(), bad, connect(), KEYS, waiting, click(), count(), report() (+7 more)

### Community 20 - "steps"
Cohesion: 0.10
Nodes (20): env, runs-on, steps, CF_TOKEN, jobs, deploy, name, on (+12 more)

### Community 21 - "droplets.py"
Cohesion: 0.19
Nodes (9): bbox(), compose(), _camera(), paint(), _patch(), project(), rot(), _smooth() (+1 more)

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

### Community 29 - "log"
Cohesion: 0.31
Nodes (6): proxied, lines, log(), mask(), save(), createPlayer()

### Community 30 - "render.js"
Cohesion: 0.11
Nodes (13): { chromium }, fs, http, MIME, path, [prefix, part = 'all', yawsArg = '0', w = '900', h = '900', pitch = '0', n = '6'], srv, runall.sh script (+5 more)

### Community 31 - "touchui.js"
Cohesion: 0.21
Nodes (28): fmt(), hm(), canReplay(), liveRange(), lv, lvLag(), lvWall(), lvWindow() (+20 more)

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
Cohesion: 0.10
Nodes (36): applyMenu(), applyText(), logText(), ago(), applyOpt(), checkNow(), checkUpdate(), copyText() (+28 more)

### Community 36 - "Icon"
Cohesion: 0.12
Nodes (4): Bar, Icon, android.view.ViewOutlineProvider, Slider

### Community 37 - "build.mjs"
Cohesion: 0.25
Nodes (7): best, ch, from, list, ORDER, out, rank()

### Community 38 - "android"
Cohesion: 0.33
Nodes (6): env, needs, runs-on, APP_BUILD, APP_VERSION, android

### Community 39 - "src/sync.js"
Cohesion: 0.20
Nodes (16): base(), digest(), enabled(), KINDS, mergeDead(), mergeMaps(), newest(), onRemote() (+8 more)

### Community 40 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.18
Nodes (12): { app, shell }, buildOf(), download(), fetchUpdate(), find(), fs, getJson(), https (+4 more)

### Community 41 - "État du projet (au 5 décembre 2026)"
Cohesion: 0.06
Nodes (45): VlcPlayerActivity, av_apply(), 10 déc. 2026 : synchronisation réactivée, 22 déc. : démo réelle, audit navigation, ouverture épurée, 22 déc. (suite) : tests par support, irritants, aperçu au doigt, 24 déc. 2026 : ménage du dépôt (rien de visible), 24 déc. 2026 : pages Télécharger et installation Mac refaites, 27 déc. 2026 : APK Android allégé (bibliothèques natives compressées) (+37 more)

### Community 42 - "netdiag.js"
Cohesion: 0.33
Nodes (4): diagnose(), dns, net, tcp()

### Community 43 - "jobs"
Cohesion: 0.33
Nodes (6): jobs, version, build, label, outputs, runs-on

### Community 44 - "env"
Cohesion: 0.17
Nodes (12): GH_TOKEN, KEYSTORE_B64, KEYSTORE_PASSWORD, LABEL, VERSION, VERSION_LABEL, VITE_BUILD, VITE_PROXY_URL (+4 more)

### Community 45 - "searchui.js"
Cohesion: 0.18
Nodes (28): byAdded(), creditLookup(), top(), cardEl(), titleOf2(), builder(), createIndex(), distance() (+20 more)

### Community 46 - "banner"
Cohesion: 0.11
Nodes (25): alpha_bbox(), android(), app_mark(), banner(), canvas(), circle_mask(), free_icon(), Hero (+17 more)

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
Cohesion: 0.17
Nodes (28): 27 déc. 2026 : améliorations issues de l'audit par personas, 27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows), pushRecent(), isNative, isPhone, isTv, onNativeProgress(), playNative() (+20 more)

### Community 53 - "steps"
Cohesion: 0.09
Nodes (21): env, runs-on, steps, CF_ACCOUNT, CF_TOKEN, jobs, deploy, name (+13 more)

### Community 54 - "playerpanels.js"
Cohesion: 0.19
Nodes (23): first(), keyOf(), loadMarks(), marksOf(), mem, pack(), parse(), sec() (+15 more)

### Community 55 - "heroui.js"
Cohesion: 0.14
Nodes (29): 14 déc. 2026 (soir) : aperçu des chaînes, idbGet(), idbSet(), bindHeroSwipe(), featureHero(), fullInfo(), heroDots(), heroEl() (+21 more)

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

### Community 67 - "Lot « Direct, séries, réglages » (3 déc.)"
Cohesion: 0.09
Nodes (49): 22 déc. (suite) : la suite après la lecture, app, actorView(), backToCard(), byRating(), chooseSeason(), closeDetail(), episodesOf() (+41 more)

### Community 68 - "catalog.test.js"
Cohesion: 0.16
Nodes (16): 23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé, Performance et cache (3 déc.), group(), loadCatalog(), loadM3u(), parseM3u(), px(), groupLive() (+8 more)

### Community 69 - "env"
Cohesion: 0.15
Nodes (17): steps, ESSAI, GH_TOKEN, TAG, VITE_PROXY_URL, VITE_SYNC_URL, VITE_TMDB_KEY, steps (+9 more)

### Community 71 - "store.js"
Cohesion: 0.16
Nodes (11): EYE, ICONS, TI, account, defaults, get(), m3u, set() (+3 more)

### Community 72 - "steps"
Cohesion: 0.17
Nodes (17): steps, GH_TOKEN, VITE_PROXY_URL, VITE_SYNC_URL, VITE_TMDB_KEY, steps, steps, continue-on-error (+9 more)

### Community 73 - "reprise.mjs"
Cohesion: 0.14
Nodes (12): acct, cases, data, { _electron }, exe, film, FILMS, frame (+4 more)

### Community 75 - "package.json"
Cohesion: 0.06
Nodes (34): dependencies, @capacitor/android@^7.6.11, @capacitor/app@^7.1.2, @capacitor/core@^7.6.11, hls.js@1.5.17, mpegts.js@1.7.3, devDependencies, @capacitor/cli@^7.6.11 (+26 more)

### Community 76 - "subscription.js"
Cohesion: 0.35
Nodes (10): login(), whyNot(), checkAccount(), busyLine(), day(), infoLine(), keepInfo(), readInfo() (+2 more)

### Community 77 - "profilesui.js"
Cohesion: 0.30
Nodes (18): addProfile(), clean(), currentProfile(), dropProfile(), isMain(), nameError(), OWN, profiles() (+10 more)

### Community 79 - "core.test.js"
Cohesion: 0.36
Nodes (6): parseAccount(), replayUrl(), serverStamp(), baseName(), cleanName(), strip()

### Community 80 - "notes-neutres.yml"
Cohesion: 0.13
Nodes (14): runs-on, steps, GH_TOKEN, jobs, clean, name, on, push (+6 more)

### Community 81 - "mac-lecture.cjs"
Cohesion: 0.11
Nodes (14): plainGet(), data, details(), { execFileSync }, file, fin(), fs, http (+6 more)

### Community 82 - "worker-sync/sync.js"
Cohesion: 0.67
Nodes (3): CORS, fetch(), reply()

### Community 84 - "tv-preview.yml"
Cohesion: 0.15
Nodes (12): jobs, preview, name, on, push, workflow_dispatch, permissions, contents (+4 more)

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

### Community 90 - "norm"
Cohesion: 0.22
Nodes (11): aliases(), compact(), liveParse(), noNumber(), norm(), parseName(), partOf(), qualityOf() (+3 more)

### Community 91 - "publish"
Cohesion: 0.29
Nodes (7): publish, permissions, contents, if, needs, permissions, runs-on

### Community 92 - "film"
Cohesion: 0.22
Nodes (9): default, description, film, on, push, workflow_dispatch, branches, paths (+1 more)

### Community 93 - "jobs"
Cohesion: 0.22
Nodes (9): jobs, web, windows, name, runs-on, timeout-minutes, name, runs-on (+1 more)

### Community 94 - "steps"
Cohesion: 0.22
Nodes (9): runs-on, steps, timeout-minutes, jobs, film, name, run, uses (+1 more)

### Community 95 - "ajout"
Cohesion: 0.18
Nodes (10): if, needs, permissions, runs-on, concurrency, group, ajout, name (+2 more)

### Community 96 - "on"
Cohesion: 0.18
Nodes (11): on, push, schedule, workflow_dispatch, workflow_run, branches, paths, cron (+3 more)

### Community 97 - "windows.mjs"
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
Cohesion: 0.47
Nodes (5): finish(), load(), { nativeImage, net }, sources, still()

### Community 105 - "env"
Cohesion: 0.40
Nodes (5): FILM, IPTV_PASS, IPTV_URL, IPTV_USER, env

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

### Community 118 - "fillLogos"
Cohesion: 0.83
Nodes (3): fillLogos(), index(), liveKey()

### Community 119 - "steps"
Cohesion: 0.33
Nodes (6): steps, if, name, run, uses, working-directory

### Community 120 - "État du projet (au 23 décembre 2026)"
Cohesion: 0.33
Nodes (5): Backlog (à faire plus tard, proprement), Outils installés pour économiser des jetons, Règles et pièges à retenir, À faire / idées, État du projet (au 23 décembre 2026)

## Knowledge Gaps
- **21 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Lot « Direct, séries, réglages » (3 déc.)` connect `nav.js` to `potimarron.lua`, `$`, `livetv.js`, `PlayerActivity.java`, `PlayerActivity`, `api.js`, `tmdb.js`, `.tvScrubBy`, `UpdatePlugin.java`, `rows.js`, `app.js`, `touchui.js`, `app.js`, `État du projet (au 5 décembre 2026)`, `searchui.js`, `playback.js`, `playerpanels.js`, `heroui.js`, `Lot « Direct, séries, réglages » (3 déc.)`, `catalog.test.js`, `windows.mjs`, `.buildPanel`, `.onStart`?**
  _High betweenness centrality (0.187) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `PlayerActivity` (e.g. with `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé` and `27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows)`) actually correct?**
  _`PlayerActivity` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Should `potimarron.lua` be split into smaller, more focused modules?**
  _Cohesion score 0.053456419063975955 - nodes in this community are weakly interconnected._
- **Why does `État du projet (au 5 décembre 2026)` connect `État du projet (au 5 décembre 2026)` to `potimarron.lua`, `$`, `livetv.js`, `PlayerActivity`, `api.js`, `tmdb.js`, `UpdatePlugin.java`, `app.js`, `nav.js`, `mpv.js`, `main.js`, `app.js`, `Icon`, `searchui.js`, `playback.js`, `heroui.js`, `Lot « Direct, séries, réglages » (3 déc.)`, `catalog.test.js`, `.buildPanel`, `.buildPanel`, `.onStart`?**
  _High betweenness centrality (0.160) - this node is a cross-community bridge._
- **Are the 147 inferred relationships involving `Lot « Direct, séries, réglages » (3 déc.)` (e.g. with `.immersive()` and `NativePlayerPlugin`) actually correct?**
  _`Lot « Direct, séries, réglages » (3 déc.)` has 147 INFERRED edges - model-reasoned connections that need verification._
- **Should `livetv.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10372340425531915 - nodes in this community are weakly interconnected._
- **Why does `PlayerActivity` connect `PlayerActivity` to `$`, `PlayerActivity.java`, `.tvScrubBy`, `nav.js`, `Icon`, `État du projet (au 5 décembre 2026)`, `playback.js`, `catalog.test.js`, `VlcPlayer`, `Pick`, `.buildPanel`, `android.view.ScaleGestureDetector`, `.buildPanel`, `.onStart`?**
  _High betweenness centrality (0.137) - this node is a cross-community bridge._