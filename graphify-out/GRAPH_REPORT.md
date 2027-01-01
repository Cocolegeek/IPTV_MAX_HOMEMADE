# Graph Report - IPTV_MAX_HOMEMADE  (2027-01-01)

## Corpus Check
- 200 files · ~335,926 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .xml 9, .woff2 9, (none) 5)

## Summary
- 3518 nodes · 9169 edges · 163 communities (137 shown, 26 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 536 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `053c6e6a`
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
- with
- main.js
- package.json
- render.js
- Potimarron TV : consignes pour Claude
- build
- steps
- h
- settingsui.js
- TvMode.java
- Lot « Direct, séries, réglages » (3 déc.)
- android
- DownloadService
- Potimarron : rendu 3D, animation et logos
- app.js
- netdiag.js
- Frames
- env
- État du projet (au 5 décembre 2026)
- Lot « Direct, séries, réglages » (3 déc.)
- models.py
- updates
- with
- details
- lecteur
- HomeRowPlugin.java
- steps
- TvMode
- pumpkin/package.json
- tv_preview.sh
- groupLive
- fetch
- .claude/CLAUDE.md
- telechargement-test.yml
- sorts.js
- env
- VlcPlayer
- desktop/downloads.js
- steps
- reprise.mjs
- screens.js
- library.js
- downloads.test.js
- groupLive
- e2e/README.md
- src/sync.js
- notes-neutres.yml
- mac-lecture.cjs
- worker-sync/sync.js
- rows.js
- cache.js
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
- norm
- settingsView
- with
- epg.js
- mac
- relance
- .__init__
- release.yml
- mac
- demovod.js
- with
- appareils3d/README.md
- env
- com.getcapacitor.PluginCall
- downloads.test.js
- with
- android-connexion.mjs
- logos/build.mjs
- vitest
- Player.Listener
- MiniPlayer.java
- gradlew script
- sport.test.js
- PlayerActivity
- with
- build_brand.py
- studios/build.mjs
- profilesui.js
- FrameSource
- store.js
- Remote
- bg4k/README.md
- Device
- Pick
- with
- skip.js
- ahead.js
- pumpkin.js
- banc-essai.yml
- telechargement-banc.yml
- sportepg/build.mjs
- format.js
- lecture
- features.test.js
- mini.js
- matchinfo.js
- bande-annonce.mjs
- athletes.js
- État du projet (au 23 décembre 2026)
- core.test.js
- log
- introdb.js
- enrich
- android.view.MotionEvent
- steps
- steps
- tvguide.js
- windows
- jobs

## God Nodes (most connected - your core abstractions)
1. `PlayerActivity` - 179 edges
2. `$` - 123 edges
3. `h()` - 97 edges
4. `focus()` - 77 edges
5. `open()` - 75 edges
6. `esc()` - 68 edges
7. `norm()` - 52 edges
8. `sportRows()` - 48 edges
9. `current()` - 47 edges
10. `playOnDevice()` - 46 edges

## Surprising Connections (you probably didn't know these)
- `Nom et design (3 déc.)` --references--> `logoMark()`  [INFERRED]
  docs/HISTORIQUE.md → src/screens.js
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `swBuild()`  [INFERRED]
  docs/HISTORIQUE.md → vite.config.js
- `14 déc. 2026 (soir) : aperçu des chaînes` --references--> `liveNow()`  [INFERRED]
  docs/HISTORIQUE.md → src/livetv.js
- `28 déc. 2026 (matin) : remplissage continu, « Passer l'intro » retiré` --references--> `intro_due()`  [INFERRED]
  docs/HISTORIQUE.md → desktop/mpv-ui/potimarron.lua
- `29 décembre : préchargement (programmes, matchs, vignettes)` --references--> `getImage()`  [INFERRED]
  docs/HISTORIQUE.md → src/rows.js

## Import Cycles
- 2-file cycle: `src/playback.js -> src/playerpanels.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/preview.js -> src/playback.js`
- 2-file cycle: `src/playback.js -> src/touchui.js -> src/playback.js`
- 2-file cycle: `src/app.js -> src/playback.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/detailui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/profilesui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/heroui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/livetv.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/tvtab.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/settingsui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/discover.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/downloadsui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/rows.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/studios.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/ui.js -> src/app.js`
- 2-file cycle: `src/detailui.js -> src/heroui.js -> src/detailui.js`
- 2-file cycle: `src/detailui.js -> src/rows.js -> src/detailui.js`
- 2-file cycle: `src/endscreen.js -> src/playback.js -> src/endscreen.js`
- 2-file cycle: `src/heroui.js -> src/rows.js -> src/heroui.js`
- 2-file cycle: `src/livetv.js -> src/playback.js -> src/livetv.js`

## Communities (163 total, 26 thin omitted)

### Community 0 - "potimarron.lua"
Cohesion: 0.05
Nodes (135): a2(), activity(), add_volume(), av_apply(), av_options(), behind(), behind_s(), best_sub() (+127 more)

### Community 1 - "teams.js"
Cohesion: 0.19
Nodes (19): frName(), side(), SPORTS, athletes(), favSports(), isAthlete(), isFav(), isTeam() (+11 more)

### Community 4 - ".dp"
Cohesion: 0.16
Nodes (4): View.OnLayoutChangeListener, android.view.ViewOutlineProvider, 28 déc. 2026 : sélection des épisodes, 28 déc. 2026 : vignettes des épisodes dans les lecteurs

### Community 5 - "api.js"
Cohesion: 0.12
Nodes (28): 29 décembre (suite) : gros matchs, épisodes, démarrage, base(), bgQ, bgRun(), call(), decEpg(), defaultProxy(), DEMO_M3U (+20 more)

### Community 6 - "tmdb.js"
Cohesion: 0.10
Nodes (24): AFTER_DET, byDate(), cache, cap1(), collMem, DEF, detailMem, flush() (+16 more)

### Community 7 - "download.mjs"
Cohesion: 0.17
Nodes (18): adb(), connect(), consoleLines, diag(), ev(), front(), home(), inPlayer() (+10 more)

### Community 8 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 9 - "quality.js"
Cohesion: 0.08
Nodes (38): ALIAS, aliases(), AUDIO_TAGS, BARE_RE, bestTitle(), BKP_RE, catsOf(), compact() (+30 more)

### Community 10 - "detailui.js"
Cohesion: 0.08
Nodes (56): 22 déc. (suite) : la suite après la lecture, app, actorView(), askVersion(), backToCard(), byRating(), episodesOf(), fillDetails() (+48 more)

### Community 11 - "banner"
Cohesion: 0.18
Nodes (10): alpha_bbox(), app_mark(), banner(), canvas(), free_icon(), Hero, over(), shadow_layer() (+2 more)

### Community 12 - "pages.yml"
Cohesion: 0.06
Nodes (36): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+28 more)

### Community 13 - "steps"
Cohesion: 0.13
Nodes (14): runs-on, steps, jobs, check, name, on, pull_request, push (+6 more)

### Community 14 - "testbed/android.mjs"
Cohesion: 0.25
Nodes (36): adb(), aheadRoom(), aheadShots(), alive(), attach(), connect(), consoleLines, diag() (+28 more)

### Community 15 - "rows.js"
Cohesion: 0.43
Nodes (6): finish(), load(), { nativeImage, net }, sources, still(), vivid()

### Community 16 - "tvpage.js"
Cohesion: 0.11
Nodes (46): isBig(), isLive(), isSoon(), langOf(), tennisShows(), tennisTies(), busyPlaying(), chanName() (+38 more)

### Community 17 - "tvtab.js"
Cohesion: 0.06
Nodes (91): 30 déc. 2026 : moins d'appels au serveur du fournisseur, catSel, preloadWarm(), brandRows(), BRANDS, capLive(), casing(), ccMem (+83 more)

### Community 18 - "nav.js"
Cohesion: 0.12
Nodes (35): 29 déc. 2026 (nuit) : audit de toute l'app en mode TV, Tennis, ahead(), centerX(), closestX(), endGlide(), gapTo(), gcRef(), glide() (+27 more)

### Community 19 - "e2e/android.mjs"
Cohesion: 0.17
Nodes (15): adb(), bad, connect(), KEYS, waiting, click(), count(), report() (+7 more)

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
Cohesion: 0.14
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
Cohesion: 0.06
Nodes (35): dependencies, @capacitor/android@^7.6.11, @capacitor/app@^7.1.2, @capacitor/core@^7.6.11, hls.js@1.5.17, mpegts.js@1.7.3, qrcode-generator@^2.0.4, devDependencies (+27 more)

### Community 30 - "render.js"
Cohesion: 0.11
Nodes (13): { chromium }, fs, http, MIME, path, [prefix, part = 'all', yawsArg = '0', w = '900', h = '900', pitch = '0', n = '6'], srv, runall.sh script (+5 more)

### Community 31 - "Potimarron TV : consignes pour Claude"
Cohesion: 0.29
Nodes (6): graphify, Potimarron TV : consignes pour Claude, Règles, Structure, Vérifier, Économiser les jetons

### Community 32 - "build"
Cohesion: 0.07
Nodes (30): artifactName, build, appId, appImage, dmg, extraResources, files, linux (+22 more)

### Community 33 - "steps"
Cohesion: 0.23
Nodes (13): steps, steps, continue-on-error, id, if, name, run, shell (+5 more)

### Community 34 - "h"
Cohesion: 0.18
Nodes (32): catBar(), pickCat(), pickSort(), chooseSheet(), closeDetail(), sameCard(), takeOver(), topOf() (+24 more)

### Community 35 - "settingsui.js"
Cohesion: 0.08
Nodes (40): 27 déc. 2026 : version Linux, lecture réelle avant publication, logText(), NOTES, fillNotes(), abList(), aboutView(), ago(), checkNow() (+32 more)

### Community 36 - "TvMode.java"
Cohesion: 0.09
Nodes (3): Bar, Icon, Slider

### Community 37 - "Lot « Direct, séries, réglages » (3 déc.)"
Cohesion: 0.11
Nodes (68): 27 déc. 2026 : améliorations issues de l'audit par personas, goHome(), $, fmt(), canReplay(), liveRange(), lv, lvLag() (+60 more)

### Community 38 - "android"
Cohesion: 0.33
Nodes (6): env, needs, runs-on, APP_BUILD, APP_VERSION, android

### Community 39 - "DownloadService"
Cohesion: 0.18
Nodes (3): DownloadService, Job, Listener

### Community 40 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.18
Nodes (12): { app, shell }, buildOf(), download(), fetchUpdate(), find(), fs, getJson(), https (+4 more)

### Community 41 - "app.js"
Cohesion: 0.07
Nodes (70): 29-30 décembre (nuit) : onglet TV refait, quatre vues, Où on en est, buildCatalogPane(), ckey(), clearCat(), demoAsked, dlButton(), dlDone() (+62 more)

### Community 42 - "netdiag.js"
Cohesion: 0.33
Nodes (4): diagnose(), dns, net, tcp()

### Community 43 - "Frames"
Cohesion: 0.06
Nodes (4): FrameGrabber, Frames, Listener, Frames.Listener

### Community 44 - "env"
Cohesion: 0.17
Nodes (12): GH_TOKEN, KEYSTORE_B64, KEYSTORE_PASSWORD, LABEL, VERSION, VERSION_LABEL, VITE_BUILD, VITE_PROXY_URL (+4 more)

### Community 45 - "État du projet (au 5 décembre 2026)"
Cohesion: 0.05
Nodes (41): 10 déc. 2026 : synchronisation réactivée, 14 déc. 2026 (soir) : aperçu des chaînes, 22 déc. : démo réelle, audit navigation, ouverture épurée, 22 déc. (suite) : tests par support, irritants, aperçu au doigt, 24 déc. 2026 : ménage du dépôt (rien de visible), 24 déc. 2026 : pages Télécharger et installation Mac refaites, 27 déc. 2026 : APK Android allégé (bibliothèques natives compressées), 27 déc. 2026 (soir) : avance maintenue, Échap, fin d'épisode (+33 more)

### Community 46 - "Lot « Direct, séries, réglages » (3 déc.)"
Cohesion: 0.17
Nodes (31): Lot « Direct, séries, réglages » (3 déc.), quickIntro(), byAdded(), chooseSeason(), dropDetails(), top(), onLongOk(), pairBack() (+23 more)

### Community 48 - "updates"
Cohesion: 0.25
Nodes (7): interval, updates, directory, open-pull-requests-limit, package-ecosystem, schedule, version

### Community 49 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 50 - "details"
Cohesion: 0.25
Nodes (16): bestTrailer(), bound(), collection(), details(), free(), img(), keepLast(), lastSeasonYear() (+8 more)

### Community 51 - "lecteur"
Cohesion: 0.11
Nodes (18): GH_TOKEN, jobs, lecteur, runs-on, steps, strategy, timeout-minutes, os (+10 more)

### Community 53 - "steps"
Cohesion: 0.09
Nodes (21): env, runs-on, steps, CF_ACCOUNT, CF_TOKEN, jobs, deploy, name (+13 more)

### Community 54 - "TvMode"
Cohesion: 0.14
Nodes (3): MainActivity, BridgeWebChromeClient, TvMode

### Community 56 - "pumpkin/package.json"
Cohesion: 0.40
Nodes (4): description, name, private, type

### Community 57 - "tv_preview.sh"
Cohesion: 0.90
Nodes (4): key(), pistes(), tv_preview.sh script, shot()

### Community 58 - "groupLive"
Cohesion: 0.15
Nodes (13): VlcPlayerActivity, 23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé, group(), loadCatalog(), loadM3u(), parseM3u(), groupMovies(), groupSeries() (+5 more)

### Community 59 - "fetch"
Cohesion: 0.67
Nodes (3): CORS, fetch(), text()

### Community 67 - "telechargement-test.yml"
Cohesion: 0.10
Nodes (19): concurrency, env, runs-on, steps, timeout-minutes, IPTV_PASS, IPTV_URL, IPTV_USER (+11 more)

### Community 68 - "sorts.js"
Cohesion: 0.33
Nodes (6): added(), sortItems(), SORTS, yearNum(), ids(), L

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
Cohesion: 0.17
Nodes (23): boot(), catSig(), firstFrame(), markCat(), maxOf(), offlineBoot(), refreshCatalog(), shell() (+15 more)

### Community 75 - "library.js"
Cohesion: 0.27
Nodes (15): 28 déc. 2026 : avancement des épisodes, epPct(), epRec(), epResume(), HEART, keyIn(), keysOf(), markEp() (+7 more)

### Community 76 - "downloads.test.js"
Cohesion: 0.22
Nodes (10): api(), calls, cats(), epg(), live, now(), server, sport (+2 more)

### Community 77 - "groupLive"
Cohesion: 0.18
Nodes (12): Performance et cache (3 déc.), catAt(), fillLogos(), index(), baseName(), cleanName(), groupLive(), idCmp() (+4 more)

### Community 79 - "src/sync.js"
Cohesion: 0.19
Nodes (17): base(), digest(), enabled(), KINDS, mergeDead(), mergeEps(), mergeMaps(), newest() (+9 more)

### Community 80 - "notes-neutres.yml"
Cohesion: 0.13
Nodes (14): runs-on, steps, GH_TOKEN, jobs, clean, name, on, push (+6 more)

### Community 81 - "mac-lecture.cjs"
Cohesion: 0.14
Nodes (13): data, details(), { execFileSync }, file, fin(), fs, http, journal (+5 more)

### Community 82 - "worker-sync/sync.js"
Cohesion: 0.67
Nodes (3): CORS, fetch(), reply()

### Community 83 - "rows.js"
Cohesion: 0.11
Nodes (38): bindHeroSwipe(), bindSwipe(), featureHero(), fullInfo(), hash(), heroDots(), heroEl(), heroEl0() (+30 more)

### Community 84 - "cache.js"
Cohesion: 0.42
Nodes (7): fStore(), keepClear(), keepGet(), keepPrune(), keepSet(), kept(), openF()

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
Nodes (50): 29 décembre (20 h 40) : grands rendez-vous français, aged(), ALIAS, CC_RANK, channelIndex(), COMPS, CP, ctx() (+42 more)

### Community 92 - "publish"
Cohesion: 0.29
Nodes (7): publish, permissions, contents, if, needs, permissions, runs-on

### Community 93 - "jobs"
Cohesion: 0.22
Nodes (9): jobs, web, windows, name, runs-on, timeout-minutes, name, runs-on (+1 more)

### Community 94 - "downloadsui.js"
Cohesion: 0.06
Nodes (85): 30 déc. 2026 : téléchargements hors connexion (Android téléphone et tablette), dlBadge(), downloadsOnly(), estimate(), fileSize(), keep(), known(), secsOf() (+77 more)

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

### Community 104 - "norm"
Cohesion: 0.27
Nodes (13): athleteShows(), bare(), covers(), full(), has(), keysOf(), kinds(), linkMatch() (+5 more)

### Community 105 - "settingsView"
Cohesion: 0.17
Nodes (19): 27 déc. 2026 : Réglages épurés et aperçu des sous-titres, 30 déc. : barre latérale sur téléphone en paysage, applyMenu(), applyText(), landscapeWide(), idbSet(), clear(), clear() (+11 more)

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
Cohesion: 0.16
Nodes (10): main(), notes(), concurrency, group, name, on, push, workflow_dispatch (+2 more)

### Community 112 - "mac"
Cohesion: 0.40
Nodes (5): mac, continue-on-error, name, runs-on, timeout-minutes

### Community 113 - "demovod.js"
Cohesion: 0.48
Nodes (6): demoEpisodes(), demoVod(), img(), MOVIES, SHOWS, url()

### Community 114 - "with"
Cohesion: 0.11
Nodes (18): jobs, preview, name, on, push, workflow_dispatch, permissions, contents (+10 more)

### Community 117 - "com.getcapacitor.PluginCall"
Cohesion: 0.15
Nodes (5): DownloadPlugin, NativePlayerPlugin, 27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows), Écrans de démarrage, installation, mise à jour (3 déc.), onNativeProgress()

### Community 118 - "downloads.test.js"
Cohesion: 0.09
Nodes (11): pack(), create, FILM, { chromium }, server, SIZES0, bad, { _electron } (+3 more)

### Community 119 - "with"
Cohesion: 0.05
Nodes (45): name, runs-on, steps, strategy, timeout-minutes, CHANNEL, arch, profile (+37 more)

### Community 120 - "android-connexion.mjs"
Cohesion: 0.21
Nodes (12): adb(), body, connect(), ev(), fails, key(), sh(), shot() (+4 more)

### Community 121 - "logos/build.mjs"
Cohesion: 0.25
Nodes (7): best, ch, from, list, ORDER, out, rank()

### Community 122 - "vitest"
Cohesion: 0.17
Nodes (5): vitest, fromOld(), ready, film, found

### Community 124 - "MiniPlayer.java"
Cohesion: 0.05
Nodes (5): Ahead, Player.Listener, MiniPlayer, ViewOutlineProvider, DefaultRenderersFactory

### Community 125 - "gradlew script"
Cohesion: 0.14
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, workflow_dispatch, permissions (+3 more)

### Community 126 - "sport.test.js"
Cohesion: 0.15
Nodes (15): clockOf(), compOf(), nick(), nickName(), parseEvents(), teamKeys(), loadTv(), at() (+7 more)

### Community 128 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 129 - "build_brand.py"
Cohesion: 0.17
Nodes (14): android(), circle_mask(), mono_layer(), path(), radial(), rounded_mask(), save_png(), tile() (+6 more)

### Community 130 - "studios/build.mjs"
Cohesion: 0.19
Nodes (12): BRANDS, PLATFORMS, STUDIOS, raw, brand(), get(), jobs, logo() (+4 more)

### Community 131 - "profilesui.js"
Cohesion: 0.29
Nodes (19): addProfile(), clean(), currentProfile(), dropProfile(), isMain(), nameError(), OWN, profiles() (+11 more)

### Community 133 - "store.js"
Cohesion: 0.15
Nodes (12): EYE, ICONS, tabIcon(), TI, account, defaults, get(), m3u (+4 more)

### Community 138 - "with"
Cohesion: 0.15
Nodes (13): with, cache, cache-dependency-path, distribution, fetch-depth, fetch-tags, if-no-files-found, java-version (+5 more)

### Community 139 - "skip.js"
Cohesion: 0.24
Nodes (13): 28 déc. 2026 : repères exacts TheIntroDB, usable(), skipIntro(), updateIntro(), updateNextUp(), exactDue(), INTRO, INTRO_BUTTON (+5 more)

### Community 140 - "ahead.js"
Cohesion: 0.33
Nodes (9): ahead(), room(), spare(), stop(), aheadLoad(), aheadStop(), hasAhead, dlLocal() (+1 more)

### Community 141 - "pumpkin.js"
Cohesion: 0.22
Nodes (7): canPair, logo(), pairStart(), cnReady(), cnSprites, loading, markUrl

### Community 142 - "banc-essai.yml"
Cohesion: 0.15
Nodes (12): concurrency, cancel-in-progress, group, jobs, name, on, push, workflow_dispatch (+4 more)

### Community 143 - "telechargement-banc.yml"
Cohesion: 0.15
Nodes (12): jobs, telechargement, name, on, push, workflow_dispatch, permissions, contents (+4 more)

### Community 144 - "sportepg/build.mjs"
Cohesion: 0.23
Nodes (8): bigEvent(), EVENTS, plain(), extract(), short(), SOURCE, text(), time()

### Community 145 - "format.js"
Cohesion: 0.20
Nodes (10): epName(), GROUP, HEAD, langOf(), SEP, SEPE, STRONG_ANY, TAG (+2 more)

### Community 146 - "lecture"
Cohesion: 0.17
Nodes (12): arch, profile, support, target, lecture, name, runs-on, strategy (+4 more)

### Community 147 - "features.test.js"
Cohesion: 0.36
Nodes (9): login(), checkAccount(), busyLine(), day(), infoLine(), keepInfo(), readInfo(), trouble() (+1 more)

### Community 148 - "mini.js"
Cohesion: 0.17
Nodes (21): armMini(), enabled(), free(), mark(), miniWanted(), rect(), releaseMini(), same() (+13 more)

### Community 149 - "matchinfo.js"
Cohesion: 0.32
Nodes (7): matchInfo(), mem, num(), parseInfo(), RES, STATS, ESPN

### Community 150 - "bande-annonce.mjs"
Cohesion: 0.20
Nodes (6): a, droid, etat(), sleep(), voir(), wait()

### Community 151 - "athletes.js"
Cohesion: 0.31
Nodes (10): cap(), findAthletes(), get(), kindOf(), memo, params(), parseAthletes(), rank() (+2 more)

### Community 152 - "État du projet (au 23 décembre 2026)"
Cohesion: 0.33
Nodes (5): Backlog (à faire plus tard, proprement), Outils installés pour économiser des jetons, Règles et pièges à retenir, À faire / idées, État du projet (au 23 décembre 2026)

### Community 153 - "core.test.js"
Cohesion: 0.43
Nodes (5): 30 déc. (matin) : « Serveur injoignable » et téléchargements, connect(), parseAccount(), replayUrl(), serverStamp()

### Community 154 - "log"
Cohesion: 0.27
Nodes (5): proxied, lines, log(), mask(), save()

### Community 155 - "introdb.js"
Cohesion: 0.33
Nodes (9): ask(), first(), keyOf(), loadMarks(), marksOf(), mem, parse(), running (+1 more)

### Community 156 - "enrich"
Cohesion: 0.31
Nodes (10): enrich(), noTags(), old(), programArt(), programTitles(), recall(), seasonData(), tvGet() (+2 more)

### Community 158 - "steps"
Cohesion: 0.25
Nodes (8): SEUL, steps, env, if, name, run, uses, working-directory

### Community 159 - "steps"
Cohesion: 0.25
Nodes (8): X, env, if, name, run, uses, working-directory, steps

### Community 160 - "tvguide.js"
Cohesion: 0.38
Nodes (6): 29 décembre (19 h) : aiguillage match → chaîne, guideState(), NAMES, sundayNight(), tvData(), tvProgs()

### Community 161 - "windows"
Cohesion: 0.33
Nodes (6): MPV_SHA256, MPV_URL, windows, env, needs, runs-on

### Community 162 - "jobs"
Cohesion: 0.33
Nodes (6): jobs, version, build, label, outputs, runs-on

## Knowledge Gaps
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `État du projet (au 5 décembre 2026)` connect `État du projet (au 5 décembre 2026)` to `potimarron.lua`, `.dp`, `api.js`, `tmdb.js`, `detailui.js`, `testbed/android.mjs`, `tvpage.js`, `tvtab.js`, `nav.js`, `main.js`, `h`, `settingsui.js`, `TvMode.java`, `Lot « Direct, séries, réglages » (3 déc.)`, `app.js`, `Frames`, `Lot « Direct, séries, réglages » (3 déc.)`, `details`, `groupLive`, `screens.js`, `library.js`, `groupLive`, `cache.js`, `sportdata.js`, `downloadsui.js`, `norm`, `settingsView`, `com.getcapacitor.PluginCall`, `MiniPlayer.java`, `PlayerActivity`, `skip.js`, `ahead.js`, `features.test.js`, `core.test.js`, `enrich`, `tvguide.js`?**
  _High betweenness centrality (0.258) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `PlayerActivity` (e.g. with `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé` and `27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows)`) actually correct?**
  _`PlayerActivity` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Should `potimarron.lua` be split into smaller, more focused modules?**
  _Cohesion score 0.05126646403242148 - nodes in this community are weakly interconnected._
- **Why does `PlayerActivity` connect `PlayerActivity` to `PlayerActivity.java`, `.dp`, `TvMode.java`, `app.js`, `Frames`, `État du projet (au 5 décembre 2026)`, `Lot « Direct, séries, réglages » (3 déc.)`, `TvMode`, `PairPlugin.java`, `groupLive`, `VlcPlayer`, `com.getcapacitor.PluginCall`, `Player.Listener`, `MiniPlayer.java`, `Pick`, `skip.js`, `android.view.MotionEvent`?**
  _High betweenness centrality (0.172) - this node is a cross-community bridge._
- **Are the 95 inferred relationships involving `État du projet (au 5 décembre 2026)` (e.g. with `.reading()` and `.fill()`) actually correct?**
  _`État du projet (au 5 décembre 2026)` has 95 INFERRED edges - model-reasoned connections that need verification._
- **Should `DownloadService.java` be split into smaller, more focused modules?**
  _Cohesion score 0.10144927536231885 - nodes in this community are weakly interconnected._
- **Why does `Lot « Direct, séries, réglages » (3 déc.)` connect `Lot « Direct, séries, réglages » (3 déc.)` to `potimarron.lua`, `teams.js`, `api.js`, `tmdb.js`, `detailui.js`, `tvtab.js`, `nav.js`, `h`, `settingsui.js`, `Lot « Direct, séries, réglages » (3 déc.)`, `app.js`, `État du projet (au 5 décembre 2026)`, `details`, `TvMode`, `groupLive`, `screens.js`, `library.js`, `groupLive`, `rows.js`, `settingsView`, `com.getcapacitor.PluginCall`, `downloads.test.js`, `PlayerActivity`, `skip.js`, `format.js`, `enrich`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._