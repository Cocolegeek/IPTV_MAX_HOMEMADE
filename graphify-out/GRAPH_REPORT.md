# Graph Report - IPTV_MAX_HOMEMADE  (2026-12-29)

## Corpus Check
- 168 files · ~225,583 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .xml 9, .woff2 9, (none) 5)

## Summary
- 2966 nodes · 7609 edges · 139 communities (113 shown, 26 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 430 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2109cc62`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- potimarron.lua
- epg.js
- PlayerActivity.java
- PlayerActivity
- api.js
- tmdb.js
- download.mjs
- with
- quality.js
- build_brand.py
- with
- pages.yml
- steps
- testbed/android.mjs
- rows.js
- tvpage.js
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
- package.json
- render.js
- DownloadPlugin.java
- build
- with
- steps
- app.js
- Icon
- build.mjs
- android
- DownloadService
- Potimarron : rendu 3D, animation et logos
- livetv.js
- netdiag.js
- jobs
- env
- État du projet (au 5 décembre 2026)
- features.test.js
- models.py
- updates
- with
- windows
- lecteur
- playback.js
- steps
- screens.js
- boot
- pumpkin/package.json
- tv_preview.sh
- gradlew script
- fetch
- .claude/CLAUDE.md
- telechargement-test.yml
- Potimarron : rendu 3D, animation et logos
- env
- VlcPlayer
- desktop/downloads.js
- steps
- reprise.mjs
- groupLive
- gradlew script
- sportRows
- Lot « Direct, séries, réglages » (3 déc.)
- e2e/README.md
- $
- notes-neutres.yml
- mac-lecture.cjs
- worker-sync/sync.js
- PlayerActivity
- features.test.js
- film_test.sh
- android
- ordinateur.mjs
- steps
- server.mjs
- sportdata.js
- heroui.js
- store.js
- jobs
- downloadsui.js
- ajout
- on
- ref_node_fs
- jobs
- with
- mac.yml
- on
- linux
- with
- MainActivity.java
- screens.js
- with
- NativePlayerPlugin
- mac
- relance
- .__init__
- release.yml
- mac
- .onStart
- core.test.js
- appareils3d/README.md
- env
- com.getcapacitor.PluginCall
- log
- État du projet (au 23 décembre 2026)
- Pick
- playerpanels.js
- tvtab.js
- gradlew script
- pumpkin.js
- demovod.js
- sport.test.js
- android.view.MotionEvent
- Potimarron : rendu 3D, animation et logos
- touchui.js
- discover.js
- showTab
- h
- android.view.ScaleGestureDetector
- Où on en est
- bg4k/README.md
- Potimarron TV : consignes pour Claude
- core.test.js
- VlcPlayerActivity

## God Nodes (most connected - your core abstractions)
1. `PlayerActivity` - 161 edges
2. `$` - 109 edges
3. `h()` - 86 edges
4. `focus()` - 71 edges
5. `esc()` - 62 edges
6. `open()` - 61 edges
7. `norm()` - 46 edges
8. `sportRows()` - 46 edges
9. `current()` - 43 edges
10. `VlcPlayer` - 41 edges

## Surprising Connections (you probably didn't know these)
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `swBuild()`  [INFERRED]
  docs/HISTORIQUE.md → vite.config.js
- `14 déc. 2026 (soir) : aperçu des chaînes` --references--> `liveNow()`  [INFERRED]
  docs/HISTORIQUE.md → src/livetv.js
- `28 déc. 2026 (matin) : remplissage continu, « Passer l'intro » retiré` --references--> `intro_due()`  [INFERRED]
  docs/HISTORIQUE.md → desktop/mpv-ui/potimarron.lua
- `29 décembre : préchargement (programmes, matchs, vignettes)` --references--> `getImage()`  [INFERRED]
  docs/HISTORIQUE.md → src/rows.js
- `29 décembre (minuit) : tuiles de match neutres, face à face` --references--> `tileHtml()`  [INFERRED]
  docs/HISTORIQUE.md → src/tvpage.js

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
- 2-file cycle: `src/app.js -> src/tvtab.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/ui.js -> src/app.js`
- 2-file cycle: `src/detailui.js -> src/heroui.js -> src/detailui.js`
- 2-file cycle: `src/detailui.js -> src/rows.js -> src/detailui.js`
- 2-file cycle: `src/discover.js -> src/rows.js -> src/discover.js`
- 2-file cycle: `src/guide.js -> src/rows.js -> src/guide.js`
- 2-file cycle: `src/heroui.js -> src/rows.js -> src/heroui.js`
- 2-file cycle: `src/homerow.js -> src/livetv.js -> src/homerow.js`
- 2-file cycle: `src/livetv.js -> src/playback.js -> src/livetv.js`
- 2-file cycle: `src/livetv.js -> src/rows.js -> src/livetv.js`
- 2-file cycle: `src/playback.js -> src/preview.js -> src/playback.js`

## Communities (139 total, 26 thin omitted)

### Community 0 - "potimarron.lua"
Cohesion: 0.05
Nodes (132): a2(), activity(), add_volume(), av_apply(), av_options(), behind(), behind_s(), best_sub() (+124 more)

### Community 1 - "epg.js"
Cohesion: 0.09
Nodes (31): 29 décembre (19 h) : aiguillage match → chaîne, clearSeries(), keepSeries(), idbGet(), idbSet(), busy, clear(), fresh() (+23 more)

### Community 5 - "api.js"
Cohesion: 0.13
Nodes (22): base(), bgQ, bgRun(), call(), decEpg(), defaultProxy(), DEMO_M3U, demoCatalog() (+14 more)

### Community 6 - "tmdb.js"
Cohesion: 0.11
Nodes (38): AFTER_DET, bestTrailer(), cache, cap1(), collection(), collMem, DEF, detailMem (+30 more)

### Community 7 - "download.mjs"
Cohesion: 0.17
Nodes (18): adb(), connect(), consoleLines, diag(), ev(), front(), home(), inPlayer() (+10 more)

### Community 8 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 9 - "quality.js"
Cohesion: 0.09
Nodes (37): ALIAS, aliases(), AUDIO_TAGS, BARE_RE, bestTitle(), BKP_RE, catsOf(), compact() (+29 more)

### Community 10 - "build_brand.py"
Cohesion: 0.16
Nodes (14): android(), circle_mask(), mono_layer(), part(), path(), radial(), rounded_mask(), save_png() (+6 more)

### Community 11 - "with"
Cohesion: 0.06
Nodes (34): jobs, preview, name, on, push, workflow_dispatch, permissions, contents (+26 more)

### Community 12 - "pages.yml"
Cohesion: 0.06
Nodes (36): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+28 more)

### Community 13 - "steps"
Cohesion: 0.13
Nodes (14): runs-on, steps, jobs, check, name, on, pull_request, push (+6 more)

### Community 14 - "testbed/android.mjs"
Cohesion: 0.21
Nodes (30): adb(), alive(), attach(), connect(), consoleLines, diag(), endShots(), episodesShots() (+22 more)

### Community 15 - "rows.js"
Cohesion: 0.43
Nodes (6): finish(), load(), { nativeImage, net }, sources, still(), vivid()

### Community 16 - "tvpage.js"
Cohesion: 0.09
Nodes (59): matchInfo(), isBig(), isLive(), isSoon(), langOf(), loadKept, matches(), nick() (+51 more)

### Community 17 - "app.js"
Cohesion: 0.08
Nodes (55): 29-30 décembre (nuit) : onglet TV refait, quatre vues, 30 déc. : barre latérale sur téléphone en paysage, applyMenu(), buildCatalogPane(), catAt(), catSig(), ckey(), demoAsked (+47 more)

### Community 18 - "nav.js"
Cohesion: 0.12
Nodes (33): centerX(), closestX(), endGlide(), glide(), glideOf(), glides, goBackTrail(), handlers (+25 more)

### Community 19 - "e2e/android.mjs"
Cohesion: 0.19
Nodes (14): click(), count(), report(), scenario(), sleep(), until(), { chromium }, KEYS (+6 more)

### Community 20 - "steps"
Cohesion: 0.10
Nodes (20): env, runs-on, steps, CF_TOKEN, jobs, deploy, name, on (+12 more)

### Community 21 - "droplets.py"
Cohesion: 0.17
Nodes (10): glow(), bbox(), compose(), _camera(), paint(), _patch(), project(), rot() (+2 more)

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
Nodes (20): { app, BrowserWindow, ipcMain, protocol, net, session, dialog, Menu, shell, Notification }, { autoUpdater }, checkNow(), createWindow(), downloadNow(), downloads(), logFile(), macCheck() (+12 more)

### Community 29 - "package.json"
Cohesion: 0.06
Nodes (38): Reprise instantanée Android (4 déc.), dependencies, @capacitor/android@^7.6.11, @capacitor/app@^7.1.2, @capacitor/core@^7.6.11, hls.js@1.5.17, mpegts.js@1.7.3, devDependencies (+30 more)

### Community 30 - "render.js"
Cohesion: 0.11
Nodes (13): { chromium }, fs, http, MIME, path, [prefix, part = 'all', yawsArg = '0', w = '900', h = '900', pitch = '0', n = '6'], srv, runall.sh script (+5 more)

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
Cohesion: 0.08
Nodes (42): applyText(), logText(), abList(), aboutView(), ago(), checkNow(), checkUpdate(), copyText() (+34 more)

### Community 36 - "Icon"
Cohesion: 0.14
Nodes (5): Bar, Icon, View.OnLayoutChangeListener, android.view.ViewOutlineProvider, Slider

### Community 37 - "build.mjs"
Cohesion: 0.25
Nodes (7): best, ch, from, list, ORDER, out, rank()

### Community 38 - "android"
Cohesion: 0.33
Nodes (6): env, needs, runs-on, APP_BUILD, APP_VERSION, android

### Community 39 - "DownloadService"
Cohesion: 0.21
Nodes (3): DownloadService, Job, Listener

### Community 40 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.19
Nodes (12): { app, shell }, buildOf(), download(), fetchUpdate(), find(), fs, getJson(), https (+4 more)

### Community 41 - "livetv.js"
Cohesion: 0.11
Nodes (30): catSel, panes, preloadWarm(), isSportCh(), fillTitles(), warmTitles(), current(), loadArt() (+22 more)

### Community 42 - "netdiag.js"
Cohesion: 0.33
Nodes (4): diagnose(), dns, net, tcp()

### Community 43 - "jobs"
Cohesion: 0.33
Nodes (6): jobs, version, build, label, outputs, runs-on

### Community 44 - "env"
Cohesion: 0.17
Nodes (12): GH_TOKEN, KEYSTORE_B64, KEYSTORE_PASSWORD, LABEL, VERSION, VERSION_LABEL, VITE_BUILD, VITE_PROXY_URL (+4 more)

### Community 45 - "État du projet (au 5 décembre 2026)"
Cohesion: 0.09
Nodes (22): 10 déc. 2026 : synchronisation réactivée, 14 déc. 2026 (soir) : aperçu des chaînes, 22 déc. : démo réelle, audit navigation, ouverture épurée, 22 déc. (suite) : tests par support, irritants, aperçu au doigt, 24 déc. 2026 : ménage du dépôt (rien de visible), 24 déc. 2026 : pages Télécharger et installation Mac refaites, 27 déc. 2026 : APK Android allégé (bibliothèques natives compressées), 28 déc. 2026 (matin) : remplissage continu, « Passer l'intro » retiré (+14 more)

### Community 46 - "features.test.js"
Cohesion: 0.33
Nodes (12): 27 déc. 2026 : améliorations issues de l'audit par personas, httpCause(), login(), whyNot(), checkAccount(), busyLine(), day(), infoLine() (+4 more)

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

### Community 52 - "playback.js"
Cohesion: 0.18
Nodes (24): 28 déc. 2026 : avancement des épisodes, epPct(), epRec(), epResume(), keysOf(), markEp(), playNative(), channelDigit() (+16 more)

### Community 53 - "steps"
Cohesion: 0.09
Nodes (21): env, runs-on, steps, CF_ACCOUNT, CF_TOKEN, jobs, deploy, name (+13 more)

### Community 54 - "screens.js"
Cohesion: 0.28
Nodes (14): calm(), closeAudio(), fillNotes(), holdHome(), leaver(), mount(), node(), prepareAudio() (+6 more)

### Community 55 - "boot"
Cohesion: 0.28
Nodes (9): 30 déc. 2026 : téléchargements hors connexion (Android téléphone et tablette), boot(), firstFrame(), markCat(), offlineBoot(), refreshCatalog(), shell(), seasonButton() (+1 more)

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

### Community 67 - "telechargement-test.yml"
Cohesion: 0.10
Nodes (19): concurrency, env, runs-on, steps, timeout-minutes, IPTV_PASS, IPTV_URL, IPTV_USER (+11 more)

### Community 68 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.18
Nodes (11): alpha_bbox(), app_mark(), banner(), canvas(), free_icon(), Hero, over(), shadow_layer() (+3 more)

### Community 69 - "env"
Cohesion: 0.15
Nodes (17): steps, ESSAI, GH_TOKEN, TAG, VITE_PROXY_URL, VITE_SYNC_URL, VITE_TMDB_KEY, steps (+9 more)

### Community 71 - "desktop/downloads.js"
Cohesion: 0.15
Nodes (14): fetchPart(), FINAL, fs, http, https, path, pump(), remove() (+6 more)

### Community 72 - "steps"
Cohesion: 0.17
Nodes (17): steps, GH_TOKEN, VITE_PROXY_URL, VITE_SYNC_URL, VITE_TMDB_KEY, steps, steps, continue-on-error (+9 more)

### Community 73 - "reprise.mjs"
Cohesion: 0.14
Nodes (12): acct, cases, data, { _electron }, exe, film, FILMS, frame (+4 more)

### Community 74 - "groupLive"
Cohesion: 0.25
Nodes (10): Performance et cache (3 déc.), fillLogos(), index(), baseName(), cleanName(), groupLive(), idCmp(), liveKey() (+2 more)

### Community 75 - "gradlew script"
Cohesion: 0.13
Nodes (12): concurrency, cancel-in-progress, group, jobs, name, on, push, workflow_dispatch (+4 more)

### Community 76 - "sportRows"
Cohesion: 0.19
Nodes (12): 23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé, group(), loadCatalog(), loadM3u(), parseM3u(), groupMovies(), groupSeries(), isSeparator() (+4 more)

### Community 77 - "Lot « Direct, séries, réglages » (3 déc.)"
Cohesion: 0.24
Nodes (22): byAdded(), creditLookup(), top(), titleOf2(), createIndex(), allItems(), index(), indexReady() (+14 more)

### Community 79 - "$"
Cohesion: 0.15
Nodes (41): 27 déc. 2026 : Réglages épurés et aperçu des sous-titres, 29 déc. 2026 (nuit) : audit de toute l'app en mode TV, Tennis, catBar(), failView(), isLink(), loginView(), pickCat(), chooseSheet() (+33 more)

### Community 80 - "notes-neutres.yml"
Cohesion: 0.13
Nodes (14): runs-on, steps, GH_TOKEN, jobs, clean, name, on, push (+6 more)

### Community 81 - "mac-lecture.cjs"
Cohesion: 0.13
Nodes (13): data, details(), { execFileSync }, file, fin(), fs, http, journal (+5 more)

### Community 82 - "worker-sync/sync.js"
Cohesion: 0.67
Nodes (3): CORS, fetch(), reply()

### Community 84 - "features.test.js"
Cohesion: 0.30
Nodes (18): addProfile(), clean(), currentProfile(), dropProfile(), isMain(), nameError(), OWN, profiles() (+10 more)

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
Cohesion: 0.14
Nodes (13): create, FILM, reply(), api(), build(), cat(), ff(), MOVIES (+5 more)

### Community 90 - "sportdata.js"
Cohesion: 0.06
Nodes (60): 29 déc. 2026 (soir) : espace Sport plus clair, 29 décembre (20 h 40) : grands rendez-vous français, aged(), ALIAS, bare(), CC_RANK, channelIndex(), COMPS (+52 more)

### Community 91 - "heroui.js"
Cohesion: 0.17
Nodes (25): Lecteur (Android / TV / Windows), maybeQuiet(), quiet(), seriesInfo(), vodInfo(), nextEpisode(), episodeThumbs(), bindHeroSwipe() (+17 more)

### Community 92 - "store.js"
Cohesion: 0.10
Nodes (29): EYE, ICONS, tabIcon(), TI, account, defaults, get(), kv (+21 more)

### Community 93 - "jobs"
Cohesion: 0.22
Nodes (9): jobs, web, windows, name, runs-on, timeout-minutes, name, runs-on (+1 more)

### Community 94 - "downloadsui.js"
Cohesion: 0.08
Nodes (66): dlBadge(), again(), all(), amend(), busy(), canDownload, freeSpace(), get() (+58 more)

### Community 95 - "ajout"
Cohesion: 0.18
Nodes (10): if, needs, permissions, runs-on, concurrency, group, ajout, name (+2 more)

### Community 96 - "on"
Cohesion: 0.18
Nodes (11): on, push, schedule, workflow_dispatch, workflow_run, branches, paths, cron (+3 more)

### Community 97 - "ref_node_fs"
Cohesion: 0.13
Nodes (9): adb(), bad, connect(), KEYS, waiting, { chromium }, server, SIZES0 (+1 more)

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

### Community 105 - "screens.js"
Cohesion: 0.14
Nodes (33): Lot « Direct, séries, réglages » (3 déc.), brandRows(), BRANDS, capLive(), casing(), ccMem, ccOf(), chBase() (+25 more)

### Community 106 - "with"
Cohesion: 0.08
Nodes (24): X, env, if, name, run, uses, with, working-directory (+16 more)

### Community 107 - "NativePlayerPlugin"
Cohesion: 0.22
Nodes (4): NativePlayerPlugin, 27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows), Écrans de démarrage, installation, mise à jour (3 déc.), onNativeProgress()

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

### Community 114 - "core.test.js"
Cohesion: 0.29
Nodes (7): publish, permissions, contents, if, needs, permissions, runs-on

### Community 118 - "log"
Cohesion: 0.14
Nodes (7): proxied, lines, log(), mask(), save(), createPlayer(), api

### Community 119 - "État du projet (au 23 décembre 2026)"
Cohesion: 0.33
Nodes (5): Backlog (à faire plus tard, proprement), Outils installés pour économiser des jetons, Règles et pièges à retenir, À faire / idées, État du projet (au 23 décembre 2026)

### Community 121 - "playerpanels.js"
Cohesion: 0.17
Nodes (24): first(), keyOf(), loadMarks(), marksOf(), mem, pack(), parse(), sec() (+16 more)

### Community 122 - "tvtab.js"
Cohesion: 0.18
Nodes (30): eventInfo(), downloading(), hm(), epgAlts(), playerOpen(), ago(), applySnap(), armPreview() (+22 more)

### Community 123 - "gradlew script"
Cohesion: 0.15
Nodes (12): jobs, telechargement, name, on, push, workflow_dispatch, permissions, contents (+4 more)

### Community 124 - "pumpkin.js"
Cohesion: 0.25
Nodes (5): Reprise de session (5 déc. 2026, nuit) — à lire en premier, cnSprites, loading, markUrl, probeVideo()

### Community 125 - "demovod.js"
Cohesion: 0.48
Nodes (6): demoEpisodes(), demoVod(), img(), MOVIES, SHOWS, url()

### Community 126 - "sport.test.js"
Cohesion: 0.11
Nodes (19): bigEvent(), EVENTS, plain(), clockOf(), compOf(), parseEvents(), at(), ev() (+11 more)

### Community 128 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.33
Nodes (5): Nom et design (3 déc.), logoMark(), Ce que fabrique `build_brand.py`, Potimarron : rendu 3D, animation et logos, Refaire les images après un changement (couleur, forme, éclairage dans `scene.html`)

### Community 129 - "touchui.js"
Cohesion: 0.18
Nodes (38): streamUrl(), zap(), $, fmt(), canReplay(), liveRange(), lv, lvLag() (+30 more)

### Community 130 - "discover.js"
Cohesion: 0.46
Nodes (6): lastSeen(), ref(), refreshDiscover(), nice(), trending(), matchTrend()

### Community 131 - "showTab"
Cohesion: 0.48
Nodes (7): dropPane(), goHome(), setCat(), showTab(), closePlayer(), goBack(), resetTv()

### Community 132 - "h"
Cohesion: 0.10
Nodes (42): 22 déc. (suite) : la suite après la lecture, app, actorView(), backToCard(), byRating(), chooseSeason(), episodesOf(), fillDetails() (+34 more)

### Community 134 - "Où on en est"
Cohesion: 0.50
Nodes (5): Où on en est, field(), verField(), loadRuns(), parseRuns()

### Community 136 - "Potimarron TV : consignes pour Claude"
Cohesion: 0.22
Nodes (7): UpdatePlugin, graphify, Potimarron TV : consignes pour Claude, Règles, Structure, Vérifier, Économiser les jetons

### Community 137 - "core.test.js"
Cohesion: 0.70
Nodes (3): parseAccount(), replayUrl(), serverStamp()

## Knowledge Gaps
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `État du projet (au 5 décembre 2026)` connect `État du projet (au 5 décembre 2026)` to `potimarron.lua`, `epg.js`, `PlayerActivity`, `api.js`, `tmdb.js`, `tvpage.js`, `app.js`, `mpv.js`, `main.js`, `package.json`, `app.js`, `livetv.js`, `features.test.js`, `playback.js`, `screens.js`, `boot`, `groupLive`, `sportRows`, `$`, `PlayerActivity`, `sportdata.js`, `heroui.js`, `screens.js`, `NativePlayerPlugin`, `pumpkin.js`, `Potimarron : rendu 3D, animation et logos`, `showTab`, `h`, `Où on en est`, `VlcPlayerActivity`?**
  _High betweenness centrality (0.205) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `PlayerActivity` (e.g. with `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé` and `27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows)`) actually correct?**
  _`PlayerActivity` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Should `potimarron.lua` be split into smaller, more focused modules?**
  _Cohesion score 0.052966322594098635 - nodes in this community are weakly interconnected._
- **Why does `Lot « Direct, séries, réglages » (3 déc.)` connect `screens.js` to `potimarron.lua`, `epg.js`, `PlayerActivity`, `tmdb.js`, `app.js`, `nav.js`, `package.json`, `app.js`, `livetv.js`, `État du projet (au 5 décembre 2026)`, `playback.js`, `screens.js`, `boot`, `groupLive`, `sportRows`, `Lot « Direct, séries, réglages » (3 déc.)`, `$`, `PlayerActivity`, `heroui.js`, `ref_node_fs`, `MainActivity.java`, `NativePlayerPlugin`, `playerpanels.js`, `android.view.MotionEvent`, `Potimarron : rendu 3D, animation et logos`, `touchui.js`, `discover.js`, `showTab`, `h`, `VlcPlayerActivity`?**
  _High betweenness centrality (0.141) - this node is a cross-community bridge._
- **Are the 148 inferred relationships involving `Lot « Direct, séries, réglages » (3 déc.)` (e.g. with `.immersive()` and `NativePlayerPlugin`) actually correct?**
  _`Lot « Direct, séries, réglages » (3 déc.)` has 148 INFERRED edges - model-reasoned connections that need verification._
- **Should `epg.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08636977058029689 - nodes in this community are weakly interconnected._
- **Why does `PlayerActivity` connect `PlayerActivity` to `PlayerActivity.java`, `Icon`, `État du projet (au 5 décembre 2026)`, `VlcPlayer`, `sportRows`, `PlayerActivity`, `heroui.js`, `MainActivity.java`, `screens.js`, `NativePlayerPlugin`, `.onStart`, `Pick`, `android.view.MotionEvent`, `android.view.ScaleGestureDetector`, `Où on en est`, `VlcPlayerActivity`?**
  _High betweenness centrality (0.128) - this node is a cross-community bridge._