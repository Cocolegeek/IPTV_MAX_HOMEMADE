# Graph Report - IPTV_MAX_HOMEMADE  (2026-12-28)

## Corpus Check
- 145 files · ~182,729 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .xml 9, .woff2 9, (none) 5)

## Summary
- 2479 nodes · 5997 edges · 113 communities (90 shown, 23 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 360 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a4822eea`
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
- .buildUi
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
- touchui.js
- render.js
- playback.js
- build
- with
- steps
- app.js
- Icon
- build.mjs
- android
- sport.js
- Potimarron : rendu 3D, animation et logos
- État du projet (au 5 décembre 2026)
- netdiag.js
- jobs
- env
- Pick
- banner
- models.py
- updates
- with
- windows
- lecteur
- android.view.ScaleGestureDetector
- steps
- searchui.js
- Lot « Direct, séries, réglages » (3 déc.)
- pumpkin/package.json
- tv_preview.sh
- gradlew script
- fetch
- .claude/CLAUDE.md
- detailui.js
- Potimarron : rendu 3D, animation et logos
- env
- VlcPlayer
- screens.js
- steps
- reprise.mjs
- package.json
- MainActivity.java
- store.js
- e2e/README.md
- notes-neutres.yml
- mac-lecture.cjs
- worker-sync/sync.js
- .buildPanel
- film_test.sh
- android
- ordinateur.mjs
- steps
- server.mjs
- publish
- features.test.js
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
- stills.js
- preview.js
- .buildPanel
- mac
- relance
- .__init__
- release.yml
- mac
- .onStart
- appareils3d/README.md
- env
- subscription.js
- État du projet (au 23 décembre 2026)
- plainGet

## God Nodes (most connected - your core abstractions)
1. `PlayerActivity` - 159 edges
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
- `Ce que fabrique `build_brand.py`` --references--> `logoMark()`  [INFERRED]
  tools/pumpkin/README.md → src/screens.js
- `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé` --references--> `PlayerActivity`  [INFERRED]
  docs/HISTORIQUE.md → android/app/src/main/java/com/cocolegeek/flux/PlayerActivity.java
- `27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows)` --references--> `PlayerActivity`  [INFERRED]
  docs/HISTORIQUE.md → android/app/src/main/java/com/cocolegeek/flux/PlayerActivity.java

## Import Cycles
- 2-file cycle: `src/app.js -> src/rows.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/ui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/detailui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/discover.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/heroui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/livetv.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/playback.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/profilesui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/settingsui.js -> src/app.js`
- 2-file cycle: `src/detailui.js -> src/rows.js -> src/detailui.js`
- 2-file cycle: `src/detailui.js -> src/heroui.js -> src/detailui.js`
- 2-file cycle: `src/endscreen.js -> src/playback.js -> src/endscreen.js`
- 2-file cycle: `src/guide.js -> src/rows.js -> src/guide.js`
- 2-file cycle: `src/heroui.js -> src/rows.js -> src/heroui.js`
- 2-file cycle: `src/playback.js -> src/preview.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/touchui.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/playerpanels.js -> src/playback.js`
- 2-file cycle: `src/playerpanels.js -> src/touchui.js -> src/playerpanels.js`
- 2-file cycle: `src/discover.js -> src/rows.js -> src/discover.js`
- 2-file cycle: `src/homerow.js -> src/livetv.js -> src/homerow.js`

## Communities (113 total, 23 thin omitted)

### Community 0 - "potimarron.lua"
Cohesion: 0.05
Nodes (132): a2(), activity(), add_volume(), av_apply(), av_options(), behind(), behind_s(), best_sub() (+124 more)

### Community 1 - "$"
Cohesion: 0.16
Nodes (47): 27 déc. 2026 : Réglages épurés et aperçu des sous-titres, Lecteur (Android / TV / Windows), buildCatalogPane(), catBar(), goHome(), pickCat(), prebuild(), setCat() (+39 more)

### Community 2 - "livetv.js"
Cohesion: 0.09
Nodes (44): catSel, brandRows(), BRANDS, capLive(), casing(), ccMem, ccOf(), chBase() (+36 more)

### Community 5 - "api.js"
Cohesion: 0.08
Nodes (46): 23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé, base(), bgChain, call(), decEpg(), DEMO_M3U, demoCatalog(), demoSeries() (+38 more)

### Community 6 - "tmdb.js"
Cohesion: 0.11
Nodes (38): AFTER_DET, bestTrailer(), cache, cap1(), collection(), collMem, DEF, detailMem (+30 more)

### Community 8 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 9 - "quality.js"
Cohesion: 0.07
Nodes (45): Performance et cache (3 déc.), parseAccount(), replayUrl(), serverStamp(), ALIAS, aliases(), AUDIO_TAGS, BARE_RE (+37 more)

### Community 10 - "UpdatePlugin.java"
Cohesion: 0.07
Nodes (9): HomeRowPlugin, NativePlayerPlugin, UpdatePlugin, graphify, Potimarron TV : consignes pour Claude, Règles, Structure, Vérifier (+1 more)

### Community 11 - "with"
Cohesion: 0.06
Nodes (34): jobs, preview, name, on, push, workflow_dispatch, permissions, contents (+26 more)

### Community 12 - "pages.yml"
Cohesion: 0.06
Nodes (34): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+26 more)

### Community 13 - "steps"
Cohesion: 0.13
Nodes (14): runs-on, steps, jobs, check, name, on, pull_request, push (+6 more)

### Community 14 - "testbed/android.mjs"
Cohesion: 0.21
Nodes (30): adb(), alive(), attach(), connect(), consoleLines, diag(), endShots(), episodesShots() (+22 more)

### Community 15 - "rows.js"
Cohesion: 0.10
Nodes (37): app, panes, byRating(), nearInCatalog(), similarTo(), top(), discoverRows(), found() (+29 more)

### Community 16 - "gradlew script"
Cohesion: 0.13
Nodes (12): concurrency, cancel-in-progress, group, jobs, name, on, push, workflow_dispatch (+4 more)

### Community 17 - "app.js"
Cohesion: 0.12
Nodes (31): defaultProxy(), setProxy(), boot(), catAt(), catSig(), ckey(), demoAsked, failView() (+23 more)

### Community 18 - "nav.js"
Cohesion: 0.16
Nodes (22): centerX(), closestX(), goBackTrail(), handlers, inRail(), map, move(), onBack() (+14 more)

### Community 19 - "e2e/android.mjs"
Cohesion: 0.18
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
Cohesion: 0.05
Nodes (41): concurrency, FILM, IPTV_PASS, IPTV_URL, IPTV_USER, default, description, runs-on (+33 more)

### Community 28 - "main.js"
Cohesion: 0.12
Nodes (18): { app, BrowserWindow, ipcMain, protocol, net, session, dialog, Menu, shell }, { autoUpdater }, checkNow(), createWindow(), downloadNow(), logFile(), macCheck(), macDownload() (+10 more)

### Community 29 - "touchui.js"
Cohesion: 0.23
Nodes (26): fmt(), hm(), canReplay(), liveRange(), lv, lvLag(), lvWall(), lvWindow() (+18 more)

### Community 30 - "render.js"
Cohesion: 0.11
Nodes (13): { chromium }, fs, http, MIME, path, [prefix, part = 'all', yawsArg = '0', w = '900', h = '900', pitch = '0', n = '6'], srv, runall.sh script (+5 more)

### Community 31 - "playback.js"
Cohesion: 0.12
Nodes (49): first(), keyOf(), loadMarks(), marksOf(), mem, pack(), parse(), sec() (+41 more)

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
Cohesion: 0.10
Nodes (6): Bar, Icon, View.OnLayoutChangeListener, android.view.ViewOutlineProvider, PlayBadge, Slider

### Community 37 - "build.mjs"
Cohesion: 0.25
Nodes (7): best, ch, from, list, ORDER, out, rank()

### Community 38 - "android"
Cohesion: 0.33
Nodes (6): env, needs, runs-on, APP_BUILD, APP_VERSION, android

### Community 39 - "sport.js"
Cohesion: 0.36
Nodes (8): DAY, get(), hhmm(), label(), league(), LEAGUES, nextMatches(), when()

### Community 40 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.18
Nodes (12): { app, shell }, buildOf(), download(), fetchUpdate(), find(), fs, getJson(), https (+4 more)

### Community 41 - "État du projet (au 5 décembre 2026)"
Cohesion: 0.06
Nodes (32): VlcPlayerActivity, 10 déc. 2026 : synchronisation réactivée, 22 déc. : démo réelle, audit navigation, ouverture épurée, 22 déc. (suite) : tests par support, irritants, aperçu au doigt, 24 déc. 2026 : ménage du dépôt (rien de visible), 24 déc. 2026 : pages Télécharger et installation Mac refaites, 27 déc. 2026 : APK Android allégé (bibliothèques natives compressées), 27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows) (+24 more)

### Community 42 - "netdiag.js"
Cohesion: 0.33
Nodes (4): diagnose(), dns, net, tcp()

### Community 43 - "jobs"
Cohesion: 0.33
Nodes (6): jobs, version, build, label, outputs, runs-on

### Community 44 - "env"
Cohesion: 0.17
Nodes (12): GH_TOKEN, KEYSTORE_B64, KEYSTORE_PASSWORD, LABEL, VERSION, VERSION_LABEL, VITE_BUILD, VITE_PROXY_URL (+4 more)

### Community 46 - "banner"
Cohesion: 0.12
Nodes (23): alpha_bbox(), android(), app_mark(), banner(), canvas(), circle_mask(), free_icon(), Hero (+15 more)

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

### Community 53 - "steps"
Cohesion: 0.09
Nodes (21): env, runs-on, steps, CF_ACCOUNT, CF_TOKEN, jobs, deploy, name (+13 more)

### Community 54 - "searchui.js"
Cohesion: 0.19
Nodes (27): byAdded(), creditLookup(), titleOf2(), builder(), createIndex(), distance(), indexBuilder(), norm() (+19 more)

### Community 55 - "Lot « Direct, séries, réglages » (3 déc.)"
Cohesion: 0.23
Nodes (18): Lot « Direct, séries, réglages » (3 déc.), bindHeroSwipe(), featureHero(), fullInfo(), heroDots(), heroEl(), heroEl0(), heroGo() (+10 more)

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
Cohesion: 0.09
Nodes (47): 22 déc. (suite) : la suite après la lecture, actorView(), backToCard(), chooseSeason(), closeDetail(), episodesOf(), field(), fillDetails() (+39 more)

### Community 68 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.29
Nodes (5): mono_layer(), part(), Ce que fabrique `build_brand.py`, Potimarron : rendu 3D, animation et logos, Refaire les images après un changement (couleur, forme, éclairage dans `scene.html`)

### Community 69 - "env"
Cohesion: 0.15
Nodes (17): steps, ESSAI, GH_TOKEN, TAG, VITE_PROXY_URL, VITE_SYNC_URL, VITE_TMDB_KEY, steps (+9 more)

### Community 71 - "screens.js"
Cohesion: 0.19
Nodes (16): cnSprites, loading, markUrl, calm(), closeAudio(), holdHome(), leaver(), mount() (+8 more)

### Community 72 - "steps"
Cohesion: 0.17
Nodes (17): steps, GH_TOKEN, VITE_PROXY_URL, VITE_SYNC_URL, VITE_TMDB_KEY, steps, steps, continue-on-error (+9 more)

### Community 73 - "reprise.mjs"
Cohesion: 0.12
Nodes (12): acct, cases, data, { _electron }, exe, film, FILMS, frame (+4 more)

### Community 75 - "package.json"
Cohesion: 0.06
Nodes (33): dependencies, @capacitor/android@^7.6.11, @capacitor/app@^7.1.2, hls.js@1.5.17, mpegts.js@1.7.3, devDependencies, @capacitor/cli@^7.6.11, jsdom@^25.0.1 (+25 more)

### Community 77 - "store.js"
Cohesion: 0.08
Nodes (31): EYE, ICONS, TI, lines, log(), mask(), save(), account (+23 more)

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
Cohesion: 0.28
Nodes (13): appli, appuiLong(), attendre(), capture(), fermer(), fin(), finEpisode(), image (+5 more)

### Community 88 - "steps"
Cohesion: 0.35
Nodes (11): steps, steps, if, name, run, shell, timeout-minutes, uses (+3 more)

### Community 89 - "server.mjs"
Cohesion: 0.27
Nodes (11): reply(), api(), build(), cat(), ff(), MOVIES, now(), send() (+3 more)

### Community 91 - "publish"
Cohesion: 0.29
Nodes (7): publish, permissions, contents, if, needs, permissions, runs-on

### Community 92 - "features.test.js"
Cohesion: 0.30
Nodes (18): addProfile(), clean(), currentProfile(), dropProfile(), isMain(), nameError(), OWN, profiles() (+10 more)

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
Cohesion: 0.12
Nodes (8): { chromium }, server, SIZES0, bad, { _electron }, exe, KEYS, swBuild()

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
Nodes (6): finish(), load(), { nativeImage, net }, playIcon(), sources, still()

### Community 106 - "preview.js"
Cohesion: 0.28
Nodes (14): 14 déc. 2026 (soir) : aperçu des chaînes, loadArt(), liveNow(), createPlayer(), ago(), applySnap(), armPreview(), keep() (+6 more)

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

### Community 117 - "subscription.js"
Cohesion: 0.33
Nodes (12): 27 déc. 2026 : améliorations issues de l'audit par personas, httpCause(), login(), whyNot(), checkAccount(), busyLine(), day(), infoLine() (+4 more)

### Community 120 - "État du projet (au 23 décembre 2026)"
Cohesion: 0.33
Nodes (5): Backlog (à faire plus tard, proprement), Outils installés pour économiser des jetons, Règles et pièges à retenir, À faire / idées, État du projet (au 23 décembre 2026)

## Knowledge Gaps
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Lot « Direct, séries, réglages » (3 déc.)` connect `Lot « Direct, séries, réglages » (3 déc.)` to `potimarron.lua`, `$`, `livetv.js`, `PlayerActivity`, `api.js`, `tmdb.js`, `.buildUi`, `UpdatePlugin.java`, `rows.js`, `app.js`, `nav.js`, `touchui.js`, `playback.js`, `app.js`, `État du projet (au 5 décembre 2026)`, `searchui.js`, `detailui.js`, `screens.js`, `MainActivity.java`, `windows.mjs`, `preview.js`, `.buildPanel`?**
  _High betweenness centrality (0.182) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `PlayerActivity` (e.g. with `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé` and `27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows)`) actually correct?**
  _`PlayerActivity` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Should `potimarron.lua` be split into smaller, more focused modules?**
  _Cohesion score 0.05307058700865395 - nodes in this community are weakly interconnected._
- **Why does `État du projet (au 5 décembre 2026)` connect `État du projet (au 5 décembre 2026)` to `potimarron.lua`, `$`, `livetv.js`, `PlayerActivity`, `api.js`, `tmdb.js`, `quality.js`, `UpdatePlugin.java`, `rows.js`, `app.js`, `mpv.js`, `main.js`, `playback.js`, `app.js`, `searchui.js`, `Lot « Direct, séries, réglages » (3 déc.)`, `detailui.js`, `screens.js`, `.buildPanel`, `preview.js`, `.buildPanel`, `subscription.js`?**
  _High betweenness centrality (0.165) - this node is a cross-community bridge._
- **Are the 147 inferred relationships involving `Lot « Direct, séries, réglages » (3 déc.)` (e.g. with `.immersive()` and `NativePlayerPlugin`) actually correct?**
  _`Lot « Direct, séries, réglages » (3 déc.)` has 147 INFERRED edges - model-reasoned connections that need verification._
- **Should `livetv.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09061224489795919 - nodes in this community are weakly interconnected._
- **Why does `PlayerActivity` connect `PlayerActivity` to `$`, `PlayerActivity.java`, `api.js`, `.buildUi`, `Icon`, `État du projet (au 5 décembre 2026)`, `Pick`, `android.view.ScaleGestureDetector`, `Lot « Direct, séries, réglages » (3 déc.)`, `VlcPlayer`, `MainActivity.java`, `.buildPanel`, `.buildPanel`, `.onStart`?**
  _High betweenness centrality (0.155) - this node is a cross-community bridge._