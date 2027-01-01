# Graph Report - IPTV_MAX_HOMEMADE  (2027-01-01)

## Corpus Check
- 218 files · ~349,114 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .xml 9, .woff2 9, (none) 5)

## Summary
- 3707 nodes · 9808 edges · 157 communities (132 shown, 25 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 552 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `93dae8c0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- potimarron.lua
- matchinfo.js
- DownloadService.java
- PlayerActivity.java
- PlayerActivity
- api.js
- tmdb.js
- download.mjs
- with
- quality.js
- h
- enrich
- pages.yml
- steps
- testbed/android.mjs
- src/sync.js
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
- avatars.js
- render.js
- profilesui.js
- build
- steps
- Lot « Direct, séries, réglages » (3 déc.)
- settingsui.js
- TvMode.java
- steps
- android
- DownloadService
- Potimarron : rendu 3D, animation et logos
- native.js
- netdiag.js
- Frames
- env
- État du projet (au 5 décembre 2026)
- .getOutline
- models.py
- updates
- with
- integre.mjs
- lecteur
- rows.js
- steps
- $
- UpdatePlugin.java
- pumpkin/package.json
- tv_preview.sh
- openMatch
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
- studios.js
- downloads.test.js
- app.js
- e2e/README.md
- profsync.js
- notes-neutres.yml
- mac-lecture.cjs
- worker-sync/sync.js
- logos/build.mjs
- Pick
- film_test.sh
- android
- ordinateur.mjs
- steps
- server.mjs
- sportdata.js
- PairPlugin
- store.js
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
- tags.js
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
- with
- android-connexion.mjs
- log
- vitest
- MiniPlayer.java
- gradlew script
- sport.test.js
- package.json
- with
- build_brand.py
- studios/build.mjs
- features.test.js
- norm
- with
- buildRows
- bg4k/README.md
- avhead.js
- Device
- telechargement-banc.yml
- linkMatch
- playback.js
- steps
- film-test.yml
- film
- sportRows
- cache.js
- windows
- jobs
- steps
- tvguide.js
- bande-annonce.mjs
- athletes.js
- État du projet (au 23 décembre 2026)
- avatars/README.md
- .resize
- publish

## God Nodes (most connected - your core abstractions)
1. `PlayerActivity` - 179 edges
2. `$` - 126 edges
3. `h()` - 99 edges
4. `focus()` - 79 edges
5. `open()` - 75 edges
6. `esc()` - 68 edges
7. `norm()` - 52 edges
8. `current()` - 49 edges
9. `sportRows()` - 48 edges
10. `playOnDevice()` - 46 edges

## Surprising Connections (you probably didn't know these)
- `30 déc. : barre latérale sur téléphone en paysage` --references--> `applyMenu()`  [INFERRED]
  docs/HISTORIQUE.md → src/app.js
- `1er janv. 2027 (23 h) : liste des profils synchronisée` --references--> `mergeProfiles()`  [INFERRED]
  docs/HISTORIQUE.md → src/profsync.js
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `swBuild()`  [INFERRED]
  docs/HISTORIQUE.md → vite.config.js
- `27 déc. 2026 : Réglages épurés et aperçu des sous-titres` --references--> `subPreview()`  [INFERRED]
  docs/HISTORIQUE.md → src/settingsui.js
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
- 2-file cycle: `src/livetv.js -> src/playback.js -> src/livetv.js`
- 2-file cycle: `src/livetv.js -> src/rows.js -> src/livetv.js`

## Communities (157 total, 25 thin omitted)

### Community 0 - "potimarron.lua"
Cohesion: 0.05
Nodes (135): a2(), activity(), add_volume(), av_apply(), av_options(), behind(), behind_s(), best_sub() (+127 more)

### Community 1 - "matchinfo.js"
Cohesion: 0.32
Nodes (7): matchInfo(), mem, num(), parseInfo(), RES, STATS, ESPN

### Community 3 - "PlayerActivity.java"
Cohesion: 0.04
Nodes (3): MainActivity, BridgeWebChromeClient, DefaultRenderersFactory

### Community 5 - "api.js"
Cohesion: 0.10
Nodes (33): 30 déc. (matin) : « Serveur injoignable » et téléchargements, base(), bgQ, bgRun(), call(), connect(), decEpg(), DEMO_M3U (+25 more)

### Community 6 - "tmdb.js"
Cohesion: 0.08
Nodes (29): AFTER_DET, bestTrailer(), cache, cap1(), collMem, DEF, detailMem, flush() (+21 more)

### Community 7 - "download.mjs"
Cohesion: 0.17
Nodes (18): adb(), connect(), consoleLines, diag(), ev(), front(), home(), inPlayer() (+10 more)

### Community 8 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 9 - "quality.js"
Cohesion: 0.05
Nodes (61): VlcPlayerActivity, 23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé, Performance et cache (3 déc.), group(), loadCatalog(), loadM3u(), parseM3u(), fillLogos() (+53 more)

### Community 10 - "h"
Cohesion: 0.07
Nodes (67): 22 déc. (suite) : la suite après la lecture, vodInfo(), app, askVersion(), backToCard(), byRating(), chooseSeason(), chooseSheet() (+59 more)

### Community 11 - "enrich"
Cohesion: 0.24
Nodes (21): bound(), collection(), details(), enrich(), free(), img(), keepLast(), lastSeasonYear() (+13 more)

### Community 12 - "pages.yml"
Cohesion: 0.06
Nodes (36): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+28 more)

### Community 13 - "steps"
Cohesion: 0.13
Nodes (14): runs-on, steps, jobs, check, name, on, pull_request, push (+6 more)

### Community 14 - "testbed/android.mjs"
Cohesion: 0.25
Nodes (36): adb(), aheadRoom(), aheadShots(), alive(), attach(), connect(), consoleLines, diag() (+28 more)

### Community 15 - "src/sync.js"
Cohesion: 0.16
Nodes (27): watchProfiles(), base(), digest(), enabled(), KINDS, mergeDead(), mergeEps(), mergeMaps() (+19 more)

### Community 16 - "tvpage.js"
Cohesion: 0.14
Nodes (27): SPORTS, athletes(), favSports(), isAthlete(), isFav(), isTeam(), LEAGUES, leagueTeams() (+19 more)

### Community 17 - "tvtab.js"
Cohesion: 0.09
Nodes (64): 14 déc. 2026 (soir) : aperçu des chaînes, 29-30 décembre (nuit) : onglet TV refait, quatre vues, 30 déc. 2026 : moins d'appels au serveur du fournisseur, 30 déc. 2026 : onglet TV adapté à chaque support, catSel, panes, preloadWarm(), eventInfo() (+56 more)

### Community 18 - "nav.js"
Cohesion: 0.11
Nodes (36): ahead(), centerX(), closestX(), endGlide(), gapTo(), gcRef(), glide(), glideOf() (+28 more)

### Community 19 - "e2e/android.mjs"
Cohesion: 0.11
Nodes (20): adb(), bad, connect(), KEYS, waiting, click(), count(), report() (+12 more)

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
Cohesion: 0.13
Nodes (20): args(), connect(), crypto, fetchEpg(), fs, LANGS, languages(), linuxEnv() (+12 more)

### Community 25 - "desktop/package.json"
Cohesion: 0.10
Nodes (22): author, dependencies, electron-updater@6.8.11, description, devDependencies, electron@45.6.0, electron-builder@26.18.0, main (+14 more)

### Community 26 - "Potimarron TV : lecteur IPTV (Xtream) perso"
Cohesion: 0.11
Nodes (16): Composants tiers, Crédits et licences, Données, Application Android et Google TV, Clé TMDB par défaut, Construire, Google TV Streamer 4K / Android / iOS (Capacitor), Hébergement gratuit (GitHub Pages + proxy Cloudflare) (+8 more)

### Community 27 - "with"
Cohesion: 0.14
Nodes (14): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+6 more)

### Community 28 - "main.js"
Cohesion: 0.08
Nodes (28): mpvKey(), NAMES, { app, BrowserWindow, ipcMain, protocol, net, session, dialog, Menu, shell, Notification }, { autoUpdater }, checkNow(), createWindow(), downloadNow(), downloads() (+20 more)

### Community 29 - "avatars.js"
Cohesion: 0.18
Nodes (20): 1er janv. 2027 (22 h) : images de profil, avatarKeep(), avatarLoad(), AVATARS, avatarTint(), avatarUrl(), find(), image() (+12 more)

### Community 30 - "render.js"
Cohesion: 0.11
Nodes (13): { chromium }, fs, http, MIME, path, [prefix, part = 'all', yawsArg = '0', w = '900', h = '900', pitch = '0', n = '6'], srv, runall.sh script (+5 more)

### Community 31 - "profilesui.js"
Cohesion: 0.19
Nodes (30): 1er janv. 2027 (soir) : « Qui regarde ? » façon Netflix, addProfile(), canDrop(), clean(), currentProfile(), dropLocal(), dropProfile(), edited() (+22 more)

### Community 32 - "build"
Cohesion: 0.07
Nodes (30): artifactName, build, appId, appImage, dmg, extraResources, files, linux (+22 more)

### Community 33 - "steps"
Cohesion: 0.23
Nodes (13): steps, steps, continue-on-error, id, if, name, run, shell (+5 more)

### Community 34 - "Lot « Direct, séries, réglages » (3 déc.)"
Cohesion: 0.11
Nodes (53): 30 déc. (15 h 50) : notes de version dans l'app, Lecteur (Android / TV / Windows), Lot « Direct, séries, réglages » (3 déc.), Où on en est, quiet(), buildCatalogPane(), actorView(), byAdded() (+45 more)

### Community 35 - "settingsui.js"
Cohesion: 0.08
Nodes (38): applyText(), logText(), NOTES, ago(), applyOpt(), checkNow(), checkUpdate(), copyText() (+30 more)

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
Cohesion: 0.18
Nodes (12): { app, shell }, buildOf(), download(), fetchUpdate(), find(), fs, getJson(), https (+4 more)

### Community 41 - "native.js"
Cohesion: 0.16
Nodes (22): armMini(), enabled(), free(), mark(), miniWanted(), rect(), releaseMini(), same() (+14 more)

### Community 42 - "netdiag.js"
Cohesion: 0.33
Nodes (4): diagnose(), dns, net, tcp()

### Community 43 - "Frames"
Cohesion: 0.06
Nodes (3): FrameGrabber, Frames, Listener

### Community 44 - "env"
Cohesion: 0.17
Nodes (12): GH_TOKEN, KEYSTORE_B64, KEYSTORE_PASSWORD, LABEL, VERSION, VERSION_LABEL, VITE_BUILD, VITE_PROXY_URL (+4 more)

### Community 45 - "État du projet (au 5 décembre 2026)"
Cohesion: 0.05
Nodes (40): 10 déc. 2026 : synchronisation réactivée, 1er janv. 2027 (23 h) : liste des profils synchronisée, 22 déc. : démo réelle, audit navigation, ouverture épurée, 22 déc. (suite) : tests par support, irritants, aperçu au doigt, 24 déc. 2026 : ménage du dépôt (rien de visible), 24 déc. 2026 : pages Télécharger et installation Mac refaites, 27 déc. 2026 : APK Android allégé (bibliothèques natives compressées), 27 déc. 2026 : Réglages épurés et aperçu des sous-titres (+32 more)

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
Cohesion: 0.15
Nodes (31): 28 déc. 2026 : avancement des épisodes, picked(), epPct(), epRec(), epResume(), HEART, isLiked(), keyIn() (+23 more)

### Community 53 - "steps"
Cohesion: 0.09
Nodes (21): env, runs-on, steps, CF_ACCOUNT, CF_TOKEN, jobs, deploy, name (+13 more)

### Community 54 - "$"
Cohesion: 0.14
Nodes (50): catBar(), clearCat(), pickCat(), pickSort(), tvLogin(), closeDetail(), sameCard(), takeOver() (+42 more)

### Community 55 - "UpdatePlugin.java"
Cohesion: 0.13
Nodes (7): UpdatePlugin, graphify, Potimarron TV : consignes pour Claude, Règles, Structure, Vérifier, Économiser les jetons

### Community 56 - "pumpkin/package.json"
Cohesion: 0.40
Nodes (4): description, name, private, type

### Community 57 - "tv_preview.sh"
Cohesion: 0.90
Nodes (4): key(), pistes(), tv_preview.sh script, shot()

### Community 58 - "openMatch"
Cohesion: 0.17
Nodes (21): 29 décembre (minuit) : tuiles de match neutres, face à face, isLive(), isSoon(), langOf(), nickName(), chanName(), clock(), direct() (+13 more)

### Community 59 - "fetch"
Cohesion: 0.67
Nodes (3): CORS, fetch(), text()

### Community 67 - "telechargement-test.yml"
Cohesion: 0.10
Nodes (19): concurrency, env, runs-on, steps, timeout-minutes, IPTV_PASS, IPTV_URL, IPTV_USER (+11 more)

### Community 68 - "comp.py"
Cohesion: 0.13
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

### Community 75 - "studios.js"
Cohesion: 0.11
Nodes (40): dropPane(), leadItem(), prebuild(), setCat(), showTab(), swapStudio(), warmUp(), fillTitles() (+32 more)

### Community 76 - "downloads.test.js"
Cohesion: 0.22
Nodes (10): api(), calls, cats(), epg(), live, now(), server, sport (+2 more)

### Community 77 - "app.js"
Cohesion: 0.09
Nodes (42): 30 déc. (20 h 30) : connexion sur TV, Nom et design (3 déc.), defaultProxy(), setProxy(), applyMenu(), boot(), catAt(), catSig() (+34 more)

### Community 79 - "profsync.js"
Cohesion: 0.17
Nodes (18): MAIN, newId(), OWN, slotName(), blank(), byOrder(), call(), listKey() (+10 more)

### Community 80 - "notes-neutres.yml"
Cohesion: 0.13
Nodes (14): runs-on, steps, GH_TOKEN, jobs, clean, name, on, push (+6 more)

### Community 81 - "mac-lecture.cjs"
Cohesion: 0.13
Nodes (14): stop(), data, details(), { execFileSync }, file, fin(), fs, http (+6 more)

### Community 82 - "worker-sync/sync.js"
Cohesion: 0.67
Nodes (3): CORS, fetch(), reply()

### Community 83 - "logos/build.mjs"
Cohesion: 0.25
Nodes (7): best, ch, from, list, ORDER, out, rank()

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
Cohesion: 0.06
Nodes (47): 29 décembre (20 h 40) : grands rendez-vous français, aged(), ALIAS, CC_RANK, channelIndex(), COMPS, CP, ctx() (+39 more)

### Community 92 - "store.js"
Cohesion: 0.14
Nodes (15): ask(), first(), mem, parse(), running, sec(), account, defaults (+7 more)

### Community 93 - "jobs"
Cohesion: 0.22
Nodes (9): jobs, web, windows, name, runs-on, timeout-minutes, name, runs-on (+1 more)

### Community 94 - "downloadsui.js"
Cohesion: 0.06
Nodes (82): 30 déc. 2026 : téléchargements hors connexion (Android téléphone et tablette), 30 déc. (après-midi) : Mo reçus sur le total, downloadsOnly(), estimate(), fileSize(), keep(), known(), secsOf() (+74 more)

### Community 95 - "ajout"
Cohesion: 0.18
Nodes (10): if, needs, permissions, runs-on, concurrency, group, ajout, name (+2 more)

### Community 96 - "on"
Cohesion: 0.18
Nodes (11): on, push, schedule, workflow_dispatch, workflow_run, branches, paths, cron (+3 more)

### Community 97 - "tests-supports.yml"
Cohesion: 0.11
Nodes (14): concurrency, cancel-in-progress, group, name, on, push, workflow_dispatch, permissions (+6 more)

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
Cohesion: 0.20
Nodes (3): create, FILM, { mpvKey }

### Community 105 - "tags.js"
Cohesion: 0.22
Nodes (9): GROUP, HEAD, langOf(), SEP, SEPE, STRONG_ANY, TAG, TAIL (+1 more)

### Community 106 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 107 - "epg.js"
Cohesion: 0.29
Nodes (10): idbGet(), busy, fresh(), get(), keyOf(), open(), peek(), save() (+2 more)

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

### Community 113 - "PlayerActivity"
Cohesion: 0.06
Nodes (3): PlayerActivity, GestureDetector.SimpleOnGestureListener, Frames.Listener

### Community 114 - "with"
Cohesion: 0.11
Nodes (18): jobs, preview, name, on, push, workflow_dispatch, permissions, contents (+10 more)

### Community 117 - "com.getcapacitor.PluginCall"
Cohesion: 0.10
Nodes (5): DownloadPlugin, HomeRowPlugin, NativePlayerPlugin, 27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows), Écrans de démarrage, installation, mise à jour (3 déc.)

### Community 119 - "with"
Cohesion: 0.05
Nodes (45): name, runs-on, steps, strategy, timeout-minutes, CHANNEL, arch, profile (+37 more)

### Community 120 - "android-connexion.mjs"
Cohesion: 0.21
Nodes (12): adb(), body, connect(), ev(), fails, key(), sh(), shot() (+4 more)

### Community 121 - "log"
Cohesion: 0.24
Nodes (6): proxied, lines, log(), mask(), save(), createPlayer()

### Community 123 - "vitest"
Cohesion: 0.18
Nodes (3): vitest, film, found

### Community 124 - "MiniPlayer.java"
Cohesion: 0.05
Nodes (5): Ahead, Player.Listener, MiniPlayer, ViewOutlineProvider, Player.Listener

### Community 125 - "gradlew script"
Cohesion: 0.14
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, workflow_dispatch, permissions (+3 more)

### Community 126 - "sport.test.js"
Cohesion: 0.10
Nodes (23): bigEvent(), EVENTS, plain(), clockOf(), compOf(), keysOf(), nick(), parseEvents() (+15 more)

### Community 127 - "package.json"
Cohesion: 0.06
Nodes (35): dependencies, @capacitor/android@^7.6.11, @capacitor/app@^7.1.2, @capacitor/core@^7.6.11, hls.js@1.5.17, mpegts.js@1.7.3, qrcode-generator@^2.0.4, devDependencies (+27 more)

### Community 128 - "with"
Cohesion: 0.15
Nodes (13): with, cache, cache-dependency-path, distribution, fetch-depth, fetch-tags, if-no-files-found, java-version (+5 more)

### Community 129 - "build_brand.py"
Cohesion: 0.12
Nodes (24): alpha_bbox(), android(), app_mark(), banner(), canvas(), circle_mask(), free_icon(), Hero (+16 more)

### Community 130 - "studios/build.mjs"
Cohesion: 0.16
Nodes (21): 1er janv. 2027 (soir) : une seule rangée « Studios », seulement les producteurs, ALL, ask(), BRANDS, madeBy(), madeQuery(), onProv(), STAMP (+13 more)

### Community 131 - "features.test.js"
Cohesion: 0.42
Nodes (8): login(), checkAccount(), day(), infoLine(), keepInfo(), readInfo(), trouble(), useLine()

### Community 132 - "norm"
Cohesion: 0.11
Nodes (36): brandRows(), BRANDS, capLive(), casing(), ccMem, ccOf(), chBase(), chName() (+28 more)

### Community 133 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 134 - "buildRows"
Cohesion: 0.26
Nodes (9): buildRows(), added(), sortItems(), sortOf(), SORTS, yearNum(), stuName(), ids() (+1 more)

### Community 136 - "avhead.js"
Cohesion: 0.21
Nodes (13): avatarKeep(), avatarLoad(), AVATARS, avatarTint(), avatarUrl(), find(), image(), kept() (+5 more)

### Community 138 - "telechargement-banc.yml"
Cohesion: 0.15
Nodes (12): jobs, telechargement, name, on, push, workflow_dispatch, permissions, contents (+4 more)

### Community 139 - "linkMatch"
Cohesion: 0.30
Nodes (12): athleteShows(), bare(), covers(), full(), has(), kinds(), linkMatch(), named() (+4 more)

### Community 140 - "playback.js"
Cohesion: 0.07
Nodes (92): 27 déc. 2026 : améliorations issues de l'audit par personas, ahead(), room(), spare(), stop(), serverTz(), streamUrl(), fmt() (+84 more)

### Community 141 - "steps"
Cohesion: 0.20
Nodes (10): FILM, IPTV_PASS, IPTV_URL, IPTV_USER, steps, env, name, run (+2 more)

### Community 142 - "film-test.yml"
Cohesion: 0.22
Nodes (8): concurrency, runs-on, timeout-minutes, jobs, film, name, permissions, contents

### Community 143 - "film"
Cohesion: 0.22
Nodes (9): default, description, film, on, push, workflow_dispatch, branches, paths (+1 more)

### Community 144 - "sportRows"
Cohesion: 0.20
Nodes (20): 29 déc. 2026 (nuit) : audit de toute l'app en mode TV, Tennis, loadKept, loadRuns(), matches(), tennisShows(), tennisTies(), loadTv(), busyPlaying() (+12 more)

### Community 145 - "cache.js"
Cohesion: 0.36
Nodes (8): fStore(), keepClear(), keepGet(), keepPrune(), keepSet(), kept(), openF(), clearTmdb()

### Community 146 - "windows"
Cohesion: 0.33
Nodes (6): MPV_SHA256, MPV_URL, windows, env, needs, runs-on

### Community 147 - "jobs"
Cohesion: 0.33
Nodes (6): jobs, version, build, label, outputs, runs-on

### Community 148 - "steps"
Cohesion: 0.25
Nodes (8): X, env, if, name, run, uses, working-directory, steps

### Community 149 - "tvguide.js"
Cohesion: 0.38
Nodes (6): 29 décembre (19 h) : aiguillage match → chaîne, guideState(), NAMES, sundayNight(), tvData(), tvProgs()

### Community 150 - "bande-annonce.mjs"
Cohesion: 0.20
Nodes (6): a, droid, etat(), sleep(), voir(), wait()

### Community 151 - "athletes.js"
Cohesion: 0.31
Nodes (10): cap(), findAthletes(), get(), kindOf(), memo, params(), parseAthletes(), rank() (+2 more)

### Community 152 - "État du projet (au 23 décembre 2026)"
Cohesion: 0.33
Nodes (5): Backlog (à faire plus tard, proprement), Outils installés pour économiser des jetons, Règles et pièges à retenir, À faire / idées, État du projet (au 23 décembre 2026)

### Community 162 - "publish"
Cohesion: 0.29
Nodes (7): publish, permissions, contents, if, needs, permissions, runs-on

## Knowledge Gaps
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `État du projet (au 5 décembre 2026)` connect `État du projet (au 5 décembre 2026)` to `potimarron.lua`, `PlayerActivity`, `api.js`, `quality.js`, `h`, `enrich`, `testbed/android.mjs`, `tvtab.js`, `mpv.js`, `main.js`, `avatars.js`, `profilesui.js`, `Lot « Direct, séries, réglages » (3 déc.)`, `settingsui.js`, `Frames`, `rows.js`, `$`, `openMatch`, `screens.js`, `studios.js`, `app.js`, `sportdata.js`, `downloadsui.js`, `PlayerActivity`, `com.getcapacitor.PluginCall`, `MiniPlayer.java`, `studios/build.mjs`, `features.test.js`, `norm`, `buildRows`, `linkMatch`, `playback.js`, `sportRows`, `cache.js`, `tvguide.js`?**
  _High betweenness centrality (0.217) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `PlayerActivity` (e.g. with `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé` and `27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows)`) actually correct?**
  _`PlayerActivity` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Should `potimarron.lua` be split into smaller, more focused modules?**
  _Cohesion score 0.05064429127959245 - nodes in this community are weakly interconnected._
- **Why does `Lot « Direct, séries, réglages » (3 déc.)` connect `Lot « Direct, séries, réglages » (3 déc.)` to `potimarron.lua`, `PlayerActivity.java`, `PlayerActivity`, `tmdb.js`, `quality.js`, `h`, `enrich`, `tvtab.js`, `nav.js`, `e2e/android.mjs`, `settingsui.js`, `État du projet (au 5 décembre 2026)`, `rows.js`, `$`, `screens.js`, `studios.js`, `app.js`, `sportdata.js`, `PlayerActivity`, `com.getcapacitor.PluginCall`, `norm`, `playback.js`?**
  _High betweenness centrality (0.120) - this node is a cross-community bridge._
- **Are the 94 inferred relationships involving `État du projet (au 5 décembre 2026)` (e.g. with `.reading()` and `.fill()`) actually correct?**
  _`État du projet (au 5 décembre 2026)` has 94 INFERRED edges - model-reasoned connections that need verification._
- **Should `DownloadService.java` be split into smaller, more focused modules?**
  _Cohesion score 0.09788359788359788 - nodes in this community are weakly interconnected._
- **Why does `PlayerActivity` connect `PlayerActivity` to `PlayerActivity.java`, `PlayerActivity`, `quality.js`, `Lot « Direct, séries, réglages » (3 déc.)`, `TvMode.java`, `Frames`, `État du projet (au 5 décembre 2026)`, `VlcPlayer`, `Pick`, `com.getcapacitor.PluginCall`, `PairPlugin.java`, `.remember`, `MiniPlayer.java`, `.loadStill`, `.resize`?**
  _High betweenness centrality (0.110) - this node is a cross-community bridge._