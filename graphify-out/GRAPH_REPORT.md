# Graph Report - IPTV_MAX_HOMEMADE  (2027-01-01)

## Corpus Check
- 200 files · ~334,277 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .xml 9, .woff2 9, (none) 5)

## Summary
- 3522 nodes · 9324 edges · 165 communities (135 shown, 30 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 524 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `adfefb87`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- potimarron.lua
- teams.js
- PlayerActivity.java
- .dp
- api.js
- tmdb.js
- download.mjs
- with
- quality.js
- detailui.js
- banner
- pages.yml
- steps
- testbed/android.mjs
- rows.js
- tvpage.js
- rows.js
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
- UpdatePlugin.java
- build
- steps
- .resize
- settingsui.js
- android.content.Context
- playback.js
- android
- DownloadService
- Potimarron : rendu 3D, animation et logos
- app.js
- netdiag.js
- Frames
- env
- État du projet (au 5 décembre 2026)
- FrameGrabber.java
- models.py
- updates
- with
- Remote
- lecteur
- preview.js
- steps
- src/sync.js
- touchui.js
- pumpkin/package.json
- tv_preview.sh
- groupLive
- fetch
- .claude/CLAUDE.md
- telechargement-test.yml
- livetv.js
- env
- VlcPlayer
- desktop/downloads.js
- steps
- reprise.mjs
- screens.js
- rows.js
- downloads.test.js
- channels.js
- e2e/README.md
- Lot « Direct, séries, réglages » (3 déc.)
- notes-neutres.yml
- mac-lecture.cjs
- worker-sync/sync.js
- heroui.js
- banc-essai.yml
- film_test.sh
- android
- ordinateur.mjs
- steps
- server.mjs
- sportdata.js
- PairPlugin
- publish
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
- athletes.js
- log
- with
- epg.js
- mac
- relance
- .__init__
- release.yml
- mac
- Player.Listener
- with
- appareils3d/README.md
- env
- com.getcapacitor.PluginCall
- downloads.test.js
- with
- android-connexion.mjs
- logos/build.mjs
- play
- MiniPlayer.java
- gradlew script
- sport.test.js
- PlayerActivity
- sportRows
- build_brand.py
- studios/build.mjs
- profilesui.js
- FrameSource
- release_notes.py
- with
- bg4k/README.md
- Device
- Pick
- with
- telechargement-banc.yml
- native.js
- pumpkin.js
- bande-annonce.mjs
- lecture
- features.test.js
- format.js
- Potimarron : rendu 3D, animation et logos
- introdb.js
- mini.js
- matchinfo.js
- scanGuide
- dependencies
- État du projet (au 23 décembre 2026)
- core.test.js
- api
- steps
- steps
- @capacitor/core
- scripts
- icons.js
- .loadStill
- windows
- jobs
- .getOutline
- VlcPlayerActivity

## God Nodes (most connected - your core abstractions)
1. `PlayerActivity` - 177 edges
2. `$` - 123 edges
3. `h()` - 97 edges
4. `focus()` - 77 edges
5. `open()` - 75 edges
6. `esc()` - 68 edges
7. `norm()` - 52 edges
8. `sportRows()` - 48 edges
9. `current()` - 47 edges
10. `playOnDevice()` - 45 edges

## Surprising Connections (you probably didn't know these)
- `Nom et design (3 déc.)` --references--> `logoMark()`  [INFERRED]
  docs/HISTORIQUE.md → src/screens.js
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `swBuild()`  [INFERRED]
  docs/HISTORIQUE.md → vite.config.js
- `14 déc. 2026 (soir) : aperçu des chaînes` --references--> `liveNow()`  [INFERRED]
  docs/HISTORIQUE.md → src/livetv.js
- `27 déc. 2026 : Réglages épurés et aperçu des sous-titres` --references--> `subPreview()`  [INFERRED]
  docs/HISTORIQUE.md → src/settingsui.js
- `28 déc. 2026 (matin) : remplissage continu, « Passer l'intro » retiré` --references--> `intro_due()`  [INFERRED]
  docs/HISTORIQUE.md → desktop/mpv-ui/potimarron.lua

## Import Cycles
- 2-file cycle: `src/app.js -> src/detailui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/profilesui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/tvtab.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/settingsui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/playback.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/discover.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/downloadsui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/heroui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/livetv.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/rows.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/studios.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/ui.js -> src/app.js`
- 2-file cycle: `src/detailui.js -> src/heroui.js -> src/detailui.js`
- 2-file cycle: `src/detailui.js -> src/rows.js -> src/detailui.js`
- 2-file cycle: `src/heroui.js -> src/rows.js -> src/heroui.js`
- 2-file cycle: `src/livetv.js -> src/playback.js -> src/livetv.js`
- 2-file cycle: `src/livetv.js -> src/rows.js -> src/livetv.js`
- 2-file cycle: `src/playback.js -> src/preview.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/playerpanels.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/touchui.js -> src/playback.js`

## Communities (165 total, 30 thin omitted)

### Community 0 - "potimarron.lua"
Cohesion: 0.05
Nodes (135): a2(), activity(), add_volume(), av_apply(), av_options(), behind(), behind_s(), best_sub() (+127 more)

### Community 1 - "teams.js"
Cohesion: 0.18
Nodes (18): idbSet(), save(), SPORTS, athletes(), isAthlete(), isFav(), isTeam(), LEAGUES (+10 more)

### Community 3 - "PlayerActivity.java"
Cohesion: 0.04
Nodes (3): MainActivity, BridgeWebChromeClient, DefaultRenderersFactory

### Community 5 - "api.js"
Cohesion: 0.10
Nodes (33): 29 décembre (suite) : gros matchs, épisodes, démarrage, base(), bgQ, bgRun(), call(), decEpg(), defaultProxy(), DEMO_M3U (+25 more)

### Community 6 - "tmdb.js"
Cohesion: 0.08
Nodes (52): kept(), AFTER_DET, bound(), cache, cap1(), collection(), collMem, DEF (+44 more)

### Community 7 - "download.mjs"
Cohesion: 0.17
Nodes (18): adb(), connect(), consoleLines, diag(), ev(), front(), home(), inPlayer() (+10 more)

### Community 8 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 9 - "quality.js"
Cohesion: 0.08
Nodes (40): Performance et cache (3 déc.), ALIAS, aliases(), AUDIO_TAGS, BARE_RE, bestTitle(), BKP_RE, catsOf() (+32 more)

### Community 10 - "detailui.js"
Cohesion: 0.08
Nodes (79): 22 déc. (suite) : la suite après la lecture, catBar(), pickCat(), pickSort(), actorView(), askVersion(), backToCard(), chooseSeason() (+71 more)

### Community 11 - "banner"
Cohesion: 0.19
Nodes (9): alpha_bbox(), app_mark(), banner(), canvas(), free_icon(), Hero, shadow_layer(), to_f() (+1 more)

### Community 12 - "pages.yml"
Cohesion: 0.06
Nodes (36): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+28 more)

### Community 13 - "steps"
Cohesion: 0.13
Nodes (14): runs-on, steps, jobs, check, name, on, pull_request, push (+6 more)

### Community 14 - "testbed/android.mjs"
Cohesion: 0.25
Nodes (35): adb(), aheadShots(), alive(), attach(), connect(), consoleLines, diag(), endShots() (+27 more)

### Community 15 - "rows.js"
Cohesion: 0.43
Nodes (6): finish(), load(), { nativeImage, net }, sources, still(), vivid()

### Community 16 - "tvpage.js"
Cohesion: 0.12
Nodes (39): isLive(), isSoon(), langOf(), nickName(), US, chanName(), clock(), crest() (+31 more)

### Community 17 - "rows.js"
Cohesion: 0.15
Nodes (36): 29-30 décembre (nuit) : onglet TV refait, quatre vues, 30 déc. 2026 : moins d'appels au serveur du fournisseur, 30 déc. 2026 : onglet TV adapté à chaque support, preloadWarm(), eventInfo(), current(), hm(), bindSwipe() (+28 more)

### Community 18 - "nav.js"
Cohesion: 0.10
Nodes (38): 29 déc. 2026 (nuit) : audit de toute l'app en mode TV, Tennis, ahead(), centerX(), closestX(), endGlide(), gapTo(), gcRef(), glide() (+30 more)

### Community 19 - "e2e/android.mjs"
Cohesion: 0.17
Nodes (15): adb(), bad, connect(), KEYS, waiting, click(), count(), report() (+7 more)

### Community 20 - "steps"
Cohesion: 0.10
Nodes (20): env, runs-on, steps, CF_TOKEN, jobs, deploy, name, on (+12 more)

### Community 21 - "droplets.py"
Cohesion: 0.16
Nodes (11): camera(), glow(), bbox(), compose(), _camera(), paint(), _patch(), project() (+3 more)

### Community 22 - "Notes des versions avant neutralisation (27/12/2026)"
Cohesion: 0.01
Nodes (201): Notes des versions avant neutralisation (27/12/2026), v0.1.129 (2026-12-03), v0.1.130 (2026-12-03), v0.1.131 (2026-12-03), v0.1.132 (2026-12-03), v0.1.133 (2026-12-03), v0.1.134 (2026-12-03), v0.1.135 (2026-12-03) (+193 more)

### Community 23 - "maj-windows.yml"
Cohesion: 0.07
Nodes (27): run, default, description, DEPUIS, GH_TOKEN, depuis, jobs, maj (+19 more)

### Community 24 - "mpv.js"
Cohesion: 0.15
Nodes (18): args(), connect(), crypto, fetchEpg(), fs, LANGS, languages(), linuxEnv() (+10 more)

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
Cohesion: 0.15
Nodes (16): devDependencies, @capacitor/cli@^7.6.11, jsdom@^25.0.1, terser@5.36.0, vite@5.4.11, @vitejs/plugin-legacy@5.4.3, vitest@^2.1.9, name (+8 more)

### Community 30 - "render.js"
Cohesion: 0.11
Nodes (13): { chromium }, fs, http, MIME, path, [prefix, part = 'all', yawsArg = '0', w = '900', h = '900', pitch = '0', n = '6'], srv, runall.sh script (+5 more)

### Community 31 - "UpdatePlugin.java"
Cohesion: 0.12
Nodes (7): UpdatePlugin, graphify, Potimarron TV : consignes pour Claude, Règles, Structure, Vérifier, Économiser les jetons

### Community 32 - "build"
Cohesion: 0.07
Nodes (30): artifactName, build, appId, appImage, dmg, extraResources, files, linux (+22 more)

### Community 33 - "steps"
Cohesion: 0.23
Nodes (13): steps, steps, continue-on-error, id, if, name, run, shell (+5 more)

### Community 35 - "settingsui.js"
Cohesion: 0.06
Nodes (57): applyMenu(), applyText(), landscapeWide(), clear(), clear(), logText(), isNative, isPhone (+49 more)

### Community 36 - "android.content.Context"
Cohesion: 0.09
Nodes (4): Bar, Icon, Slider, TvMode

### Community 37 - "playback.js"
Cohesion: 0.16
Nodes (34): 27 déc. 2026 : améliorations issues de l'audit par personas, streamUrl(), zap(), pushRecent(), miniBack(), channelDigit(), channelTitle(), chosen() (+26 more)

### Community 38 - "android"
Cohesion: 0.33
Nodes (6): env, needs, runs-on, APP_BUILD, APP_VERSION, android

### Community 39 - "DownloadService"
Cohesion: 0.15
Nodes (3): DownloadService, Job, Listener

### Community 40 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.16
Nodes (12): { app, shell }, buildOf(), download(), fetchUpdate(), find(), fs, getJson(), https (+4 more)

### Community 41 - "app.js"
Cohesion: 0.08
Nodes (68): 30 déc. (20 h 30) : connexion sur TV, Où on en est, boot(), catAt(), catSig(), ckey(), clearCat(), demoAsked (+60 more)

### Community 42 - "netdiag.js"
Cohesion: 0.33
Nodes (4): diagnose(), dns, net, tcp()

### Community 43 - "Frames"
Cohesion: 0.12
Nodes (3): Frames, Listener, Frames.Listener

### Community 44 - "env"
Cohesion: 0.17
Nodes (12): GH_TOKEN, KEYSTORE_B64, KEYSTORE_PASSWORD, LABEL, VERSION, VERSION_LABEL, VITE_BUILD, VITE_PROXY_URL (+4 more)

### Community 45 - "État du projet (au 5 décembre 2026)"
Cohesion: 0.06
Nodes (32): 10 déc. 2026 : synchronisation réactivée, 14 déc. 2026 (soir) : aperçu des chaînes, 22 déc. : démo réelle, audit navigation, ouverture épurée, 22 déc. (suite) : tests par support, irritants, aperçu au doigt, 24 déc. 2026 : ménage du dépôt (rien de visible), 24 déc. 2026 : pages Télécharger et installation Mac refaites, 27 déc. 2026 : APK Android allégé (bibliothèques natives compressées), 27 déc. 2026 : Réglages épurés et aperçu des sous-titres (+24 more)

### Community 48 - "updates"
Cohesion: 0.25
Nodes (7): interval, updates, directory, open-pull-requests-limit, package-ecosystem, schedule, version

### Community 49 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 51 - "lecteur"
Cohesion: 0.11
Nodes (18): GH_TOKEN, jobs, lecteur, runs-on, steps, strategy, timeout-minutes, os (+10 more)

### Community 52 - "preview.js"
Cohesion: 0.34
Nodes (13): loadArt(), liveNow(), playerOpen(), ago(), applySnap(), armPreview(), keep(), snapOf() (+5 more)

### Community 53 - "steps"
Cohesion: 0.09
Nodes (21): env, runs-on, steps, CF_ACCOUNT, CF_TOKEN, jobs, deploy, name (+13 more)

### Community 54 - "src/sync.js"
Cohesion: 0.21
Nodes (17): base(), digest(), enabled(), KINDS, mergeDead(), mergeEps(), mergeMaps(), newest() (+9 more)

### Community 55 - "touchui.js"
Cohesion: 0.24
Nodes (25): fmt(), canReplay(), liveRange(), lv, lvLag(), lvWall(), lvWindow(), nowSec() (+17 more)

### Community 56 - "pumpkin/package.json"
Cohesion: 0.40
Nodes (4): description, name, private, type

### Community 57 - "tv_preview.sh"
Cohesion: 0.90
Nodes (4): key(), pistes(), tv_preview.sh script, shot()

### Community 58 - "groupLive"
Cohesion: 0.14
Nodes (20): 23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé, group(), loadCatalog(), loadM3u(), parseM3u(), fillLogos(), index(), baseName() (+12 more)

### Community 59 - "fetch"
Cohesion: 0.67
Nodes (3): CORS, fetch(), text()

### Community 67 - "telechargement-test.yml"
Cohesion: 0.10
Nodes (19): concurrency, env, runs-on, steps, timeout-minutes, IPTV_PASS, IPTV_URL, IPTV_USER (+11 more)

### Community 68 - "livetv.js"
Cohesion: 0.14
Nodes (23): catSel, chName(), cleanCat(), homeRowInit(), launch(), publishHome(), findChannels(), keyOf() (+15 more)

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
Cohesion: 0.33
Nodes (12): calm(), closeAudio(), holdHome(), leaver(), mount(), node(), prepareAudio(), progressUI() (+4 more)

### Community 75 - "rows.js"
Cohesion: 0.07
Nodes (55): 28 déc. 2026 : avancement des épisodes, app, panes, sortSel, discoverRows(), found(), lastSeen(), ref() (+47 more)

### Community 76 - "downloads.test.js"
Cohesion: 0.22
Nodes (10): api(), calls, cats(), epg(), live, now(), server, sport (+2 more)

### Community 77 - "channels.js"
Cohesion: 0.15
Nodes (23): brandRows(), BRANDS, capLive(), casing(), ccMem, ccOf(), chBase(), CLASSIC (+15 more)

### Community 79 - "Lot « Direct, séries, réglages » (3 déc.)"
Cohesion: 0.11
Nodes (48): 30 déc. (15 h 50) : notes de version dans l'app, Lot « Direct, séries, réglages » (3 déc.), buildCatalogPane(), byAdded(), byRating(), creditLookup(), fillTitles(), matchCredits() (+40 more)

### Community 80 - "notes-neutres.yml"
Cohesion: 0.13
Nodes (14): runs-on, steps, GH_TOKEN, jobs, clean, name, on, push (+6 more)

### Community 81 - "mac-lecture.cjs"
Cohesion: 0.13
Nodes (14): mpvBin(), data, details(), { execFileSync }, file, fin(), fs, http (+6 more)

### Community 82 - "worker-sync/sync.js"
Cohesion: 0.67
Nodes (3): CORS, fetch(), reply()

### Community 83 - "heroui.js"
Cohesion: 0.16
Nodes (24): fStore(), keepClear(), keepGet(), keepSet(), openF(), ask(), FRESH, full() (+16 more)

### Community 84 - "banc-essai.yml"
Cohesion: 0.15
Nodes (12): concurrency, cancel-in-progress, group, jobs, name, on, push, workflow_dispatch (+4 more)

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
Cohesion: 0.26
Nodes (12): api(), build(), cat(), CHANNELS, ff(), MOVIES, now(), send() (+4 more)

### Community 90 - "sportdata.js"
Cohesion: 0.08
Nodes (45): 29 décembre (20 h 40) : grands rendez-vous français, ALIAS, athleteShows(), bare(), CC_RANK, COMPS, covers(), CP (+37 more)

### Community 92 - "publish"
Cohesion: 0.29
Nodes (7): publish, permissions, contents, if, needs, permissions, runs-on

### Community 93 - "jobs"
Cohesion: 0.22
Nodes (9): jobs, web, windows, name, runs-on, timeout-minutes, name, runs-on (+1 more)

### Community 94 - "downloadsui.js"
Cohesion: 0.06
Nodes (84): 30 déc. 2026 : téléchargements hors connexion (Android téléphone et tablette), 30 déc. (après-midi) : Mo reçus sur le total, dlBadge(), downloadsOnly(), estimate(), fileSize(), keep(), known() (+76 more)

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

### Community 104 - "athletes.js"
Cohesion: 0.24
Nodes (15): cap(), findAthletes(), get(), kindOf(), memo, params(), parseAthletes(), rank() (+7 more)

### Community 105 - "log"
Cohesion: 0.24
Nodes (6): proxied, lines, log(), mask(), save(), createPlayer()

### Community 106 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 107 - "epg.js"
Cohesion: 0.31
Nodes (9): busy, fresh(), get(), keyOf(), open(), peek(), save(), store (+1 more)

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
Cohesion: 0.12
Nodes (4): DownloadPlugin, HomeRowPlugin, NativePlayerPlugin, Écrans de démarrage, installation, mise à jour (3 déc.)

### Community 118 - "downloads.test.js"
Cohesion: 0.10
Nodes (10): create, FILM, { chromium }, server, SIZES0, bad, { _electron }, exe (+2 more)

### Community 119 - "with"
Cohesion: 0.05
Nodes (45): name, runs-on, steps, strategy, timeout-minutes, CHANNEL, arch, profile (+37 more)

### Community 120 - "android-connexion.mjs"
Cohesion: 0.21
Nodes (12): adb(), body, connect(), ev(), fails, key(), sh(), shot() (+4 more)

### Community 121 - "logos/build.mjs"
Cohesion: 0.25
Nodes (7): best, ch, from, list, ORDER, out, rank()

### Community 123 - "play"
Cohesion: 0.17
Nodes (19): usable(), closePlayer(), play(), saveProgress(), introSeeked(), onTime(), skipIntro(), updateIntro() (+11 more)

### Community 124 - "MiniPlayer.java"
Cohesion: 0.05
Nodes (5): Ahead, Player.Listener, MiniPlayer, ViewOutlineProvider, Lecteur (Android / TV / Windows)

### Community 125 - "gradlew script"
Cohesion: 0.14
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, workflow_dispatch, permissions (+3 more)

### Community 126 - "sport.test.js"
Cohesion: 0.10
Nodes (21): bigEvent(), EVENTS, plain(), clockOf(), compOf(), isBig(), parseEvents(), parseRuns() (+13 more)

### Community 127 - "PlayerActivity"
Cohesion: 0.06
Nodes (3): PlayerActivity, View.OnLayoutChangeListener, GestureDetector.SimpleOnGestureListener

### Community 128 - "sportRows"
Cohesion: 0.19
Nodes (19): idbGet(), aged(), feed(), jobsOf(), loadKept, loadRuns(), matches(), peekMatches() (+11 more)

### Community 129 - "build_brand.py"
Cohesion: 0.16
Nodes (15): android(), circle_mask(), mono_layer(), over(), path(), radial(), rounded_mask(), save_png() (+7 more)

### Community 130 - "studios/build.mjs"
Cohesion: 0.36
Nodes (8): brand(), get(), jobs, logo(), out, pos, root, wait()

### Community 131 - "profilesui.js"
Cohesion: 0.15
Nodes (28): addProfile(), clean(), currentProfile(), dropProfile(), isMain(), nameError(), OWN, profiles() (+20 more)

### Community 134 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 138 - "with"
Cohesion: 0.15
Nodes (13): with, cache, cache-dependency-path, distribution, fetch-depth, fetch-tags, if-no-files-found, java-version (+5 more)

### Community 139 - "telechargement-banc.yml"
Cohesion: 0.15
Nodes (12): jobs, telechargement, name, on, push, workflow_dispatch, permissions, contents (+4 more)

### Community 140 - "native.js"
Cohesion: 0.16
Nodes (17): 27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows), ahead(), room(), spare(), stop(), aheadLoad(), aheadStop(), canForceTv (+9 more)

### Community 141 - "pumpkin.js"
Cohesion: 0.33
Nodes (3): cnSprites, loading, markUrl

### Community 142 - "bande-annonce.mjs"
Cohesion: 0.20
Nodes (6): a, droid, etat(), sleep(), voir(), wait()

### Community 143 - "lecture"
Cohesion: 0.17
Nodes (12): arch, profile, support, target, lecture, name, runs-on, strategy (+4 more)

### Community 144 - "features.test.js"
Cohesion: 0.52
Nodes (6): login(), day(), infoLine(), keepInfo(), readInfo(), trouble()

### Community 145 - "format.js"
Cohesion: 0.11
Nodes (12): vitest, clock(), hours(), GROUP, HEAD, langOf(), SEP, SEPE (+4 more)

### Community 146 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.25
Nodes (7): 29 déc. 2026 (soir) : espace Sport plus clair, Reprise de session (5 déc. 2026, nuit) — à lire en premier, probeVideo(), part(), Ce que fabrique `build_brand.py`, Potimarron : rendu 3D, animation et logos, Refaire les images après un changement (couleur, forme, éclairage dans `scene.html`)

### Community 147 - "introdb.js"
Cohesion: 0.31
Nodes (10): ask(), first(), keyOf(), loadMarks(), marksOf(), mem, pack(), parse() (+2 more)

### Community 148 - "mini.js"
Cohesion: 0.33
Nodes (13): armMini(), enabled(), free(), mark(), miniWanted(), rect(), releaseMini(), same() (+5 more)

### Community 149 - "matchinfo.js"
Cohesion: 0.32
Nodes (7): matchInfo(), mem, num(), parseInfo(), RES, STATS, ESPN

### Community 150 - "scanGuide"
Cohesion: 0.17
Nodes (14): channelIndex(), ctx(), flatten(), guideState(), index(), linkable(), scanGuide(), sig() (+6 more)

### Community 151 - "dependencies"
Cohesion: 0.22
Nodes (9): dependencies, @capacitor/android@^7.6.11, @capacitor/app@^7.1.2, hls.js@1.5.17, mpegts.js@1.7.3, @capacitor/android, @capacitor/app, hls.js (+1 more)

### Community 152 - "État du projet (au 23 décembre 2026)"
Cohesion: 0.33
Nodes (5): Backlog (à faire plus tard, proprement), Outils installés pour économiser des jetons, Règles et pièges à retenir, À faire / idées, État du projet (au 23 décembre 2026)

### Community 153 - "core.test.js"
Cohesion: 0.43
Nodes (5): 30 déc. (matin) : « Serveur injoignable » et téléchargements, connect(), parseAccount(), replayUrl(), serverStamp()

### Community 155 - "steps"
Cohesion: 0.25
Nodes (8): SEUL, steps, env, if, name, run, uses, working-directory

### Community 156 - "steps"
Cohesion: 0.25
Nodes (8): X, env, if, name, run, uses, working-directory, steps

### Community 157 - "@capacitor/core"
Cohesion: 0.29
Nodes (7): @capacitor/core@^7.6.11, qrcode-generator@^2.0.4, @capacitor/core, qrcode-generator, canPair, logo(), pairStart()

### Community 158 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, preview, test

### Community 159 - "icons.js"
Cohesion: 0.40
Nodes (3): EYE, ICONS, TI

### Community 161 - "windows"
Cohesion: 0.33
Nodes (6): MPV_SHA256, MPV_URL, windows, env, needs, runs-on

### Community 162 - "jobs"
Cohesion: 0.33
Nodes (6): jobs, version, build, label, outputs, runs-on

## Knowledge Gaps
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `État du projet (au 5 décembre 2026)` connect `État du projet (au 5 décembre 2026)` to `potimarron.lua`, `.dp`, `api.js`, `tmdb.js`, `quality.js`, `detailui.js`, `testbed/android.mjs`, `tvpage.js`, `rows.js`, `nav.js`, `mpv.js`, `main.js`, `settingsui.js`, `playback.js`, `app.js`, `Frames`, `groupLive`, `livetv.js`, `screens.js`, `rows.js`, `channels.js`, `Lot « Direct, séries, réglages » (3 déc.)`, `sportdata.js`, `downloadsui.js`, `athletes.js`, `com.getcapacitor.PluginCall`, `MiniPlayer.java`, `PlayerActivity`, `sportRows`, `native.js`, `features.test.js`, `Potimarron : rendu 3D, animation et logos`, `core.test.js`, `.loadStill`, `VlcPlayerActivity`?**
  _High betweenness centrality (0.273) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `PlayerActivity` (e.g. with `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé` and `27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows)`) actually correct?**
  _`PlayerActivity` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Should `potimarron.lua` be split into smaller, more focused modules?**
  _Cohesion score 0.05126646403242148 - nodes in this community are weakly interconnected._
- **Why does `PlayerActivity` connect `PlayerActivity` to `PlayerActivity.java`, `.dp`, `.resize`, `android.content.Context`, `app.js`, `Frames`, `État du projet (au 5 décembre 2026)`, `groupLive`, `VlcPlayer`, `Lot « Direct, séries, réglages » (3 déc.)`, `Player.Listener`, `PairPlugin.java`, `MiniPlayer.java`, `Pick`, `native.js`, `.loadStill`, `VlcPlayerActivity`?**
  _High betweenness centrality (0.154) - this node is a cross-community bridge._
- **Are the 92 inferred relationships involving `État du projet (au 5 décembre 2026)` (e.g. with `.reading()` and `NativePlayerPlugin`) actually correct?**
  _`État du projet (au 5 décembre 2026)` has 92 INFERRED edges - model-reasoned connections that need verification._
- **Should `DownloadService.java` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._
- **Why does `Lot « Direct, séries, réglages » (3 déc.)` connect `Lot « Direct, séries, réglages » (3 déc.)` to `potimarron.lua`, `PlayerActivity.java`, `.dp`, `api.js`, `tmdb.js`, `detailui.js`, `rows.js`, `nav.js`, `settingsui.js`, `playback.js`, `app.js`, `Frames`, `État du projet (au 5 décembre 2026)`, `preview.js`, `touchui.js`, `groupLive`, `livetv.js`, `screens.js`, `rows.js`, `channels.js`, `heroui.js`, `sportdata.js`, `com.getcapacitor.PluginCall`, `downloads.test.js`, `play`, `MiniPlayer.java`, `PlayerActivity`, `native.js`, `VlcPlayerActivity`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._