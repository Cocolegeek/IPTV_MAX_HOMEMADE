# Graph Report - IPTV_MAX_HOMEMADE  (2027-01-02)

## Corpus Check
- 241 files · ~416,946 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 35 file(s) not represented in the graph (top: .woff2 11, .xml 9, (none) 5)

## Summary
- 5646 nodes · 13475 edges · 230 communities (199 shown, 31 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 864 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `be01fa0d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- potimarron.lua
- teams.js
- DownloadService.java
- PlayerActivity.java
- public/telecharger/scene.js
- api.js
- cache.test.js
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
- Lot « Direct, séries, réglages » (3 déc.)
- nav.js
- e2e/android.mjs
- steps
- droplets.py
- Notes des versions avant neutralisation (27/12/2026)
- maj-windows.yml
- mpv.js
- desktop/package.json
- Potimarron TV : lecteur IPTV (Xtream) perso
- src/sync.js
- main.js
- mg
- render.js
- profilesui.js
- build
- steps
- enrich
- settingsui.js
- TvMode.java
- steps
- android
- DownloadService
- Potimarron : rendu 3D, animation et logos
- ahead.js
- netdiag.js
- Frames
- env
- foyers.js
- page3d/scene.js
- models.py
- updates
- with
- integre.mjs
- lecteur
- library.js
- steps
- Ts
- Potimarron TV : consignes pour Claude
- pumpkin/package.json
- tv_preview.sh
- FrameGrabber.java
- fetch
- .claude/CLAUDE.md
- telechargement-test.yml
- comp.py
- env
- VlcPlayer
- desktop/downloads.js
- steps
- reprise.mjs
- constructor
- mt
- downloads.test.js
- rows.js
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
- src/downloads.js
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
- yu
- isEmpty
- with
- applyMatrix4
- mac
- relance
- .__init__
- release.yml
- mac
- .buildPanel
- with
- appareils3d/README.md
- env
- com.getcapacitor.PluginCall
- _onChangeCallback
- with
- android-connexion.mjs
- _fromTexture
- État du projet (au 5 décembre 2026)
- features.test.js
- MiniPlayer.java
- bande-annonce.yml
- sport.test.js
- profsync.js
- build_brand.py
- studios/build.mjs
- store.js
- mg
- Ip
- buildRows
- bg4k/README.md
- avhead.js
- Device
- gradlew script
- isEmpty
- playback.js
- native.js
- with
- updateWorldMatrix
- gt
- updateWorldMatrix
- de
- sg
- fiches.js
- de
- bande-annonce.mjs
- applyMatrix4
- État du projet (au 23 décembre 2026)
- PlayerActivity
- package.json
- tmdb.py
- downloadsui.js
- pg
- Gt
- getPoint
- Jm
- json
- publish
- _onChangeCallback
- Pp
- HomeRowPlugin.java
- Fh
- Ai
- Wt
- dlsize.js
- app.js
- _fromTexture
- tags.js
- heroui.js
- ig
- a
- we
- getPoint
- with
- distanceToPoint
- getValueSize
- Ip
- captures_lecteur.sh
- Ci
- yg
- android.view.MotionEvent
- accueil.js
- updateProjectionMatrix
- Dh
- Hp
- with
- stills.js
- bind
- Lp
- dg
- eg
- Zu
- idbSet
- .getOutline
- evaluate
- Dh
- Np
- a
- getValueSize
- at
- qm
- page3d/README.md
- distanceToPoint
- tg
- setHSL
- Potimarron : rendu 3D, animation et logos
- toNonIndexed
- Zo
- Rp
- updateProjectionMatrix
- Uh
- Vp
- windows
- jobs
- bind
- eg
- Pp
- Vp
- evaluate
- Up
- triangulateShape
- niceSeg
- Fh
- toNonIndexed
- Zo

## God Nodes (most connected - your core abstractions)
1. `PlayerActivity` - 179 edges
2. `$` - 130 edges
3. `h()` - 104 edges
4. `focus()` - 83 edges
5. `open()` - 78 edges
6. `esc()` - 71 edges
7. `constructor()` - 63 edges
8. `constructor()` - 61 edges
9. `current()` - 53 edges
10. `norm()` - 52 edges

## Surprising Connections (you probably didn't know these)
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `swBuild()`  [INFERRED]
  docs/HISTORIQUE.md → vite.config.js
- `28 déc. 2026 (matin) : remplissage continu, « Passer l'intro » retiré` --references--> `intro_due()`  [INFERRED]
  docs/HISTORIQUE.md → desktop/mpv-ui/potimarron.lua
- `28 déc. 2026 : repères exacts TheIntroDB` --references--> `PlayerActivity`  [INFERRED]
  docs/HISTORIQUE.md → android/app/src/main/java/com/cocolegeek/flux/PlayerActivity.java
- `29 décembre : préchargement (programmes, matchs, vignettes)` --references--> `getImage()`  [INFERRED]
  docs/HISTORIQUE.md → src/rows.js
- `29 décembre (minuit) : tuiles de match neutres, face à face` --references--> `tileHtml()`  [INFERRED]
  docs/HISTORIQUE.md → src/tvpage.js

## Import Cycles
- 2-file cycle: `src/app.js -> src/detailui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/heroui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/playback.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/downloadsui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/discover.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/foyersui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/livetv.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/profilesui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/rows.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/settingsui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/studios.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/tvtab.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/ui.js -> src/app.js`
- 2-file cycle: `src/detailui.js -> src/heroui.js -> src/detailui.js`
- 2-file cycle: `src/detailui.js -> src/rows.js -> src/detailui.js`
- 2-file cycle: `src/heroui.js -> src/rows.js -> src/heroui.js`
- 2-file cycle: `src/livetv.js -> src/playback.js -> src/livetv.js`
- 2-file cycle: `src/livetv.js -> src/rows.js -> src/livetv.js`
- 2-file cycle: `src/playback.js -> src/playerpanels.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/preview.js -> src/playback.js`

## Communities (230 total, 31 thin omitted)

### Community 0 - "potimarron.lua"
Cohesion: 0.05
Nodes (135): a2(), activity(), add_volume(), av_apply(), av_options(), behind(), behind_s(), best_sub() (+127 more)

### Community 1 - "teams.js"
Cohesion: 0.15
Nodes (23): matchInfo(), mem, num(), parseInfo(), RES, STATS, ESPN, side() (+15 more)

### Community 3 - "PlayerActivity.java"
Cohesion: 0.04
Nodes (3): MainActivity, BridgeWebChromeClient, DefaultRenderersFactory

### Community 4 - "public/telecharger/scene.js"
Cohesion: 0.01
Nodes (43): compose(), cross(), crossVectors(), decompose(), determinant(), distanceTo(), distanceToSquared(), dm() (+35 more)

### Community 5 - "api.js"
Cohesion: 0.08
Nodes (46): 29 décembre (suite) : gros matchs, épisodes, démarrage, 30 déc. (matin) : « Serveur injoignable » et téléchargements, base(), bgQ, bgRun(), call(), connect(), decEpg() (+38 more)

### Community 6 - "cache.test.js"
Cohesion: 0.33
Nodes (4): fromOld(), ready, film, found

### Community 7 - "download.mjs"
Cohesion: 0.17
Nodes (18): adb(), connect(), consoleLines, diag(), ev(), front(), home(), inPlayer() (+10 more)

### Community 8 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 9 - "quality.js"
Cohesion: 0.06
Nodes (52): VlcPlayerActivity, 23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé, ALIAS, aliases(), AUDIO_TAGS, BARE_RE, baseName(), bestTitle() (+44 more)

### Community 10 - "Lot « Direct, séries, réglages » (3 déc.)"
Cohesion: 0.07
Nodes (89): 22 déc. (suite) : la suite après la lecture, 30 déc. (16 h) : choix de la qualité au téléchargement, 30 déc. (17 h) : bandes-annonces dans l'appli, Lot « Direct, séries, réglages » (3 déc.), actorView(), askVersion(), backToCard(), byAdded() (+81 more)

### Community 11 - "telecharger/scene.js"
Cohesion: 0.01
Nodes (31): bi(), compose(), cross(), crossVectors(), decompose(), determinant(), distanceTo(), distanceToSquared() (+23 more)

### Community 12 - "pages.yml"
Cohesion: 0.06
Nodes (36): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+28 more)

### Community 13 - "steps"
Cohesion: 0.13
Nodes (14): runs-on, steps, jobs, check, name, on, pull_request, push (+6 more)

### Community 14 - "testbed/android.mjs"
Cohesion: 0.25
Nodes (36): adb(), aheadRoom(), aheadShots(), alive(), attach(), connect(), consoleLines, diag() (+28 more)

### Community 15 - "constructor"
Cohesion: 0.06
Nodes (30): clone(), constructor(), bh(), _c(), Eh(), Hs(), K(), kt() (+22 more)

### Community 16 - "tvpage.js"
Cohesion: 0.10
Nodes (52): 29 déc. 2026 (nuit) : audit de toute l'app en mode TV, Tennis, isLive(), isSoon(), langOf(), loadKept, loadRuns(), matches(), SPORTS (+44 more)

### Community 17 - "Lot « Direct, séries, réglages » (3 déc.)"
Cohesion: 0.08
Nodes (44): Performance et cache (3 déc.), cap(), findAthletes(), get(), kindOf(), memo, params(), parseAthletes() (+36 more)

### Community 18 - "nav.js"
Cohesion: 0.11
Nodes (37): ahead(), centerX(), closestX(), endGlide(), gapTo(), gcRef(), glide(), glideOf() (+29 more)

### Community 19 - "e2e/android.mjs"
Cohesion: 0.11
Nodes (20): adb(), bad, connect(), KEYS, waiting, click(), count(), report() (+12 more)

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

### Community 27 - "src/sync.js"
Cohesion: 0.10
Nodes (36): frac(), H0, K, P, rot(), base(), digest(), enabled() (+28 more)

### Community 28 - "main.js"
Cohesion: 0.09
Nodes (28): mpvKey(), NAMES, { app, BrowserWindow, ipcMain, protocol, net, session, dialog, Menu, shell, Notification }, { autoUpdater }, checkNow(), createWindow(), downloadNow(), downloads() (+20 more)

### Community 29 - "mg"
Cohesion: 0.11
Nodes (22): mg(), a(), b(), bt(), c(), e(), et(), f() (+14 more)

### Community 30 - "render.js"
Cohesion: 0.09
Nodes (16): { chromium }, { execFileSync }, fs, { chromium }, fs, http, MIME, path (+8 more)

### Community 31 - "profilesui.js"
Cohesion: 0.13
Nodes (39): 1er janv. 2027 (22 h) : images de profil, settle(), avatarKeep(), avatarLoad(), AVATARS, avatarTint(), avatarUrl(), find() (+31 more)

### Community 32 - "build"
Cohesion: 0.07
Nodes (30): artifactName, build, appId, appImage, dmg, extraResources, files, linux (+22 more)

### Community 33 - "steps"
Cohesion: 0.23
Nodes (13): steps, steps, continue-on-error, id, if, name, run, shell (+5 more)

### Community 34 - "enrich"
Cohesion: 0.10
Nodes (46): kept(), tmdbKey, AFTER_DET, bestTrailer(), bound(), cache, collection(), collMem (+38 more)

### Community 35 - "settingsui.js"
Cohesion: 0.05
Nodes (78): 27 déc. 2026 : Réglages épurés et aperçu des sous-titres, 30 déc. : barre latérale sur téléphone en paysage, app, applyMenu(), applyText(), landscapeWide(), h(), clear() (+70 more)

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
Cohesion: 0.17
Nodes (3): DownloadService, Job, Listener

### Community 40 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.19
Nodes (12): { app, shell }, buildOf(), download(), fetchUpdate(), find(), fs, getJson(), https (+4 more)

### Community 41 - "ahead.js"
Cohesion: 0.17
Nodes (17): ahead(), room(), spare(), stop(), localUrl(), ask(), first(), keyOf() (+9 more)

### Community 42 - "netdiag.js"
Cohesion: 0.33
Nodes (4): diagnose(), dns, net, tcp()

### Community 43 - "Frames"
Cohesion: 0.09
Nodes (3): Frames, Listener, Frames.Listener

### Community 44 - "env"
Cohesion: 0.17
Nodes (12): GH_TOKEN, KEYSTORE_B64, KEYSTORE_PASSWORD, LABEL, VERSION, VERSION_LABEL, VITE_BUILD, VITE_PROXY_URL (+4 more)

### Community 45 - "foyers.js"
Cohesion: 0.15
Nodes (36): 2 janv. 2027 : foyers séparés sur un même abonnement, acctKey(), foyerId(), foyerKnown(), indexKey(), lastFoyer(), listKey(), setFoyer() (+28 more)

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

### Community 52 - "library.js"
Cohesion: 0.26
Nodes (16): 28 déc. 2026 : avancement des épisodes, epPct(), epRec(), epResume(), HEART, keyIn(), keysOf(), markEp() (+8 more)

### Community 53 - "steps"
Cohesion: 0.09
Nodes (21): env, runs-on, steps, CF_ACCOUNT, CF_TOKEN, jobs, deploy, name (+13 more)

### Community 54 - "Ts"
Cohesion: 0.10
Nodes (33): As(), Au(), bu(), cr(), Cu(), Di(), es(), Eu() (+25 more)

### Community 55 - "Potimarron TV : consignes pour Claude"
Cohesion: 0.29
Nodes (6): graphify, Potimarron TV : consignes pour Claude, Règles, Structure, Vérifier, Économiser les jetons

### Community 56 - "pumpkin/package.json"
Cohesion: 0.40
Nodes (4): description, name, private, type

### Community 57 - "tv_preview.sh"
Cohesion: 0.90
Nodes (4): key(), pistes(), tv_preview.sh script, shot()

### Community 59 - "fetch"
Cohesion: 0.67
Nodes (3): CORS, fetch(), text()

### Community 67 - "telechargement-test.yml"
Cohesion: 0.10
Nodes (19): concurrency, env, runs-on, steps, timeout-minutes, IPTV_PASS, IPTV_URL, IPTV_USER (+11 more)

### Community 68 - "comp.py"
Cohesion: 0.13
Nodes (8): comp(), face(), frame(), load(), lum(), soft(), tile(), Images de profil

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

### Community 74 - "constructor"
Cohesion: 0.06
Nodes (30): clone(), constructor(), B(), bh(), _c(), gc(), Hs(), J() (+22 more)

### Community 75 - "mt"
Cohesion: 0.07
Nodes (12): getMesh(), mt(), vt(), Dp(), _g(), Gp(), ng(), Up() (+4 more)

### Community 76 - "downloads.test.js"
Cohesion: 0.22
Nodes (10): api(), calls, cats(), epg(), live, now(), server, sport (+2 more)

### Community 77 - "rows.js"
Cohesion: 0.06
Nodes (99): 14 déc. 2026 (soir) : aperçu des chaînes, 30 déc. 2026 : moins d'appels au serveur du fournisseur, 30 déc. 2026 : onglet TV adapté à chaque support, catSel, preloadWarm(), sortSel, cleanCat(), eventInfo() (+91 more)

### Community 79 - "capture.cjs"
Cohesion: 0.09
Nodes (26): api(), b64(), { chromium }, cp, crypto, DEVICES, epg(), EV (+18 more)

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
Nodes (31): gg(), A(), at(), bt(), C(), ct(), d(), E() (+23 more)

### Community 86 - "android"
Cohesion: 0.17
Nodes (12): name, runs-on, strategy, timeout-minutes, arch, profile, support, target (+4 more)

### Community 87 - "ordinateur.mjs"
Cohesion: 0.27
Nodes (15): appli, appuiLong(), attendre(), capture(), fermer(), fin(), finEpisode(), image (+7 more)

### Community 88 - "steps"
Cohesion: 0.35
Nodes (11): steps, steps, if, name, run, shell, timeout-minutes, uses (+3 more)

### Community 89 - "server.mjs"
Cohesion: 0.23
Nodes (12): api(), build(), cat(), CHANNELS, ff(), MOVIES, now(), send() (+4 more)

### Community 90 - "sportdata.js"
Cohesion: 0.05
Nodes (65): 29 décembre (19 h) : aiguillage match → chaîne, 29 décembre (20 h 40) : grands rendez-vous français, aged(), ALIAS, athleteShows(), bare(), CC_RANK, channelIndex() (+57 more)

### Community 92 - "src/downloads.js"
Cohesion: 0.22
Nodes (18): again(), amend(), busy(), canDownload, fresh(), hasWifiChoice, itemOf(), keyOf() (+10 more)

### Community 93 - "jobs"
Cohesion: 0.22
Nodes (9): jobs, web, windows, name, runs-on, timeout-minutes, name, runs-on (+1 more)

### Community 94 - "downloadsui.js"
Cohesion: 0.15
Nodes (27): downloadsOnly(), all(), amount(), freeSpace(), onDownloads(), posterUrls(), setWifiOnly(), size() (+19 more)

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

### Community 104 - "yu"
Cohesion: 0.08
Nodes (38): As(), Au(), bu(), cr(), Cu(), es(), Eu(), fu() (+30 more)

### Community 105 - "isEmpty"
Cohesion: 0.09
Nodes (28): absarc(), absellipse(), arc(), computeTangents(), computeVertexNormals(), ellipse(), expandByObject(), expandByPoint() (+20 more)

### Community 106 - "with"
Cohesion: 0.08
Nodes (24): X, env, if, name, run, uses, with, working-directory (+16 more)

### Community 107 - "applyMatrix4"
Cohesion: 0.09
Nodes (27): Vc(), applyAxisAngle(), applyEuler(), applyMatrix4(), applyQuaternion(), center(), computeBoundingBox(), computeBoundingSphere() (+19 more)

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
Cohesion: 0.18
Nodes (8): concurrency, group, name, on, push, workflow_dispatch, branches, paths

### Community 112 - "mac"
Cohesion: 0.40
Nodes (5): mac, continue-on-error, name, runs-on, timeout-minutes

### Community 114 - "with"
Cohesion: 0.06
Nodes (34): jobs, preview, name, on, push, workflow_dispatch, permissions, contents (+26 more)

### Community 117 - "com.getcapacitor.PluginCall"
Cohesion: 0.14
Nodes (4): DownloadPlugin, NativePlayerPlugin, 27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows), Écrans de démarrage, installation, mise à jour (3 déc.)

### Community 118 - "_onChangeCallback"
Cohesion: 0.06
Nodes (35): addGroup(), angleTo(), conjugate(), copy(), dot(), Ee(), fromArray(), fromBufferAttribute() (+27 more)

### Community 119 - "with"
Cohesion: 0.05
Nodes (45): name, runs-on, steps, strategy, timeout-minutes, CHANNEL, arch, profile (+37 more)

### Community 120 - "android-connexion.mjs"
Cohesion: 0.21
Nodes (12): adb(), body, connect(), ev(), fails, key(), sh(), shot() (+4 more)

### Community 121 - "_fromTexture"
Cohesion: 0.11
Nodes (25): _allocateTargets(), _applyPMREM(), _blur(), Bp(), _cleanup(), compileCubemapShader(), compileEquirectangularShader(), _compileMaterial() (+17 more)

### Community 122 - "État du projet (au 5 décembre 2026)"
Cohesion: 0.05
Nodes (51): 10 déc. 2026 : synchronisation réactivée, 1er janv. 2027 (23 h) : liste des profils synchronisée, 1er janv. 2027 (nuit) : page Télécharger, appareils 3D animés, 1er janv. 2027 (soir) : « Qui regarde ? » façon Netflix, 22 déc. : démo réelle, audit navigation, ouverture épurée, 22 déc. (suite) : tests par support, irritants, aperçu au doigt, 24 déc. 2026 : ménage du dépôt (rien de visible), 24 déc. 2026 : pages Télécharger et installation Mac refaites (+43 more)

### Community 123 - "features.test.js"
Cohesion: 0.32
Nodes (15): local(), addProfile(), clean(), currentProfile(), dropLocal(), edited(), freeTint(), nameError() (+7 more)

### Community 124 - "MiniPlayer.java"
Cohesion: 0.05
Nodes (5): Ahead, Player.Listener, MiniPlayer, ViewOutlineProvider, Player.Listener

### Community 125 - "bande-annonce.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, workflow_dispatch, permissions (+3 more)

### Community 126 - "sport.test.js"
Cohesion: 0.11
Nodes (20): bigEvent(), EVENTS, plain(), clockOf(), compOf(), parseEvents(), parseRuns(), at() (+12 more)

### Community 128 - "profsync.js"
Cohesion: 0.19
Nodes (20): 2 janv. 2027 : un appareil déjà ouvert se met à jour tout seul, MAIN, newId(), OWN, slotName(), blank(), byOrder(), call() (+12 more)

### Community 129 - "build_brand.py"
Cohesion: 0.12
Nodes (24): alpha_bbox(), android(), app_mark(), banner(), canvas(), circle_mask(), free_icon(), Hero (+16 more)

### Community 130 - "studios/build.mjs"
Cohesion: 0.16
Nodes (21): 1er janv. 2027 (soir) : une seule rangée « Studios », seulement les producteurs, ALL, ask(), BRANDS, madeBy(), madeQuery(), onProv(), STAMP (+13 more)

### Community 131 - "store.js"
Cohesion: 0.15
Nodes (18): login(), whyNot(), checkAccount(), defaults, get(), kv, m3u, set() (+10 more)

### Community 132 - "mg"
Cohesion: 0.18
Nodes (31): mg(), A(), At(), Bt(), d(), E(), et(), f() (+23 more)

### Community 133 - "Ip"
Cohesion: 0.27
Nodes (9): Ee(), fromEquirectangularTexture(), ii(), Ip(), d(), g(), m(), y() (+1 more)

### Community 134 - "buildRows"
Cohesion: 0.16
Nodes (7): vitest, added(), sortItems(), SORTS, yearNum(), ids(), L

### Community 136 - "avhead.js"
Cohesion: 0.21
Nodes (13): avatarKeep(), avatarLoad(), AVATARS, avatarTint(), avatarUrl(), find(), image(), kept() (+5 more)

### Community 138 - "gradlew script"
Cohesion: 0.15
Nodes (12): jobs, telechargement, name, on, push, workflow_dispatch, permissions, contents (+4 more)

### Community 139 - "isEmpty"
Cohesion: 0.09
Nodes (28): absarc(), absellipse(), arc(), computeTangents(), computeVertexNormals(), ellipse(), expandByObject(), expandByPoint() (+20 more)

### Community 140 - "playback.js"
Cohesion: 0.08
Nodes (84): 27 déc. 2026 : améliorations issues de l'audit par personas, 27 déc. 2026 (soir) : avance maintenue, Échap, fin d'épisode, streamUrl(), zap(), $, fmt(), EYE, ICONS (+76 more)

### Community 141 - "native.js"
Cohesion: 0.12
Nodes (28): Reprise instantanée Android (4 déc.), @capacitor/app, armMini(), enabled(), free(), mark(), miniBack(), miniWanted() (+20 more)

### Community 142 - "with"
Cohesion: 0.05
Nodes (41): concurrency, FILM, IPTV_PASS, IPTV_URL, IPTV_USER, default, description, runs-on (+33 more)

### Community 143 - "updateWorldMatrix"
Cohesion: 0.10
Nodes (24): add(), attach(), clear(), connect(), disconnect(), dispatchEvent(), getFragmentShaderID(), _getHandJoint() (+16 more)

### Community 144 - "gt"
Cohesion: 0.07
Nodes (16): Bp(), n(), r(), s(), gt(), xt(), Dp(), gg() (+8 more)

### Community 145 - "updateWorldMatrix"
Cohesion: 0.09
Nodes (27): add(), attach(), clear(), connect(), disconnect(), dispatchEvent(), dispose(), _dispose() (+19 more)

### Community 146 - "de"
Cohesion: 0.13
Nodes (24): am(), Ba(), cm(), de(), em(), fe(), im(), Jp() (+16 more)

### Community 147 - "sg"
Cohesion: 0.26
Nodes (9): sg(), f(), g(), h(), l(), m(), p(), u() (+1 more)

### Community 148 - "fiches.js"
Cohesion: 0.19
Nodes (19): fStore(), keepClear(), keepGet(), keepPrune(), keepSet(), openF(), ask(), FRESH (+11 more)

### Community 149 - "de"
Cohesion: 0.17
Nodes (20): am(), Ba(), cm(), de(), em(), fe(), im(), Jp() (+12 more)

### Community 150 - "bande-annonce.mjs"
Cohesion: 0.11
Nodes (10): a, droid, etat(), sleep(), voir(), wait(), { chromium }, server (+2 more)

### Community 151 - "applyMatrix4"
Cohesion: 0.10
Nodes (26): applyAxisAngle(), applyEuler(), applyMatrix4(), applyQuaternion(), center(), computeBoundingBox(), computeBoundingSphere(), _computeIntersections() (+18 more)

### Community 152 - "État du projet (au 23 décembre 2026)"
Cohesion: 0.33
Nodes (5): Backlog (à faire plus tard, proprement), Outils installés pour économiser des jetons, Règles et pièges à retenir, À faire / idées, État du projet (au 23 décembre 2026)

### Community 153 - "PlayerActivity"
Cohesion: 0.06
Nodes (4): PlayerActivity, View.OnLayoutChangeListener, 28 déc. 2026 : sélection des épisodes, 28 déc. 2026 : vignettes des épisodes dans les lecteurs

### Community 154 - "package.json"
Cohesion: 0.06
Nodes (34): dependencies, @capacitor/android@^7.6.11, @capacitor/app@^7.1.2, @capacitor/core@^7.6.11, hls.js@1.5.17, mpegts.js@1.7.3, qrcode-generator@^2.0.4, devDependencies (+26 more)

### Community 156 - "downloadsui.js"
Cohesion: 0.16
Nodes (26): 30 déc. 2026 : téléchargements hors connexion (Android téléphone et tablette), get(), pause(), resume(), brief(), complete(), cssUrls(), cut() (+18 more)

### Community 157 - "pg"
Cohesion: 0.13
Nodes (10): pg(), et(), ht(), j(), n(), nt(), ot(), s() (+2 more)

### Community 158 - "Gt"
Cohesion: 0.09
Nodes (21): clamp(), clampScalar(), getHex(), getHexString(), getHSL(), Gt(), hr(), Ih() (+13 more)

### Community 159 - "getPoint"
Cohesion: 0.14
Nodes (19): computeFrenetFrames(), du(), extractPoints(), fu(), getCurveLengths(), getLength(), getLengths(), getPoint() (+11 more)

### Community 160 - "Jm"
Cohesion: 0.11
Nodes (17): nm(), ah(), fm(), gm(), Jm(), A(), km(), ks() (+9 more)

### Community 161 - "json"
Cohesion: 0.21
Nodes (6): main(), notes(), get(), search(), add(), get()

### Community 162 - "publish"
Cohesion: 0.29
Nodes (7): publish, permissions, contents, if, needs, permissions, runs-on

### Community 163 - "_onChangeCallback"
Cohesion: 0.07
Nodes (33): addGroup(), angleTo(), conjugate(), copy(), dot(), fromArray(), fromBufferAttribute(), invert() (+25 more)

### Community 164 - "Pp"
Cohesion: 0.24
Nodes (17): Pp(), A(), c(), d(), E(), f(), g(), h() (+9 more)

### Community 166 - "Fh"
Cohesion: 0.10
Nodes (18): ag(), cg(), ci(), Fh(), ig(), bt(), m(), Nt() (+10 more)

### Community 167 - "Ai"
Cohesion: 0.15
Nodes (15): Ai(), convertLinearToSRGB(), convertSRGBToLinear(), copyLinearToSRGB(), copySRGBToLinear(), Ei(), getDataURL(), load() (+7 more)

### Community 168 - "Wt"
Cohesion: 0.06
Nodes (32): applyMatrix3(), applyNormalMatrix(), clamp(), clampLength(), clampScalar(), divideScalar(), getHex(), getHexString() (+24 more)

### Community 169 - "dlsize.js"
Cohesion: 0.22
Nodes (10): estimate(), fileSize(), keep(), known(), secsOf(), sumSizes(), downloading(), headSize() (+2 more)

### Community 170 - "app.js"
Cohesion: 0.06
Nodes (87): 29-30 décembre (nuit) : onglet TV refait, quatre vues, 30 déc. (20 h 30) : connexion sur TV, Où on en est, boot(), buildCatalogPane(), catAt(), catBar(), catSig() (+79 more)

### Community 171 - "_fromTexture"
Cohesion: 0.13
Nodes (21): _allocateTargets(), _applyPMREM(), _blur(), _cleanup(), compileCubemapShader(), compileEquirectangularShader(), _compileMaterial(), dc() (+13 more)

### Community 172 - "tags.js"
Cohesion: 0.25
Nodes (7): GROUP, HEAD, SEP, SEPE, STRONG_ANY, TAG, TAIL

### Community 173 - "heroui.js"
Cohesion: 0.22
Nodes (18): Lecteur (Android / TV / Windows), quiet(), infoQuiet(), bindHeroSwipe(), bindSwipe(), featureHero(), fullInfo(), heroDots() (+10 more)

### Community 174 - "ig"
Cohesion: 0.13
Nodes (17): Ag(), at(), distanceToPlane(), fc(), ig(), At(), g(), mt() (+9 more)

### Community 175 - "a"
Cohesion: 0.29
Nodes (6): a(), bt(), ct(), Tt(), ut(), xt()

### Community 176 - "we"
Cohesion: 0.12
Nodes (19): applyMatrix3(), applyNormalMatrix(), clampLength(), divideScalar(), length(), multiplyScalar(), normalize(), setComponent() (+11 more)

### Community 177 - "getPoint"
Cohesion: 0.15
Nodes (18): computeFrenetFrames(), du(), extractPoints(), getCurveLengths(), getLength(), getLengths(), getPoint(), getPointAt() (+10 more)

### Community 178 - "with"
Cohesion: 0.05
Nodes (42): api, arch, kind, profile, target, jobs, preview, include (+34 more)

### Community 179 - "distanceToPoint"
Cohesion: 0.22
Nodes (10): clampPoint(), distanceSqToPoint(), distanceToPoint(), distanceToSphere(), intersectLine(), intersectsLine(), intersectsObject(), intersectsSphere() (+2 more)

### Community 180 - "getValueSize"
Cohesion: 0.20
Nodes (10): containsPoint(), getBarycoord(), getInterpolation(), getValueSize(), InterpolantFactoryMethodDiscrete(), InterpolantFactoryMethodLinear(), InterpolantFactoryMethodSmooth(), optimize() (+2 more)

### Community 181 - "Ip"
Cohesion: 0.22
Nodes (18): Ip(), A(), c(), d(), E(), f(), g(), h() (+10 more)

### Community 182 - "captures_lecteur.sh"
Cohesion: 0.46
Nodes (7): clip(), key(), captures_lecteur.sh script, shot(), show(), start(), stop()

### Community 183 - "Ci"
Cohesion: 0.15
Nodes (15): Ci(), convertLinearToSRGB(), convertSRGBToLinear(), copyLinearToSRGB(), copySRGBToLinear(), Dl(), getDataURL(), Gh() (+7 more)

### Community 184 - "yg"
Cohesion: 0.33
Nodes (14): yg(), a(), c(), d(), e(), g(), h(), l() (+6 more)

### Community 186 - "accueil.js"
Cohesion: 0.50
Nodes (8): free(), go(), jump(), onScroll(), play(), resize(), run(), start()

### Community 187 - "updateProjectionMatrix"
Cohesion: 0.29
Nodes (7): clearViewOffset(), getFilmHeight(), getFilmWidth(), getFocalLength(), setFocalLength(), setViewOffset(), updateProjectionMatrix()

### Community 188 - "Dh"
Cohesion: 0.38
Nodes (4): Dh(), a(), c(), o()

### Community 189 - "Hp"
Cohesion: 0.33
Nodes (3): Hp(), l(), u()

### Community 190 - "with"
Cohesion: 0.15
Nodes (13): with, cache, cache-dependency-path, distribution, fetch-depth, fetch-tags, if-no-files-found, java-version (+5 more)

### Community 191 - "stills.js"
Cohesion: 0.43
Nodes (6): finish(), load(), { nativeImage, net }, sources, still(), vivid()

### Community 192 - "bind"
Cohesion: 0.40
Nodes (6): bind(), getValue(), _getValue_unbound(), setOptional(), setValue(), _setValue_unbound()

### Community 193 - "Lp"
Cohesion: 0.40
Nodes (3): Lp(), a(), c()

### Community 194 - "dg"
Cohesion: 0.21
Nodes (9): dg(), I(), M(), T(), fg(), I(), M(), T() (+1 more)

### Community 195 - "eg"
Cohesion: 0.27
Nodes (6): eg(), d(), m(), T(), w(), y()

### Community 196 - "Zu"
Cohesion: 0.47
Nodes (4): Zu(), a(), e(), n()

### Community 197 - "idbSet"
Cohesion: 0.26
Nodes (11): idbSet(), busy, fresh(), get(), keyOf(), open(), peek(), save() (+3 more)

### Community 199 - "evaluate"
Cohesion: 0.50
Nodes (5): copySampleValue_(), evaluate(), getSettings_(), interpolate_(), intervalChanged_()

### Community 200 - "Dh"
Cohesion: 0.17
Nodes (6): cg(), o(), Dh(), og(), rg(), sg()

### Community 201 - "Np"
Cohesion: 0.60
Nodes (4): Np(), e(), n(), s()

### Community 202 - "a"
Cohesion: 0.27
Nodes (8): a(), at(), Bt(), Ct(), ht(), lt(), st(), Zt()

### Community 203 - "getValueSize"
Cohesion: 0.18
Nodes (11): containsPoint(), getBarycoord(), getInterpolation(), getValueSize(), InterpolantFactoryMethodDiscrete(), InterpolantFactoryMethodLinear(), InterpolantFactoryMethodSmooth(), optimize() (+3 more)

### Community 204 - "at"
Cohesion: 0.25
Nodes (8): at(), distanceToPlane(), intersectBox(), intersectPlane(), intersectsBox(), intersectSphere(), intersectTriangle(), recast()

### Community 205 - "qm"
Cohesion: 0.22
Nodes (7): Ch(), Jm(), km(), ks(), qm(), zm(), Lh()

### Community 207 - "distanceToPoint"
Cohesion: 0.22
Nodes (10): clampPoint(), distanceSqToPoint(), distanceToPoint(), distanceToSphere(), intersectLine(), intersectsLine(), intersectsObject(), intersectsSphere() (+2 more)

### Community 208 - "tg"
Cohesion: 0.27
Nodes (6): tg(), f(), m(), T(), v(), w()

### Community 209 - "setHSL"
Cohesion: 0.22
Nodes (9): getHSL(), Ih(), is(), lerpHSL(), offsetHSL(), Ph(), ro(), setHSL() (+1 more)

### Community 210 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.25
Nodes (7): 29 déc. 2026 (soir) : espace Sport plus clair, Reprise de session (5 déc. 2026, nuit) — à lire en premier, probeVideo(), part(), Ce que fabrique `build_brand.py`, Potimarron : rendu 3D, animation et logos, Refaire les images après un changement (couleur, forme, éclairage dans `scene.html`)

### Community 213 - "Rp"
Cohesion: 0.36
Nodes (7): Rp(), f(), g(), m(), v(), n(), Yo()

### Community 214 - "updateProjectionMatrix"
Cohesion: 0.29
Nodes (7): clearViewOffset(), getFilmHeight(), getFilmWidth(), getFocalLength(), setFocalLength(), setViewOffset(), updateProjectionMatrix()

### Community 215 - "Uh"
Cohesion: 0.38
Nodes (4): Uh(), a(), c(), o()

### Community 216 - "Vp"
Cohesion: 0.33
Nodes (3): Vp(), l(), u()

### Community 217 - "windows"
Cohesion: 0.33
Nodes (6): MPV_SHA256, MPV_URL, windows, env, needs, runs-on

### Community 218 - "jobs"
Cohesion: 0.33
Nodes (6): jobs, version, build, label, outputs, runs-on

### Community 219 - "bind"
Cohesion: 0.40
Nodes (6): bind(), getValue(), _getValue_unbound(), setOptional(), setValue(), _setValue_unbound()

### Community 221 - "Pp"
Cohesion: 0.40
Nodes (3): Pp(), a(), c()

### Community 222 - "Vp"
Cohesion: 0.47
Nodes (5): Vp(), a(), h(), l(), o()

### Community 223 - "evaluate"
Cohesion: 0.50
Nodes (5): copySampleValue_(), evaluate(), getSettings_(), interpolate_(), intervalChanged_()

### Community 224 - "Up"
Cohesion: 0.60
Nodes (4): Up(), e(), n(), s()

### Community 225 - "triangulateShape"
Cohesion: 0.50
Nodes (4): updateMatrices(), triangulateShape(), Wc(), Xc()

### Community 226 - "niceSeg"
Cohesion: 0.67
Nodes (4): cap1(), isAcro(), low(), niceSeg()

## Knowledge Gaps
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `État du projet (au 5 décembre 2026)` connect `État du projet (au 5 décembre 2026)` to `potimarron.lua`, `api.js`, `quality.js`, `Lot « Direct, séries, réglages » (3 déc.)`, `testbed/android.mjs`, `tvpage.js`, `Lot « Direct, séries, réglages » (3 déc.)`, `mpv.js`, `main.js`, `profilesui.js`, `enrich`, `settingsui.js`, `ahead.js`, `Frames`, `foyers.js`, `library.js`, `comp.py`, `rows.js`, `sportdata.js`, `.buildPanel`, `com.getcapacitor.PluginCall`, `MiniPlayer.java`, `profsync.js`, `studios/build.mjs`, `store.js`, `playback.js`, `native.js`, `fiches.js`, `PlayerActivity`, `downloadsui.js`, `app.js`, `heroui.js`, `Potimarron : rendu 3D, animation et logos`?**
  _High betweenness centrality (0.121) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `PlayerActivity` (e.g. with `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé` and `27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows)`) actually correct?**
  _`PlayerActivity` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Should `potimarron.lua` be split into smaller, more focused modules?**
  _Cohesion score 0.05064429127959245 - nodes in this community are weakly interconnected._
- **Why does `PlayerActivity` connect `PlayerActivity` to `PlayerActivity.java`, `quality.js`, `Lot « Direct, séries, réglages » (3 déc.)`, `TvMode.java`, `Frames`, `VlcPlayer`, `.buildPanel`, `com.getcapacitor.PluginCall`, `État du projet (au 5 décembre 2026)`, `MiniPlayer.java`, `playback.js`, `app.js`, `heroui.js`, `android.view.MotionEvent`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Are the 95 inferred relationships involving `État du projet (au 5 décembre 2026)` (e.g. with `.reading()` and `.fill()`) actually correct?**
  _`État du projet (au 5 décembre 2026)` has 95 INFERRED edges - model-reasoned connections that need verification._
- **Should `PlayerActivity.java` be split into smaller, more focused modules?**
  _Cohesion score 0.04017857142857143 - nodes in this community are weakly interconnected._
- **Why does `Lot « Direct, séries, réglages » (3 déc.)` connect `Lot « Direct, séries, réglages » (3 déc.)` to `potimarron.lua`, `teams.js`, `PlayerActivity.java`, `api.js`, `quality.js`, `Lot « Direct, séries, réglages » (3 déc.)`, `nav.js`, `e2e/android.mjs`, `enrich`, `settingsui.js`, `Frames`, `library.js`, `rows.js`, `.buildPanel`, `com.getcapacitor.PluginCall`, `État du projet (au 5 décembre 2026)`, `playback.js`, `native.js`, `PlayerActivity`, `app.js`, `heroui.js`, `niceSeg`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._