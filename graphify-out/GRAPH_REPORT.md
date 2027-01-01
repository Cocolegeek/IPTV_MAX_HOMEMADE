# Graph Report - IPTV_MAX_HOMEMADE  (2027-01-01)

## Corpus Check
- 234 files · ~383,390 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 34 file(s) not represented in the graph (top: .woff2 10, .xml 9, (none) 5)

## Summary
- 4720 nodes · 11598 edges · 202 communities (175 shown, 27 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 696 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `840c6730`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- potimarron.lua
- teams.js
- PlayerActivity.java
- api.js
- tmdb.js
- download.mjs
- with
- quality.js
- Lot « Direct, séries, réglages » (3 déc.)
- telecharger/scene.js
- pages.yml
- steps
- testbed/android.mjs
- constructor
- tvpage.js
- tvtab.js
- nav.js
- e2e/android.mjs
- steps
- droplets.py
- Notes des versions avant neutralisation (27/12/2026)
- maj-windows.yml
- mpv.js
- desktop/package.json
- Potimarron TV : lecteur IPTV (Xtream) perso
- $
- main.js
- mg
- render.js
- profilesui.js
- build
- steps
- fiches.js
- $
- TvMode.java
- steps
- android
- DownloadService
- Potimarron : rendu 3D, animation et logos
- mini.js
- netdiag.js
- .keepFrame
- env
- src/sync.js
- page3d/scene.js
- models.py
- updates
- with
- integre.mjs
- lecteur
- rows.js
- steps
- Ts
- UpdatePlugin.java
- pumpkin/package.json
- tv_preview.sh
- Frames
- fetch
- .claude/CLAUDE.md
- telechargement-test.yml
- comp.py
- env
- VlcPlayer
- desktop/downloads.js
- steps
- reprise.mjs
- screens.js
- app.js
- downloads.test.js
- src/downloads.js
- e2e/README.md
- capture.cjs
- notes-neutres.yml
- mac-lecture.cjs
- worker-sync/sync.js
- logos/build.mjs
- gg
- film_test.sh
- android
- ordinateur.mjs
- steps
- server.mjs
- sportdata.js
- PairPlugin
- native.js
- jobs
- downloadsui.js
- ajout
- on
- tests-supports.yml
- jobs
- with
- mac.yml
- on
- linux
- with
- downloads.test.js
- isEmpty
- with
- applyMatrix4
- mac
- relance
- .__init__
- release.yml
- mac
- PlayerActivity
- with
- appareils3d/README.md
- env
- com.getcapacitor.PluginCall
- with
- android-connexion.mjs
- _fromTexture
- profsync.js
- enrich
- MiniPlayer.java
- bande-annonce.yml
- sport.test.js
- package.json
- with
- build_brand.py
- studios/build.mjs
- features.test.js
- État du projet (au 5 décembre 2026)
- with
- buildRows
- bg4k/README.md
- avhead.js
- Device
- telechargement-banc.yml
- sportRows
- playback.js
- pages.yml
- with
- updateWorldMatrix
- vitest
- Pt
- windows
- jobs
- steps
- de
- bande-annonce.mjs
- brands.js
- État du projet (au 23 décembre 2026)
- .dp
- avatars.js
- avatars/README.md
- steps
- epg.js
- we
- getPoint
- Jm
- json
- publish
- _onChangeCallback
- Pp
- athletes.js
- Fh
- Ai
- Wt
- dlsize.js
- with
- sha256.js
- sg
- tags.js
- log
- a
- stills.js
- Pick
- include
- distanceToPoint
- getValueSize
- eg
- captures_lecteur.sh
- include
- at
- loginView
- accueil.js
- updateProjectionMatrix
- Dh
- Hp
- Xp
- bind
- Lp
- ng
- Vp
- Zu
- evaluate
- fg
- Np
- toNonIndexed
- Zo
- page3d/README.md

## God Nodes (most connected - your core abstractions)
1. `PlayerActivity` - 179 edges
2. `$` - 127 edges
3. `h()` - 99 edges
4. `focus()` - 80 edges
5. `open()` - 78 edges
6. `esc()` - 68 edges
7. `constructor()` - 60 edges
8. `norm()` - 52 edges
9. `current()` - 50 edges
10. `sportRows()` - 48 edges

## Surprising Connections (you probably didn't know these)
- `30 déc. (15 h 50) : notes de version dans l'app` --references--> `top()`  [INFERRED]
  docs/HISTORIQUE.md → src/detailui.js
- `30 déc. (16 h) : choix de la qualité au téléchargement` --references--> `askVersion()`  [INFERRED]
  docs/HISTORIQUE.md → src/detailui.js
- `29 décembre : préchargement (programmes, matchs, vignettes)` --references--> `getImage()`  [INFERRED]
  docs/HISTORIQUE.md → src/rows.js
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `swBuild()`  [INFERRED]
  docs/HISTORIQUE.md → vite.config.js
- `14 déc. 2026 (soir) : aperçu des chaînes` --references--> `liveNow()`  [INFERRED]
  docs/HISTORIQUE.md → src/livetv.js

## Import Cycles
- 2-file cycle: `src/app.js -> src/detailui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/discover.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/downloadsui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/heroui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/livetv.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/playback.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/profilesui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/rows.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/settingsui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/studios.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/tvtab.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/ui.js -> src/app.js`
- 2-file cycle: `src/detailui.js -> src/heroui.js -> src/detailui.js`
- 2-file cycle: `src/detailui.js -> src/rows.js -> src/detailui.js`
- 2-file cycle: `src/discover.js -> src/rows.js -> src/discover.js`
- 2-file cycle: `src/guide.js -> src/rows.js -> src/guide.js`
- 2-file cycle: `src/heroui.js -> src/rows.js -> src/heroui.js`
- 2-file cycle: `src/homerow.js -> src/livetv.js -> src/homerow.js`
- 2-file cycle: `src/livetv.js -> src/rows.js -> src/livetv.js`
- 2-file cycle: `src/livetv.js -> src/playback.js -> src/livetv.js`

## Communities (202 total, 27 thin omitted)

### Community 0 - "potimarron.lua"
Cohesion: 0.05
Nodes (135): a2(), activity(), add_volume(), av_apply(), av_options(), behind(), behind_s(), best_sub() (+127 more)

### Community 1 - "teams.js"
Cohesion: 0.13
Nodes (26): matchInfo(), mem, num(), parseInfo(), RES, STATS, ESPN, frName() (+18 more)

### Community 3 - "PlayerActivity.java"
Cohesion: 0.04
Nodes (5): MainActivity, BridgeWebChromeClient, ScaleGestureDetector.SimpleOnScaleGestureListener, DefaultRenderersFactory, Lecteur (Android / TV / Windows)

### Community 5 - "api.js"
Cohesion: 0.08
Nodes (43): 29 décembre (suite) : gros matchs, épisodes, démarrage, base(), bgQ, bgRun(), call(), decEpg(), DEMO_M3U, demoCatalog() (+35 more)

### Community 6 - "tmdb.js"
Cohesion: 0.08
Nodes (30): AFTER_DET, bestTrailer(), cache, cap1(), collMem, DEF, detailMem, flush() (+22 more)

### Community 7 - "download.mjs"
Cohesion: 0.17
Nodes (18): adb(), connect(), consoleLines, diag(), ev(), front(), home(), inPlayer() (+10 more)

### Community 8 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 9 - "quality.js"
Cohesion: 0.06
Nodes (51): 23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé, ALIAS, aliases(), AUDIO_TAGS, BARE_RE, bestTitle(), BKP_RE, catsOf() (+43 more)

### Community 10 - "Lot « Direct, séries, réglages » (3 déc.)"
Cohesion: 0.06
Nodes (95): Lot « Direct, séries, réglages » (3 déc.), Où on en est, uniqRows(), actorView(), askVersion(), byAdded(), chooseSeason(), creditLookup() (+87 more)

### Community 11 - "telecharger/scene.js"
Cohesion: 0.01
Nodes (34): bi(), compose(), cross(), crossVectors(), decompose(), determinant(), distanceTo(), distanceToSquared() (+26 more)

### Community 12 - "pages.yml"
Cohesion: 0.10
Nodes (22): runs-on, steps, environment, needs, runs-on, steps, VITE_PROXY_URL, VITE_SYNC_URL (+14 more)

### Community 13 - "steps"
Cohesion: 0.13
Nodes (14): runs-on, steps, jobs, check, name, on, pull_request, push (+6 more)

### Community 14 - "testbed/android.mjs"
Cohesion: 0.25
Nodes (36): adb(), aheadRoom(), aheadShots(), alive(), attach(), connect(), consoleLines, diag() (+28 more)

### Community 15 - "constructor"
Cohesion: 0.06
Nodes (29): clone(), constructor(), bh(), _c(), Eh(), g(), Hs(), kt() (+21 more)

### Community 16 - "tvpage.js"
Cohesion: 0.12
Nodes (38): isLive(), isSoon(), langOf(), nick(), nickName(), chanName(), clock(), crest() (+30 more)

### Community 17 - "tvtab.js"
Cohesion: 0.06
Nodes (91): 29-30 décembre (nuit) : onglet TV refait, quatre vues, 30 déc. 2026 : moins d'appels au serveur du fournisseur, 30 déc. 2026 : onglet TV adapté à chaque support, preloadWarm(), brandRows(), BRANDS, capLive(), casing() (+83 more)

### Community 18 - "nav.js"
Cohesion: 0.12
Nodes (34): ahead(), centerX(), closestX(), endGlide(), gapTo(), gcRef(), glide(), glideOf() (+26 more)

### Community 19 - "e2e/android.mjs"
Cohesion: 0.13
Nodes (19): adb(), bad, connect(), KEYS, waiting, click(), count(), report() (+11 more)

### Community 20 - "steps"
Cohesion: 0.10
Nodes (20): env, runs-on, steps, CF_TOKEN, jobs, deploy, name, on (+12 more)

### Community 21 - "droplets.py"
Cohesion: 0.20
Nodes (10): glow(), bbox(), compose(), _camera(), paint(), _patch(), project(), rot() (+2 more)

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

### Community 27 - "$"
Cohesion: 0.13
Nodes (50): 22 déc. (suite) : la suite après la lecture, app, buildCatalogPane(), catBar(), pickCat(), pickSort(), pinQuiet(), tvLogin() (+42 more)

### Community 28 - "main.js"
Cohesion: 0.09
Nodes (28): mpvKey(), NAMES, { app, BrowserWindow, ipcMain, protocol, net, session, dialog, Menu, shell, Notification }, { autoUpdater }, checkNow(), createWindow(), downloadNow(), downloads() (+20 more)

### Community 29 - "mg"
Cohesion: 0.08
Nodes (30): j(), Ip(), d(), g(), m(), y(), mg(), a() (+22 more)

### Community 30 - "render.js"
Cohesion: 0.09
Nodes (16): { chromium }, { execFileSync }, fs, { chromium }, fs, http, MIME, path (+8 more)

### Community 31 - "profilesui.js"
Cohesion: 0.16
Nodes (40): 1er janv. 2027 (22 h) : images de profil, 1er janv. 2027 (soir) : « Qui regarde ? » façon Netflix, avatarKeep(), avatarLoad(), avatarUrl(), addProfile(), canDrop(), clean() (+32 more)

### Community 32 - "build"
Cohesion: 0.07
Nodes (30): artifactName, build, appId, appImage, dmg, extraResources, files, linux (+22 more)

### Community 33 - "steps"
Cohesion: 0.23
Nodes (13): steps, steps, continue-on-error, id, if, name, run, shell (+5 more)

### Community 34 - "fiches.js"
Cohesion: 0.19
Nodes (21): fStore(), keepClear(), keepGet(), keepPrune(), keepSet(), kept(), openF(), ask() (+13 more)

### Community 35 - "$"
Cohesion: 0.07
Nodes (53): 30 déc. : barre latérale sur téléphone en paysage, applyMenu(), applyText(), landscapeWide(), idbSet(), clear(), clear(), logText() (+45 more)

### Community 36 - "TvMode.java"
Cohesion: 0.07
Nodes (5): Bar, Icon, Slider, TvMode, Remote

### Community 37 - "steps"
Cohesion: 0.08
Nodes (23): concurrency, cancel-in-progress, group, jobs, windows, name, on, push (+15 more)

### Community 38 - "android"
Cohesion: 0.33
Nodes (6): env, needs, runs-on, APP_BUILD, APP_VERSION, android

### Community 39 - "DownloadService"
Cohesion: 0.15
Nodes (3): DownloadService, Job, Listener

### Community 40 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.19
Nodes (12): { app, shell }, buildOf(), download(), fetchUpdate(), find(), fs, getJson(), https (+4 more)

### Community 41 - "mini.js"
Cohesion: 0.33
Nodes (13): armMini(), enabled(), free(), mark(), miniWanted(), rect(), releaseMini(), same() (+5 more)

### Community 42 - "netdiag.js"
Cohesion: 0.33
Nodes (4): diagnose(), dns, net, tcp()

### Community 44 - "env"
Cohesion: 0.17
Nodes (12): GH_TOKEN, KEYSTORE_B64, KEYSTORE_PASSWORD, LABEL, VERSION, VERSION_LABEL, VITE_BUILD, VITE_PROXY_URL (+4 more)

### Community 45 - "src/sync.js"
Cohesion: 0.09
Nodes (41): 2 janv. 2027 : un appareil déjà ouvert se met à jour tout seul, watchProfiles(), whoView(), account, defaults, get(), m3u, set() (+33 more)

### Community 46 - "page3d/scene.js"
Cohesion: 0.11
Nodes (29): esbuild, three, devDependencies, esbuild@0.25.5, three@0.176.0, name, private, scripts (+21 more)

### Community 48 - "updates"
Cohesion: 0.25
Nodes (7): interval, updates, directory, open-pull-requests-limit, package-ecosystem, schedule, version

### Community 49 - "with"
Cohesion: 0.04
Nodes (48): concurrency, cancel-in-progress, group, SEUL, arch, profile, support, target (+40 more)

### Community 50 - "integre.mjs"
Cohesion: 0.14
Nodes (13): click(), data, { _electron }, exe, film, frame, key(), KEYS (+5 more)

### Community 51 - "lecteur"
Cohesion: 0.11
Nodes (18): GH_TOKEN, jobs, lecteur, runs-on, steps, strategy, timeout-minutes, os (+10 more)

### Community 52 - "rows.js"
Cohesion: 0.13
Nodes (33): 28 déc. 2026 : avancement des épisodes, epPct(), epRec(), epResume(), HEART, isLiked(), keyIn(), keysOf() (+25 more)

### Community 53 - "steps"
Cohesion: 0.09
Nodes (21): env, runs-on, steps, CF_ACCOUNT, CF_TOKEN, jobs, deploy, name (+13 more)

### Community 54 - "Ts"
Cohesion: 0.10
Nodes (33): As(), Au(), bu(), cr(), Cu(), Di(), es(), Eu() (+25 more)

### Community 55 - "UpdatePlugin.java"
Cohesion: 0.14
Nodes (7): UpdatePlugin, graphify, Potimarron TV : consignes pour Claude, Règles, Structure, Vérifier, Économiser les jetons

### Community 56 - "pumpkin/package.json"
Cohesion: 0.40
Nodes (4): description, name, private, type

### Community 57 - "tv_preview.sh"
Cohesion: 0.90
Nodes (4): key(), pistes(), tv_preview.sh script, shot()

### Community 58 - "Frames"
Cohesion: 0.06
Nodes (4): FrameGrabber, Frames, Listener, FrameSource

### Community 59 - "fetch"
Cohesion: 0.67
Nodes (3): CORS, fetch(), text()

### Community 67 - "telechargement-test.yml"
Cohesion: 0.10
Nodes (19): concurrency, env, runs-on, steps, timeout-minutes, IPTV_PASS, IPTV_URL, IPTV_USER (+11 more)

### Community 68 - "comp.py"
Cohesion: 0.11
Nodes (8): face(), frame(), load(), lum(), tile(), src(), img(), raw()

### Community 69 - "env"
Cohesion: 0.15
Nodes (17): steps, ESSAI, GH_TOKEN, TAG, VITE_PROXY_URL, VITE_SYNC_URL, VITE_TMDB_KEY, steps (+9 more)

### Community 71 - "desktop/downloads.js"
Cohesion: 0.13
Nodes (15): fetchPart(), FINAL, fs, http, https, path, pump(), remove() (+7 more)

### Community 72 - "steps"
Cohesion: 0.18
Nodes (17): steps, GH_TOKEN, VITE_PROXY_URL, VITE_SYNC_URL, VITE_TMDB_KEY, steps, steps, continue-on-error (+9 more)

### Community 73 - "reprise.mjs"
Cohesion: 0.14
Nodes (12): acct, cases, data, { _electron }, exe, film, FILMS, frame (+4 more)

### Community 74 - "screens.js"
Cohesion: 0.14
Nodes (20): canPair, logo(), pairStart(), cnReady(), cnSprites, loading, markUrl, calm() (+12 more)

### Community 75 - "app.js"
Cohesion: 0.06
Nodes (75): catSel, ckey(), clearCat(), demoAsked, dlWire(), dropPane(), goHome(), isLink() (+67 more)

### Community 76 - "downloads.test.js"
Cohesion: 0.22
Nodes (10): api(), calls, cats(), epg(), live, now(), server, sport (+2 more)

### Community 77 - "src/downloads.js"
Cohesion: 0.16
Nodes (25): again(), amend(), busy(), canDownload, fresh(), get(), hasWifiChoice, itemOf() (+17 more)

### Community 79 - "capture.cjs"
Cohesion: 0.09
Nodes (25): api(), b64(), { chromium }, cp, crypto, DEVICES, epg(), EV (+17 more)

### Community 80 - "notes-neutres.yml"
Cohesion: 0.13
Nodes (14): runs-on, steps, GH_TOKEN, jobs, clean, name, on, push (+6 more)

### Community 81 - "mac-lecture.cjs"
Cohesion: 0.12
Nodes (15): mpvBin(), stop(), data, details(), { execFileSync }, file, fin(), fs (+7 more)

### Community 82 - "worker-sync/sync.js"
Cohesion: 0.67
Nodes (3): CORS, fetch(), reply()

### Community 83 - "logos/build.mjs"
Cohesion: 0.25
Nodes (7): best, ch, from, list, ORDER, out, rank()

### Community 84 - "gg"
Cohesion: 0.17
Nodes (28): gg(), A(), C(), ct(), d(), E(), Ft(), H() (+20 more)

### Community 86 - "android"
Cohesion: 0.17
Nodes (12): name, runs-on, strategy, timeout-minutes, arch, profile, support, target (+4 more)

### Community 87 - "ordinateur.mjs"
Cohesion: 0.30
Nodes (15): appli, appuiLong(), attendre(), capture(), fermer(), fin(), finEpisode(), image (+7 more)

### Community 88 - "steps"
Cohesion: 0.35
Nodes (11): steps, steps, if, name, run, shell, timeout-minutes, uses (+3 more)

### Community 89 - "server.mjs"
Cohesion: 0.26
Nodes (12): api(), build(), cat(), CHANNELS, ff(), MOVIES, now(), send() (+4 more)

### Community 90 - "sportdata.js"
Cohesion: 0.06
Nodes (55): 29 décembre (19 h) : aiguillage match → chaîne, 29 décembre (20 h 40) : grands rendez-vous français, aged(), ALIAS, CC_RANK, channelIndex(), COMPS, CP (+47 more)

### Community 92 - "native.js"
Cohesion: 0.18
Nodes (15): ahead(), room(), spare(), stop(), aheadLoad(), aheadStop(), canForceTv, hasAhead (+7 more)

### Community 93 - "jobs"
Cohesion: 0.22
Nodes (9): jobs, web, windows, name, runs-on, timeout-minutes, name, runs-on (+1 more)

### Community 94 - "downloadsui.js"
Cohesion: 0.10
Nodes (54): 30 déc. 2026 : téléchargements hors connexion (Android téléphone et tablette), dlBadge(), dlDone(), downloadsOnly(), all(), amount(), freeSpace(), onDownloads() (+46 more)

### Community 95 - "ajout"
Cohesion: 0.18
Nodes (10): if, needs, permissions, runs-on, concurrency, group, ajout, name (+2 more)

### Community 96 - "on"
Cohesion: 0.18
Nodes (11): on, push, schedule, workflow_dispatch, workflow_run, branches, paths, cron (+3 more)

### Community 97 - "tests-supports.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, workflow_dispatch, permissions (+3 more)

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

### Community 104 - "downloads.test.js"
Cohesion: 0.18
Nodes (3): create, FILM, swBuild()

### Community 105 - "isEmpty"
Cohesion: 0.09
Nodes (28): absarc(), absellipse(), arc(), computeTangents(), computeVertexNormals(), ellipse(), expandByObject(), expandByPoint() (+20 more)

### Community 106 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 107 - "applyMatrix4"
Cohesion: 0.10
Nodes (26): applyAxisAngle(), applyEuler(), applyMatrix4(), applyQuaternion(), center(), computeBoundingBox(), computeBoundingSphere(), _computeIntersections() (+18 more)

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
Cohesion: 0.22
Nodes (8): concurrency, group, name, on, push, workflow_dispatch, branches, paths

### Community 112 - "mac"
Cohesion: 0.40
Nodes (5): mac, continue-on-error, name, runs-on, timeout-minutes

### Community 114 - "with"
Cohesion: 0.11
Nodes (18): jobs, preview, name, on, push, workflow_dispatch, permissions, contents (+10 more)

### Community 117 - "com.getcapacitor.PluginCall"
Cohesion: 0.10
Nodes (5): DownloadPlugin, HomeRowPlugin, NativePlayerPlugin, 27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows), Écrans de démarrage, installation, mise à jour (3 déc.)

### Community 119 - "with"
Cohesion: 0.10
Nodes (26): steps, CHANNEL, steps, env, if, name, run, uses (+18 more)

### Community 120 - "android-connexion.mjs"
Cohesion: 0.21
Nodes (12): adb(), body, connect(), ev(), fails, key(), sh(), shot() (+4 more)

### Community 121 - "_fromTexture"
Cohesion: 0.13
Nodes (22): _allocateTargets(), _applyPMREM(), _blur(), Bp(), _cleanup(), compileCubemapShader(), compileEquirectangularShader(), _compileMaterial() (+14 more)

### Community 122 - "profsync.js"
Cohesion: 0.20
Nodes (18): 1er janv. 2027 (23 h) : liste des profils synchronisée, MAIN, newId(), OWN, slotName(), blank(), byOrder(), call() (+10 more)

### Community 123 - "enrich"
Cohesion: 0.30
Nodes (17): bound(), collection(), details(), enrich(), free(), img(), keepLast(), lastSeasonYear() (+9 more)

### Community 124 - "MiniPlayer.java"
Cohesion: 0.06
Nodes (4): Ahead, Player.Listener, MiniPlayer, ViewOutlineProvider

### Community 125 - "bande-annonce.yml"
Cohesion: 0.11
Nodes (18): concurrency, cancel-in-progress, group, jobs, linux, web, runs-on, timeout-minutes (+10 more)

### Community 126 - "sport.test.js"
Cohesion: 0.11
Nodes (19): bigEvent(), EVENTS, plain(), clockOf(), compOf(), parseEvents(), at(), ev() (+11 more)

### Community 127 - "package.json"
Cohesion: 0.08
Nodes (34): dependencies, @capacitor/android@^7.6.11, @capacitor/app@^7.1.2, @capacitor/core@^7.6.11, hls.js@1.5.17, mpegts.js@1.7.3, qrcode-generator@^2.0.4, devDependencies (+26 more)

### Community 128 - "with"
Cohesion: 0.15
Nodes (13): with, cache, cache-dependency-path, distribution, fetch-depth, fetch-tags, if-no-files-found, java-version (+5 more)

### Community 129 - "build_brand.py"
Cohesion: 0.12
Nodes (24): alpha_bbox(), android(), app_mark(), banner(), canvas(), circle_mask(), free_icon(), Hero (+16 more)

### Community 130 - "studios/build.mjs"
Cohesion: 0.27
Nodes (13): ask(), onProv(), studioTitles(), all(), brand(), get(), jobs, logo() (+5 more)

### Community 131 - "features.test.js"
Cohesion: 0.28
Nodes (12): 27 déc. 2026 : améliorations issues de l'audit par personas, httpCause(), login(), whyNot(), checkAccount(), busyLine(), day(), infoLine() (+4 more)

### Community 132 - "État du projet (au 5 décembre 2026)"
Cohesion: 0.05
Nodes (42): VlcPlayerActivity, 10 déc. 2026 : synchronisation réactivée, 14 déc. 2026 (soir) : aperçu des chaînes, 1er janv. 2027 (nuit) : page Télécharger, appareils 3D animés, 22 déc. : démo réelle, audit navigation, ouverture épurée, 22 déc. (suite) : tests par support, irritants, aperçu au doigt, 24 déc. 2026 : ménage du dépôt (rien de visible), 24 déc. 2026 : pages Télécharger et installation Mac refaites (+34 more)

### Community 133 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 134 - "buildRows"
Cohesion: 0.33
Nodes (6): added(), sortItems(), SORTS, yearNum(), ids(), L

### Community 136 - "avhead.js"
Cohesion: 0.21
Nodes (13): avatarKeep(), avatarLoad(), AVATARS, avatarTint(), avatarUrl(), find(), image(), kept() (+5 more)

### Community 138 - "telechargement-banc.yml"
Cohesion: 0.15
Nodes (12): jobs, telechargement, name, on, push, workflow_dispatch, permissions, contents (+4 more)

### Community 139 - "sportRows"
Cohesion: 0.16
Nodes (26): 29 déc. 2026 (nuit) : audit de toute l'app en mode TV, Tennis, athleteShows(), bare(), covers(), full(), has(), isBig(), kinds() (+18 more)

### Community 140 - "playback.js"
Cohesion: 0.07
Nodes (88): streamUrl(), zap(), current(), fmt(), ask(), first(), keyOf(), loadMarks() (+80 more)

### Community 141 - "pages.yml"
Cohesion: 0.13
Nodes (14): concurrency, cancel-in-progress, group, name, on, push, schedule, workflow_dispatch (+6 more)

### Community 142 - "with"
Cohesion: 0.05
Nodes (41): concurrency, FILM, IPTV_PASS, IPTV_URL, IPTV_USER, default, description, runs-on (+33 more)

### Community 143 - "updateWorldMatrix"
Cohesion: 0.09
Nodes (27): add(), attach(), clear(), connect(), disconnect(), dispatchEvent(), dispose(), _dispose() (+19 more)

### Community 144 - "vitest"
Cohesion: 0.15
Nodes (5): vitest, fromOld(), ready, film, found

### Community 145 - "Pt"
Cohesion: 0.10
Nodes (8): Pt(), T(), Dp(), _g(), Gp(), hg(), Up(), Wp()

### Community 146 - "windows"
Cohesion: 0.33
Nodes (6): MPV_SHA256, MPV_URL, windows, env, needs, runs-on

### Community 147 - "jobs"
Cohesion: 0.33
Nodes (6): jobs, version, build, label, outputs, runs-on

### Community 148 - "steps"
Cohesion: 0.25
Nodes (8): X, env, if, name, run, uses, working-directory, steps

### Community 149 - "de"
Cohesion: 0.17
Nodes (20): am(), Ba(), cm(), de(), em(), fe(), im(), Jp() (+12 more)

### Community 150 - "bande-annonce.mjs"
Cohesion: 0.11
Nodes (10): a, droid, etat(), sleep(), voir(), wait(), { chromium }, server (+2 more)

### Community 151 - "brands.js"
Cohesion: 0.23
Nodes (9): 1er janv. 2027 (soir) : une seule rangée « Studios », seulement les producteurs, ALL, BRANDS, madeBy(), madeQuery(), STAMP, isMadeBy(), studioAsk() (+1 more)

### Community 152 - "État du projet (au 23 décembre 2026)"
Cohesion: 0.33
Nodes (5): Backlog (à faire plus tard, proprement), Outils installés pour économiser des jetons, Règles et pièges à retenir, À faire / idées, État du projet (au 23 décembre 2026)

### Community 153 - ".dp"
Cohesion: 0.16
Nodes (4): View.OnLayoutChangeListener, android.view.ViewOutlineProvider, 28 déc. 2026 : sélection des épisodes, 28 déc. 2026 : vignettes des épisodes dans les lecteurs

### Community 154 - "avatars.js"
Cohesion: 0.24
Nodes (11): AVATARS, avatarTint(), find(), image(), kept(), logoLoad(), make(), pending (+3 more)

### Community 156 - "steps"
Cohesion: 0.16
Nodes (9): jobs, name, on, push, workflow_dispatch, permissions, contents, branches (+1 more)

### Community 157 - "epg.js"
Cohesion: 0.31
Nodes (9): busy, fresh(), get(), keyOf(), open(), peek(), save(), store (+1 more)

### Community 158 - "we"
Cohesion: 0.22
Nodes (11): applyMatrix3(), applyNormalMatrix(), setComponent(), setW(), setX(), setXY(), setXYZ(), setXYZW() (+3 more)

### Community 159 - "getPoint"
Cohesion: 0.14
Nodes (19): computeFrenetFrames(), du(), extractPoints(), fu(), getCurveLengths(), getLength(), getLengths(), getPoint() (+11 more)

### Community 160 - "Jm"
Cohesion: 0.12
Nodes (16): ah(), fm(), gm(), Jm(), A(), km(), ks(), _m() (+8 more)

### Community 161 - "json"
Cohesion: 0.21
Nodes (6): main(), notes(), get(), search(), add(), get()

### Community 162 - "publish"
Cohesion: 0.29
Nodes (7): publish, permissions, contents, if, needs, permissions, runs-on

### Community 163 - "_onChangeCallback"
Cohesion: 0.04
Nodes (59): addGroup(), angleTo(), clamp(), clampLength(), clampScalar(), conjugate(), copy(), divideScalar() (+51 more)

### Community 164 - "Pp"
Cohesion: 0.24
Nodes (17): Pp(), A(), c(), d(), E(), f(), g(), h() (+9 more)

### Community 165 - "athletes.js"
Cohesion: 0.39
Nodes (8): cap(), findAthletes(), get(), kindOf(), memo, params(), parseAthletes(), rank()

### Community 166 - "Fh"
Cohesion: 0.10
Nodes (18): ag(), cg(), ci(), Fh(), ig(), Ft(), m(), Xt() (+10 more)

### Community 167 - "Ai"
Cohesion: 0.14
Nodes (16): Ai(), convertLinearToSRGB(), convertSRGBToLinear(), copyLinearToSRGB(), copySRGBToLinear(), Ei(), getDataURL(), g() (+8 more)

### Community 168 - "Wt"
Cohesion: 0.20
Nodes (7): getHex(), getHexString(), hr(), Ou(), toArray(), toJSON(), Wa()

### Community 169 - "dlsize.js"
Cohesion: 0.42
Nodes (8): estimate(), fileSize(), keep(), known(), secsOf(), sumSizes(), downloading(), headSize()

### Community 170 - "with"
Cohesion: 0.14
Nodes (14): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+6 more)

### Community 171 - "sha256.js"
Cohesion: 0.36
Nodes (6): frac(), H0, K, P, rot(), sha256()

### Community 172 - "sg"
Cohesion: 0.26
Nodes (9): sg(), f(), g(), h(), l(), m(), p(), u() (+1 more)

### Community 173 - "tags.js"
Cohesion: 0.25
Nodes (7): GROUP, HEAD, SEP, SEPE, STRONG_ANY, TAG, TAIL

### Community 174 - "log"
Cohesion: 0.14
Nodes (7): proxied, lines, log(), mask(), save(), createPlayer(), api

### Community 175 - "a"
Cohesion: 0.29
Nodes (7): a(), ct(), J(), Mt(), Pt(), vt(), W()

### Community 176 - "stills.js"
Cohesion: 0.43
Nodes (6): finish(), load(), { nativeImage, net }, sources, still(), vivid()

### Community 178 - "include"
Cohesion: 0.11
Nodes (19): api, arch, kind, profile, target, preview, include, runs-on (+11 more)

### Community 179 - "distanceToPoint"
Cohesion: 0.22
Nodes (10): clampPoint(), distanceSqToPoint(), distanceToPoint(), distanceToSphere(), intersectLine(), intersectsLine(), intersectsObject(), intersectsSphere() (+2 more)

### Community 180 - "getValueSize"
Cohesion: 0.20
Nodes (10): containsPoint(), getBarycoord(), getInterpolation(), getValueSize(), InterpolantFactoryMethodDiscrete(), InterpolantFactoryMethodLinear(), InterpolantFactoryMethodSmooth(), optimize() (+2 more)

### Community 181 - "eg"
Cohesion: 0.27
Nodes (6): eg(), d(), m(), T(), w(), y()

### Community 182 - "captures_lecteur.sh"
Cohesion: 0.46
Nodes (7): clip(), key(), captures_lecteur.sh script, shot(), show(), start(), stop()

### Community 183 - "include"
Cohesion: 0.17
Nodes (12): name, runs-on, strategy, timeout-minutes, arch, profile, support, target (+4 more)

### Community 184 - "at"
Cohesion: 0.25
Nodes (8): at(), distanceToPlane(), intersectBox(), intersectPlane(), intersectsBox(), intersectSphere(), intersectTriangle(), recast()

### Community 185 - "loginView"
Cohesion: 0.19
Nodes (13): 30 déc. (20 h 30) : connexion sur TV, 30 déc. (matin) : « Serveur injoignable » et téléchargements, Nom et design (3 déc.), connect(), defaultProxy(), parseAccount(), setProxy(), dlButton() (+5 more)

### Community 186 - "accueil.js"
Cohesion: 0.57
Nodes (6): free(), go(), onScroll(), play(), resize(), start()

### Community 187 - "updateProjectionMatrix"
Cohesion: 0.29
Nodes (7): clearViewOffset(), getFilmHeight(), getFilmWidth(), getFocalLength(), setFocalLength(), setViewOffset(), updateProjectionMatrix()

### Community 188 - "Dh"
Cohesion: 0.38
Nodes (4): Dh(), a(), c(), o()

### Community 189 - "Hp"
Cohesion: 0.33
Nodes (3): Hp(), l(), u()

### Community 190 - "Xp"
Cohesion: 0.67
Nodes (3): Xp(), o(), r()

### Community 192 - "bind"
Cohesion: 0.40
Nodes (6): bind(), getValue(), _getValue_unbound(), setOptional(), setValue(), _setValue_unbound()

### Community 193 - "Lp"
Cohesion: 0.40
Nodes (3): Lp(), a(), c()

### Community 195 - "Vp"
Cohesion: 0.47
Nodes (5): Vp(), a(), h(), l(), o()

### Community 196 - "Zu"
Cohesion: 0.47
Nodes (4): Zu(), a(), e(), n()

### Community 199 - "evaluate"
Cohesion: 0.50
Nodes (5): copySampleValue_(), evaluate(), getSettings_(), interpolate_(), intervalChanged_()

### Community 200 - "fg"
Cohesion: 0.60
Nodes (4): fg(), I(), M(), T()

### Community 201 - "Np"
Cohesion: 0.60
Nodes (4): Np(), e(), n(), s()

## Knowledge Gaps
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `État du projet (au 5 décembre 2026)` connect `État du projet (au 5 décembre 2026)` to `potimarron.lua`, `PlayerActivity.java`, `.buildPanel`, `api.js`, `quality.js`, `Lot « Direct, séries, réglages » (3 déc.)`, `testbed/android.mjs`, `tvpage.js`, `tvtab.js`, `mpv.js`, `$`, `main.js`, `profilesui.js`, `fiches.js`, `$`, `.keepFrame`, `src/sync.js`, `rows.js`, `Frames`, `screens.js`, `app.js`, `sportdata.js`, `native.js`, `downloadsui.js`, `PlayerActivity`, `com.getcapacitor.PluginCall`, `profsync.js`, `enrich`, `MiniPlayer.java`, `features.test.js`, `sportRows`, `playback.js`, `brands.js`, `.dp`, `loginView`?**
  _High betweenness centrality (0.168) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `PlayerActivity` (e.g. with `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé` and `27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows)`) actually correct?**
  _`PlayerActivity` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Should `potimarron.lua` be split into smaller, more focused modules?**
  _Cohesion score 0.05064429127959245 - nodes in this community are weakly interconnected._
- **Why does `PlayerActivity` connect `PlayerActivity` to `PlayerActivity.java`, `.buildPanel`, `quality.js`, `Lot « Direct, séries, réglages » (3 déc.)`, `TvMode.java`, `.keepFrame`, `Frames`, `VlcPlayer`, `com.getcapacitor.PluginCall`, `MiniPlayer.java`, `État du projet (au 5 décembre 2026)`, `.dp`, `Pick`?**
  _High betweenness centrality (0.108) - this node is a cross-community bridge._
- **Are the 94 inferred relationships involving `État du projet (au 5 décembre 2026)` (e.g. with `.reading()` and `.fill()`) actually correct?**
  _`État du projet (au 5 décembre 2026)` has 94 INFERRED edges - model-reasoned connections that need verification._
- **Should `teams.js` be split into smaller, more focused modules?**
  _Cohesion score 0.1310344827586207 - nodes in this community are weakly interconnected._
- **Why does `Lot « Direct, séries, réglages » (3 déc.)` connect `Lot « Direct, séries, réglages » (3 déc.)` to `potimarron.lua`, `teams.js`, `PlayerActivity.java`, `.buildPanel`, `api.js`, `tmdb.js`, `quality.js`, `tvtab.js`, `nav.js`, `$`, `$`, `TvMode.java`, `.keepFrame`, `rows.js`, `screens.js`, `app.js`, `downloads.test.js`, `PlayerActivity`, `com.getcapacitor.PluginCall`, `enrich`, `État du projet (au 5 décembre 2026)`, `playback.js`, `.dp`, `loginView`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._