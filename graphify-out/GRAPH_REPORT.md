# Graph Report - IPTV_MAX_HOMEMADE  (2027-01-01)

## Corpus Check
- 202 files · ~338,185 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .xml 9, .woff2 9, (none) 5)

## Summary
- 3544 nodes · 9260 edges · 155 communities (124 shown, 31 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 544 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `18c0acd4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- potimarron.lua
- teams.js
- FrameSource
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
- Ahead.java
- build
- steps
- settingsui.js
- TvMode.java
- src/downloads.js
- android
- DownloadService
- Potimarron : rendu 3D, animation et logos
- native.js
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
- linkMatch
- downloads.test.js
- app.js
- e2e/README.md
- Remote
- notes-neutres.yml
- mac-lecture.cjs
- worker-sync/sync.js
- logos/build.mjs
- introdb.js
- film_test.sh
- android
- ordinateur.mjs
- steps
- server.mjs
- sportdata.js
- PairPlugin
- FrameGrabber.java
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
- dlsize.js
- rows.js
- with
- epg.js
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
- downloads.test.js
- with
- android-connexion.mjs
- vitest
- Lecteur (Android / TV / Windows)
- MiniPlayer.java
- gradlew script
- sport.test.js
- toggle
- matchinfo.js
- build_brand.py
- studios/build.mjs
- profilesui.js
- norm
- publish
- demovod.js
- bg4k/README.md
- Potimarron : rendu 3D, animation et logos
- Device
- with
- playback.js
- pumpkin.js
- sportRows
- format.js
- mini.js
- bande-annonce.mjs
- athletes.js
- État du projet (au 23 décembre 2026)
- core.test.js
- fiches.js
- android.view.MotionEvent
- windows
- jobs
- devDependencies
- api
- scripts

## God Nodes (most connected - your core abstractions)
1. `PlayerActivity` - 179 edges
2. `$` - 123 edges
3. `h()` - 97 edges
4. `focus()` - 77 edges
5. `open()` - 75 edges
6. `esc()` - 67 edges
7. `norm()` - 52 edges
8. `sportRows()` - 48 edges
9. `current()` - 47 edges
10. `playOnDevice()` - 46 edges

## Surprising Connections (you probably didn't know these)
- `30 déc. : barre latérale sur téléphone en paysage` --references--> `applyMenu()`  [INFERRED]
  docs/HISTORIQUE.md → src/app.js
- `27 déc. 2026 : Réglages épurés et aperçu des sous-titres` --references--> `subPreview()`  [INFERRED]
  docs/HISTORIQUE.md → src/settingsui.js
- `Nom et design (3 déc.)` --references--> `logoMark()`  [INFERRED]
  docs/HISTORIQUE.md → src/screens.js
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `swBuild()`  [INFERRED]
  docs/HISTORIQUE.md → vite.config.js
- `28 déc. 2026 (matin) : remplissage continu, « Passer l'intro » retiré` --references--> `intro_due()`  [INFERRED]
  docs/HISTORIQUE.md → desktop/mpv-ui/potimarron.lua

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

## Communities (155 total, 31 thin omitted)

### Community 0 - "potimarron.lua"
Cohesion: 0.05
Nodes (135): a2(), activity(), add_volume(), av_apply(), av_options(), behind(), behind_s(), best_sub() (+127 more)

### Community 1 - "teams.js"
Cohesion: 0.25
Nodes (16): idbGet(), athletes(), favSports(), isAthlete(), isFav(), isTeam(), leagueTeams(), parseTeams() (+8 more)

### Community 3 - "PlayerActivity.java"
Cohesion: 0.04
Nodes (3): MainActivity, ScaleGestureDetector.SimpleOnScaleGestureListener, DefaultRenderersFactory

### Community 5 - "api.js"
Cohesion: 0.13
Nodes (26): 29 décembre (suite) : gros matchs, épisodes, démarrage, base(), bgQ, bgRun(), call(), decEpg(), defaultProxy(), DEMO_M3U (+18 more)

### Community 6 - "tmdb.js"
Cohesion: 0.09
Nodes (30): AFTER_DET, cache, cap1(), collMem, DEF, detailMem, flush(), FR (+22 more)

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
Cohesion: 0.07
Nodes (88): 22 déc. (suite) : la suite après la lecture, 30 déc. 2026 : téléchargements hors connexion (Android téléphone et tablette), app, catBar(), pickCat(), pickSort(), actorView(), askVersion() (+80 more)

### Community 11 - "banner"
Cohesion: 0.18
Nodes (11): alpha_bbox(), app_mark(), banner(), canvas(), free_icon(), Hero, over(), shadow_layer() (+3 more)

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
Nodes (41): isLive(), isSoon(), langOf(), SPORTS, US, LEAGUES, chanName(), clock() (+33 more)

### Community 17 - "tvtab.js"
Cohesion: 0.08
Nodes (68): 14 déc. 2026 (soir) : aperçu des chaînes, 30 déc. 2026 : onglet TV adapté à chaque support, chName(), cleanCat(), eventInfo(), isSportCh(), hm(), loadArt() (+60 more)

### Community 18 - "nav.js"
Cohesion: 0.11
Nodes (37): ahead(), centerX(), closestX(), endGlide(), gapTo(), gcRef(), glide(), glideOf() (+29 more)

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
Cohesion: 0.11
Nodes (22): { app, BrowserWindow, ipcMain, protocol, net, session, dialog, Menu, shell, Notification }, { autoUpdater }, checkNow(), createWindow(), downloadNow(), downloads(), logFile(), macCheck() (+14 more)

### Community 29 - "package.json"
Cohesion: 0.15
Nodes (17): dependencies, @capacitor/android@^7.6.11, @capacitor/app@^7.1.2, @capacitor/core@^7.6.11, hls.js@1.5.17, mpegts.js@1.7.3, qrcode-generator@^2.0.4, name (+9 more)

### Community 30 - "render.js"
Cohesion: 0.11
Nodes (13): { chromium }, fs, http, MIME, path, [prefix, part = 'all', yawsArg = '0', w = '900', h = '900', pitch = '0', n = '6'], srv, runall.sh script (+5 more)

### Community 32 - "build"
Cohesion: 0.07
Nodes (30): artifactName, build, appId, appImage, dmg, extraResources, files, linux (+22 more)

### Community 33 - "steps"
Cohesion: 0.23
Nodes (13): steps, steps, continue-on-error, id, if, name, run, shell (+5 more)

### Community 35 - "settingsui.js"
Cohesion: 0.06
Nodes (63): applyMenu(), applyText(), landscapeWide(), zap(), idbSet(), clear(), clear(), logText() (+55 more)

### Community 36 - "TvMode.java"
Cohesion: 0.09
Nodes (5): Bar, Icon, View.OnLayoutChangeListener, android.view.ViewOutlineProvider, Slider

### Community 37 - "src/downloads.js"
Cohesion: 0.20
Nodes (19): again(), amend(), busy(), canDownload, fresh(), hasWifiChoice, itemOf(), keyOf() (+11 more)

### Community 38 - "android"
Cohesion: 0.33
Nodes (6): env, needs, runs-on, APP_BUILD, APP_VERSION, android

### Community 39 - "DownloadService"
Cohesion: 0.17
Nodes (3): DownloadService, Job, Listener

### Community 40 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.18
Nodes (12): { app, shell }, buildOf(), download(), fetchUpdate(), find(), fs, getJson(), https (+4 more)

### Community 41 - "native.js"
Cohesion: 0.13
Nodes (19): 30 déc. (17 h) : bandes-annonces dans l'appli, Reprise instantanée Android (4 déc.), ahead(), room(), spare(), stop(), aheadLoad(), aheadStop() (+11 more)

### Community 42 - "netdiag.js"
Cohesion: 0.33
Nodes (4): diagnose(), dns, net, tcp()

### Community 44 - "env"
Cohesion: 0.17
Nodes (12): GH_TOKEN, KEYSTORE_B64, KEYSTORE_PASSWORD, LABEL, VERSION, VERSION_LABEL, VITE_BUILD, VITE_PROXY_URL (+4 more)

### Community 45 - "État du projet (au 5 décembre 2026)"
Cohesion: 0.05
Nodes (32): VlcPlayerActivity, 10 déc. 2026 : synchronisation réactivée, 22 déc. : démo réelle, audit navigation, ouverture épurée, 22 déc. (suite) : tests par support, irritants, aperçu au doigt, 24 déc. 2026 : ménage du dépôt (rien de visible), 24 déc. 2026 : pages Télécharger et installation Mac refaites, 27 déc. 2026 : APK Android allégé (bibliothèques natives compressées), 27 déc. 2026 : Réglages épurés et aperçu des sous-titres (+24 more)

### Community 46 - "Lot « Direct, séries, réglages » (3 déc.)"
Cohesion: 0.12
Nodes (46): Lot « Direct, séries, réglages » (3 déc.), byAdded(), creditLookup(), matchCredits(), top(), bindHeroSwipe(), bindSwipe(), featureHero() (+38 more)

### Community 48 - "updates"
Cohesion: 0.25
Nodes (7): interval, updates, directory, open-pull-requests-limit, package-ecosystem, schedule, version

### Community 49 - "with"
Cohesion: 0.04
Nodes (48): concurrency, cancel-in-progress, group, SEUL, arch, profile, support, target (+40 more)

### Community 50 - "details"
Cohesion: 0.22
Nodes (19): bestTrailer(), bound(), collection(), details(), free(), img(), keepLast(), lastSeasonYear() (+11 more)

### Community 51 - "lecteur"
Cohesion: 0.11
Nodes (18): GH_TOKEN, jobs, lecteur, runs-on, steps, strategy, timeout-minutes, os (+10 more)

### Community 52 - "HomeRowPlugin.java"
Cohesion: 0.10
Nodes (8): HomeRowPlugin, UpdatePlugin, graphify, Potimarron TV : consignes pour Claude, Règles, Structure, Vérifier, Économiser les jetons

### Community 53 - "steps"
Cohesion: 0.09
Nodes (21): env, runs-on, steps, CF_ACCOUNT, CF_TOKEN, jobs, deploy, name (+13 more)

### Community 56 - "pumpkin/package.json"
Cohesion: 0.40
Nodes (4): description, name, private, type

### Community 57 - "tv_preview.sh"
Cohesion: 0.90
Nodes (4): key(), pistes(), tv_preview.sh script, shot()

### Community 58 - "groupLive"
Cohesion: 0.18
Nodes (14): 23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé, group(), loadCatalog(), loadM3u(), parseM3u(), groupLive(), groupMovies(), groupSeries() (+6 more)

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
Cohesion: 0.33
Nodes (12): calm(), closeAudio(), holdHome(), leaver(), mount(), node(), prepareAudio(), progressUI() (+4 more)

### Community 75 - "linkMatch"
Cohesion: 0.23
Nodes (15): 29 déc. 2026 (nuit) : audit de toute l'app en mode TV, Tennis, athleteShows(), bare(), covers(), full(), has(), kinds(), linkMatch() (+7 more)

### Community 76 - "downloads.test.js"
Cohesion: 0.24
Nodes (10): api(), calls, cats(), epg(), live, now(), server, sport (+2 more)

### Community 77 - "app.js"
Cohesion: 0.07
Nodes (77): 30 déc. 2026 : moins d'appels au serveur du fournisseur, 30 déc. (20 h 30) : connexion sur TV, 30 déc. (matin) : « Serveur injoignable » et téléchargements, Où on en est, connect(), login(), boot(), catAt() (+69 more)

### Community 80 - "notes-neutres.yml"
Cohesion: 0.13
Nodes (14): runs-on, steps, GH_TOKEN, jobs, clean, name, on, push (+6 more)

### Community 81 - "mac-lecture.cjs"
Cohesion: 0.14
Nodes (13): data, details(), { execFileSync }, file, fin(), fs, http, journal (+5 more)

### Community 82 - "worker-sync/sync.js"
Cohesion: 0.67
Nodes (3): CORS, fetch(), reply()

### Community 83 - "logos/build.mjs"
Cohesion: 0.19
Nodes (10): fillLogos(), index(), liveKey(), best, ch, from, list, ORDER (+2 more)

### Community 84 - "introdb.js"
Cohesion: 0.36
Nodes (8): ask(), first(), keyOf(), loadMarks(), mem, parse(), running, sec()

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
Cohesion: 0.06
Nodes (49): 29 décembre (19 h) : aiguillage match → chaîne, 29 décembre (20 h 40) : grands rendez-vous français, aged(), ALIAS, CC_RANK, channelIndex(), COMPS, CP (+41 more)

### Community 93 - "jobs"
Cohesion: 0.22
Nodes (9): jobs, web, windows, name, runs-on, timeout-minutes, name, runs-on (+1 more)

### Community 94 - "downloadsui.js"
Cohesion: 0.11
Nodes (42): 30 déc. (après-midi) : Mo reçus sur le total, downloadsOnly(), amount(), freeSpace(), onDownloads(), posterUrls(), setWifiOnly(), size() (+34 more)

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

### Community 104 - "dlsize.js"
Cohesion: 0.42
Nodes (8): estimate(), fileSize(), keep(), known(), secsOf(), sumSizes(), downloading(), headSize()

### Community 105 - "rows.js"
Cohesion: 0.08
Nodes (53): 28 déc. 2026 : avancement des épisodes, 29-30 décembre (nuit) : onglet TV refait, quatre vues, buildCatalogPane(), panes, sortSel, byRating(), nearInCatalog(), similarTo() (+45 more)

### Community 106 - "with"
Cohesion: 0.05
Nodes (36): X, jobs, telechargement, name, on, push, workflow_dispatch, permissions (+28 more)

### Community 107 - "epg.js"
Cohesion: 0.27
Nodes (10): busy, current(), fresh(), get(), keyOf(), open(), peek(), save() (+2 more)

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

### Community 114 - "with"
Cohesion: 0.06
Nodes (34): jobs, preview, name, on, push, workflow_dispatch, permissions, contents (+26 more)

### Community 117 - "com.getcapacitor.PluginCall"
Cohesion: 0.15
Nodes (5): DownloadPlugin, NativePlayerPlugin, 27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows), Écrans de démarrage, installation, mise à jour (3 déc.), onNativeProgress()

### Community 118 - "downloads.test.js"
Cohesion: 0.10
Nodes (10): create, FILM, { chromium }, server, SIZES0, bad, { _electron }, exe (+2 more)

### Community 119 - "with"
Cohesion: 0.05
Nodes (45): name, runs-on, steps, strategy, timeout-minutes, CHANNEL, arch, profile (+37 more)

### Community 120 - "android-connexion.mjs"
Cohesion: 0.21
Nodes (12): adb(), body, connect(), ev(), fails, key(), sh(), shot() (+4 more)

### Community 122 - "vitest"
Cohesion: 0.18
Nodes (3): vitest, film, found

### Community 125 - "gradlew script"
Cohesion: 0.14
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, workflow_dispatch, permissions (+3 more)

### Community 126 - "sport.test.js"
Cohesion: 0.09
Nodes (25): bigEvent(), EVENTS, plain(), clockOf(), compOf(), isBig(), keysOf(), nick() (+17 more)

### Community 127 - "toggle"
Cohesion: 0.50
Nodes (8): get(), pause(), resume(), dlButton(), kx(), launch(), state(), toggle()

### Community 128 - "matchinfo.js"
Cohesion: 0.32
Nodes (7): matchInfo(), mem, num(), parseInfo(), RES, STATS, ESPN

### Community 129 - "build_brand.py"
Cohesion: 0.20
Nodes (12): android(), circle_mask(), path(), radial(), rounded_mask(), save_png(), tile(), tile_with_pumpkin() (+4 more)

### Community 130 - "studios/build.mjs"
Cohesion: 0.16
Nodes (21): 1er janv. 2027 (soir) : une seule rangée « Studios », seulement les producteurs, ALL, ask(), BRANDS, madeBy(), madeQuery(), onProv(), STAMP (+13 more)

### Community 131 - "profilesui.js"
Cohesion: 0.07
Nodes (63): 1er janv. 2027 (soir) : « Qui regarde ? » façon Netflix, lines, log(), mask(), save(), addProfile(), clean(), currentProfile() (+55 more)

### Community 132 - "norm"
Cohesion: 0.16
Nodes (22): brandRows(), BRANDS, capLive(), casing(), ccMem, ccOf(), chBase(), CLASSIC (+14 more)

### Community 133 - "publish"
Cohesion: 0.29
Nodes (7): publish, permissions, contents, if, needs, permissions, runs-on

### Community 134 - "demovod.js"
Cohesion: 0.48
Nodes (6): demoEpisodes(), demoVod(), img(), MOVIES, SHOWS, url()

### Community 136 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.25
Nodes (6): 29 déc. 2026 (soir) : espace Sport plus clair, mono_layer(), part(), Ce que fabrique `build_brand.py`, Potimarron : rendu 3D, animation et logos, Refaire les images après un changement (couleur, forme, éclairage dans `scene.html`)

### Community 138 - "with"
Cohesion: 0.15
Nodes (13): with, cache, cache-dependency-path, distribution, fetch-depth, fetch-tags, if-no-files-found, java-version (+5 more)

### Community 140 - "playback.js"
Cohesion: 0.07
Nodes (85): 27 déc. 2026 : améliorations issues de l'audit par personas, serverTz(), streamUrl(), fmt(), EYE, ICONS, TI, marksOf() (+77 more)

### Community 141 - "pumpkin.js"
Cohesion: 0.24
Nodes (6): canPair, logo(), pairStart(), cnSprites, loading, markUrl

### Community 144 - "sportRows"
Cohesion: 0.30
Nodes (12): jobsOf(), loadKept, loadRuns(), matches(), peekMatches(), usDay(), loadTv(), busyPlaying() (+4 more)

### Community 145 - "format.js"
Cohesion: 0.22
Nodes (9): GROUP, HEAD, langOf(), SEP, SEPE, STRONG_ANY, TAG, TAIL (+1 more)

### Community 148 - "mini.js"
Cohesion: 0.33
Nodes (13): armMini(), enabled(), free(), mark(), miniWanted(), rect(), releaseMini(), same() (+5 more)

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
Cohesion: 0.31
Nodes (7): parseAccount(), replayUrl(), serverStamp(), baseName(), cleanName(), liveParse(), strip()

### Community 156 - "fiches.js"
Cohesion: 0.20
Nodes (20): fStore(), keepClear(), keepGet(), keepSet(), kept(), openF(), ask(), FRESH (+12 more)

### Community 161 - "windows"
Cohesion: 0.33
Nodes (6): MPV_SHA256, MPV_URL, windows, env, needs, runs-on

### Community 162 - "jobs"
Cohesion: 0.33
Nodes (6): jobs, version, build, label, outputs, runs-on

### Community 164 - "devDependencies"
Cohesion: 0.17
Nodes (12): devDependencies, @capacitor/cli@^7.6.11, jsdom@^25.0.1, terser@5.36.0, vite@5.4.11, @vitejs/plugin-legacy@5.4.3, vitest@^2.1.9, @capacitor/cli (+4 more)

### Community 168 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, preview, test

## Knowledge Gaps
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `État du projet (au 5 décembre 2026)` connect `État du projet (au 5 décembre 2026)` to `potimarron.lua`, `.dp`, `api.js`, `detailui.js`, `testbed/android.mjs`, `tvpage.js`, `tvtab.js`, `mpv.js`, `main.js`, `settingsui.js`, `native.js`, `Frames`, `Lot « Direct, séries, réglages » (3 déc.)`, `details`, `groupLive`, `screens.js`, `linkMatch`, `app.js`, `sportdata.js`, `downloadsui.js`, `rows.js`, `PlayerActivity`, `com.getcapacitor.PluginCall`, `Lecteur (Android / TV / Windows)`, `studios/build.mjs`, `profilesui.js`, `norm`, `Potimarron : rendu 3D, animation et logos`, `playback.js`, `sportRows`?**
  _High betweenness centrality (0.257) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `PlayerActivity` (e.g. with `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé` and `27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows)`) actually correct?**
  _`PlayerActivity` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Should `potimarron.lua` be split into smaller, more focused modules?**
  _Cohesion score 0.05126646403242148 - nodes in this community are weakly interconnected._
- **Why does `PlayerActivity` connect `PlayerActivity` to `PlayerActivity.java`, `.dp`, `Ahead.java`, `TvMode.java`, `Frames`, `État du projet (au 5 décembre 2026)`, `Lot « Direct, séries, réglages » (3 déc.)`, `TvMode`, `groupLive`, `VlcPlayer`, `app.js`, `com.getcapacitor.PluginCall`, `android.graphics.Bitmap`, `Lecteur (Android / TV / Windows)`, `MiniPlayer.java`, `android.view.MotionEvent`?**
  _High betweenness centrality (0.153) - this node is a cross-community bridge._
- **Are the 94 inferred relationships involving `État du projet (au 5 décembre 2026)` (e.g. with `.reading()` and `.fill()`) actually correct?**
  _`État du projet (au 5 décembre 2026)` has 94 INFERRED edges - model-reasoned connections that need verification._
- **Should `PlayerActivity.java` be split into smaller, more focused modules?**
  _Cohesion score 0.03913273400317292 - nodes in this community are weakly interconnected._
- **Why does `Lot « Direct, séries, réglages » (3 déc.)` connect `Lot « Direct, séries, réglages » (3 déc.)` to `potimarron.lua`, `PlayerActivity.java`, `.dp`, `api.js`, `tmdb.js`, `detailui.js`, `tvtab.js`, `nav.js`, `settingsui.js`, `native.js`, `État du projet (au 5 décembre 2026)`, `details`, `TvMode`, `groupLive`, `screens.js`, `app.js`, `sportdata.js`, `rows.js`, `PlayerActivity`, `com.getcapacitor.PluginCall`, `downloads.test.js`, `norm`, `playback.js`, `android.view.MotionEvent`?**
  _High betweenness centrality (0.121) - this node is a cross-community bridge._