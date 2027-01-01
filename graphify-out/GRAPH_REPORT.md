# Graph Report - IPTV_MAX_HOMEMADE  (2027-01-01)

## Corpus Check
- 216 files · ~346,074 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .xml 9, .woff2 9, (none) 5)

## Summary
- 3676 nodes · 9688 edges · 159 communities (131 shown, 28 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 553 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `446390bc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- potimarron.lua
- teams.js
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
- profilesui.js
- build
- with
- Lot « Direct, séries, réglages » (3 déc.)
- settingsui.js
- TvMode.java
- steps
- jobs
- DownloadService
- Potimarron : rendu 3D, animation et logos
- native.js
- netdiag.js
- Frames
- env
- État du projet (au 5 décembre 2026)
- android.view.View
- models.py
- updates
- with
- integre.mjs
- lecteur
- rows.js
- steps
- livetv.js
- UpdatePlugin.java
- pumpkin/package.json
- tv_preview.sh
- boot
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
- release_notes.py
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
- downloads.test.js
- tags.js
- with
- epg.js
- mac
- relance
- .__init__
- release.yml
- mac
- .refresh
- with
- appareils3d/README.md
- env
- com.getcapacitor.PluginCall
- with
- android-connexion.mjs
- preview.js
- Player.Listener
- vitest
- MiniPlayer.java
- bande-annonce.yml
- sport.test.js
- package.json
- api
- build_brand.py
- studios/build.mjs
- features.test.js
- norm
- with
- demovod.js
- bg4k/README.md
- avhead.js
- Device
- telechargement-banc.yml
- pumpkin.js
- playback.js
- scripts
- core.test.js
- steps
- sportRows
- cache.js
- dlsize.js
- include
- steps
- tvguide.js
- bande-annonce.mjs
- athletes.js
- État du projet (au 23 décembre 2026)
- on
- android
- avatars/README.md
- heroui.js
- .resize
- publish

## God Nodes (most connected - your core abstractions)
1. `PlayerActivity` - 179 edges
2. `$` - 125 edges
3. `h()` - 99 edges
4. `focus()` - 79 edges
5. `open()` - 75 edges
6. `esc()` - 68 edges
7. `norm()` - 52 edges
8. `current()` - 48 edges
9. `sportRows()` - 48 edges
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
- 2-file cycle: `src/livetv.js -> src/playback.js -> src/livetv.js`
- 2-file cycle: `src/livetv.js -> src/rows.js -> src/livetv.js`

## Communities (159 total, 28 thin omitted)

### Community 0 - "potimarron.lua"
Cohesion: 0.05
Nodes (135): a2(), activity(), add_volume(), av_apply(), av_options(), behind(), behind_s(), best_sub() (+127 more)

### Community 1 - "teams.js"
Cohesion: 0.14
Nodes (19): matchInfo(), mem, num(), parseInfo(), RES, STATS, ESPN, frName() (+11 more)

### Community 4 - "PlayerActivity"
Cohesion: 0.06
Nodes (4): PlayerActivity, 28 déc. 2026 : sélection des épisodes, 28 déc. 2026 : vignettes des épisodes dans les lecteurs, Lecteur (Android / TV / Windows)

### Community 5 - "api.js"
Cohesion: 0.12
Nodes (28): 30 déc. 2026 : moins d'appels au serveur du fournisseur, base(), bgQ, bgRun(), call(), decEpg(), defaultProxy(), DEMO_M3U (+20 more)

### Community 6 - "tmdb.js"
Cohesion: 0.10
Nodes (25): AFTER_DET, cache, cap1(), collMem, DEF, detailMem, flush(), FR (+17 more)

### Community 7 - "download.mjs"
Cohesion: 0.17
Nodes (18): adb(), connect(), consoleLines, diag(), ev(), front(), home(), inPlayer() (+10 more)

### Community 8 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 9 - "quality.js"
Cohesion: 0.08
Nodes (38): ALIAS, aliases(), AUDIO_TAGS, BARE_RE, bestTitle(), BKP_RE, catsOf(), compact() (+30 more)

### Community 10 - "h"
Cohesion: 0.08
Nodes (53): 22 déc. (suite) : la suite après la lecture, app, askVersion(), backToCard(), byRating(), chooseSeason(), closeDetail(), episodesOf() (+45 more)

### Community 11 - "enrich"
Cohesion: 0.17
Nodes (26): bestTrailer(), bound(), collection(), details(), enrich(), free(), img(), keepLast() (+18 more)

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
Cohesion: 0.12
Nodes (38): 29 décembre (minuit) : tuiles de match neutres, face à face, isLive(), isSoon(), langOf(), isAthlete(), isTeam(), teamKey(), teams() (+30 more)

### Community 17 - "tvtab.js"
Cohesion: 0.20
Nodes (27): 29-30 décembre (nuit) : onglet TV refait, quatre vues, 30 déc. 2026 : onglet TV adapté à chaque support, preloadWarm(), eventInfo(), hm(), tint(), isLiked(), likes() (+19 more)

### Community 18 - "nav.js"
Cohesion: 0.11
Nodes (35): ahead(), centerX(), closestX(), endGlide(), gapTo(), gcRef(), glide(), glideOf() (+27 more)

### Community 19 - "e2e/android.mjs"
Cohesion: 0.13
Nodes (19): adb(), bad, connect(), KEYS, waiting, click(), count(), report() (+11 more)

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
Cohesion: 0.08
Nodes (28): mpvKey(), NAMES, { app, BrowserWindow, ipcMain, protocol, net, session, dialog, Menu, shell, Notification }, { autoUpdater }, checkNow(), createWindow(), downloadNow(), downloads() (+20 more)

### Community 29 - "package.json"
Cohesion: 0.17
Nodes (12): devDependencies, @capacitor/cli@^7.6.11, jsdom@^25.0.1, terser@5.36.0, vite@5.4.11, @vitejs/plugin-legacy@5.4.3, vitest@^2.1.9, @capacitor/cli (+4 more)

### Community 30 - "render.js"
Cohesion: 0.11
Nodes (13): { chromium }, fs, http, MIME, path, [prefix, part = 'all', yawsArg = '0', w = '900', h = '900', pitch = '0', n = '6'], srv, runall.sh script (+5 more)

### Community 31 - "profilesui.js"
Cohesion: 0.05
Nodes (83): 1er janv. 2027 (22 h) : images de profil, 1er janv. 2027 (soir) : « Qui regarde ? » façon Netflix, 28 déc. 2026 : avancement des épisodes, avatarKeep(), avatarLoad(), AVATARS, avatarTint(), avatarUrl() (+75 more)

### Community 32 - "build"
Cohesion: 0.07
Nodes (30): artifactName, build, appId, appImage, dmg, extraResources, files, linux (+22 more)

### Community 33 - "with"
Cohesion: 0.10
Nodes (26): steps, steps, continue-on-error, id, if, name, run, shell (+18 more)

### Community 34 - "Lot « Direct, séries, réglages » (3 déc.)"
Cohesion: 0.10
Nodes (62): Lot « Direct, séries, réglages » (3 déc.), Où on en est, buildCatalogPane(), leadItem(), prebuild(), showTab(), warmUp(), actorView() (+54 more)

### Community 35 - "settingsui.js"
Cohesion: 0.06
Nodes (80): applyText(), catBar(), pickCat(), pickSort(), chooseSheet(), takeOver(), esc(), h() (+72 more)

### Community 36 - "TvMode.java"
Cohesion: 0.07
Nodes (6): Bar, Icon, BridgeWebChromeClient, Slider, TvMode, Remote

### Community 37 - "steps"
Cohesion: 0.08
Nodes (23): concurrency, cancel-in-progress, group, jobs, windows, name, on, push (+15 more)

### Community 38 - "jobs"
Cohesion: 0.11
Nodes (18): env, needs, runs-on, APP_BUILD, APP_VERSION, MPV_SHA256, MPV_URL, jobs (+10 more)

### Community 39 - "DownloadService"
Cohesion: 0.17
Nodes (3): DownloadService, Job, Listener

### Community 40 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.18
Nodes (12): { app, shell }, buildOf(), download(), fetchUpdate(), find(), fs, getJson(), https (+4 more)

### Community 41 - "native.js"
Cohesion: 0.13
Nodes (29): ahead(), room(), spare(), stop(), armMini(), enabled(), free(), mark() (+21 more)

### Community 42 - "netdiag.js"
Cohesion: 0.33
Nodes (4): diagnose(), dns, net, tcp()

### Community 43 - "Frames"
Cohesion: 0.09
Nodes (3): Frames, Listener, Frames.Listener

### Community 44 - "env"
Cohesion: 0.17
Nodes (12): GH_TOKEN, KEYSTORE_B64, KEYSTORE_PASSWORD, LABEL, VERSION, VERSION_LABEL, VITE_BUILD, VITE_PROXY_URL (+4 more)

### Community 45 - "État du projet (au 5 décembre 2026)"
Cohesion: 0.06
Nodes (37): 10 déc. 2026 : synchronisation réactivée, 22 déc. : démo réelle, audit navigation, ouverture épurée, 22 déc. (suite) : tests par support, irritants, aperçu au doigt, 24 déc. 2026 : ménage du dépôt (rien de visible), 24 déc. 2026 : pages Télécharger et installation Mac refaites, 27 déc. 2026 : APK Android allégé (bibliothèques natives compressées), 27 déc. 2026 : Réglages épurés et aperçu des sous-titres, 27 déc. 2026 (soir) : avance maintenue, Échap, fin d'épisode (+29 more)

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
Cohesion: 0.10
Nodes (37): catSel, picked(), sortSel, cleanCat(), epPct(), epRec(), epResume(), HEART (+29 more)

### Community 53 - "steps"
Cohesion: 0.09
Nodes (21): env, runs-on, steps, CF_ACCOUNT, CF_TOKEN, jobs, deploy, name (+13 more)

### Community 54 - "livetv.js"
Cohesion: 0.16
Nodes (24): chName(), isSportCh(), current(), findChannels(), keyOf(), liveSearchBar(), draw(), rankMap() (+16 more)

### Community 55 - "UpdatePlugin.java"
Cohesion: 0.13
Nodes (7): UpdatePlugin, graphify, Potimarron TV : consignes pour Claude, Règles, Structure, Vérifier, Économiser les jetons

### Community 56 - "pumpkin/package.json"
Cohesion: 0.40
Nodes (4): description, name, private, type

### Community 57 - "tv_preview.sh"
Cohesion: 0.90
Nodes (4): key(), pistes(), tv_preview.sh script, shot()

### Community 58 - "boot"
Cohesion: 0.11
Nodes (25): VlcPlayerActivity, 23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé, Performance et cache (3 déc.), loadCatalog(), loadM3u(), boot(), catAt(), catSig() (+17 more)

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
Cohesion: 0.33
Nodes (12): calm(), closeAudio(), holdHome(), leaver(), mount(), node(), prepareAudio(), progressUI() (+4 more)

### Community 75 - "studios.js"
Cohesion: 0.14
Nodes (32): ckey(), panes, swapStudio(), fillTitles(), sagaInCatalog(), titleMap(), titlesReady(), titleState() (+24 more)

### Community 76 - "downloads.test.js"
Cohesion: 0.22
Nodes (10): api(), calls, cats(), epg(), live, now(), server, sport (+2 more)

### Community 77 - "app.js"
Cohesion: 0.09
Nodes (37): 30 déc. (20 h 30) : connexion sur TV, applyMenu(), clearCat(), demoAsked, dlButton(), dlDone(), dlWire(), dropPane() (+29 more)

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
Cohesion: 0.19
Nodes (10): fillLogos(), index(), liveKey(), best, ch, from, list, ORDER (+2 more)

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
Nodes (61): 29 décembre (20 h 40) : grands rendez-vous français, aged(), ALIAS, athleteShows(), bare(), CC_RANK, channelIndex(), COMPS (+53 more)

### Community 93 - "jobs"
Cohesion: 0.22
Nodes (9): jobs, web, windows, name, runs-on, timeout-minutes, name, runs-on (+1 more)

### Community 94 - "downloadsui.js"
Cohesion: 0.06
Nodes (84): 30 déc. 2026 : téléchargements hors connexion (Android téléphone et tablette), streamUrl(), dlBadge(), downloadsOnly(), again(), all(), amend(), amount() (+76 more)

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

### Community 105 - "tags.js"
Cohesion: 0.22
Nodes (9): GROUP, HEAD, langOf(), SEP, SEPE, STRONG_ANY, TAG, TAIL (+1 more)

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
Cohesion: 0.18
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
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 120 - "android-connexion.mjs"
Cohesion: 0.21
Nodes (12): adb(), body, connect(), ev(), fails, key(), sh(), shot() (+4 more)

### Community 121 - "preview.js"
Cohesion: 0.22
Nodes (17): 14 déc. 2026 (soir) : aperçu des chaînes, 29 décembre : préchargement (programmes, matchs, vignettes), loadArt(), liveNow(), playerOpen(), createPlayer(), ago(), applySnap() (+9 more)

### Community 123 - "vitest"
Cohesion: 0.12
Nodes (9): vitest, added(), sortItems(), SORTS, yearNum(), film, found, ids() (+1 more)

### Community 124 - "MiniPlayer.java"
Cohesion: 0.05
Nodes (5): Ahead, Player.Listener, MiniPlayer, ViewOutlineProvider, DefaultRenderersFactory

### Community 125 - "bande-annonce.yml"
Cohesion: 0.14
Nodes (13): concurrency, cancel-in-progress, group, jobs, linux, web, runs-on, timeout-minutes (+5 more)

### Community 126 - "sport.test.js"
Cohesion: 0.11
Nodes (20): bigEvent(), EVENTS, plain(), clockOf(), compOf(), parseEvents(), parseRuns(), at() (+12 more)

### Community 127 - "package.json"
Cohesion: 0.15
Nodes (17): dependencies, @capacitor/android@^7.6.11, @capacitor/app@^7.1.2, @capacitor/core@^7.6.11, hls.js@1.5.17, mpegts.js@1.7.3, qrcode-generator@^2.0.4, name (+9 more)

### Community 129 - "build_brand.py"
Cohesion: 0.12
Nodes (24): alpha_bbox(), android(), app_mark(), banner(), canvas(), circle_mask(), free_icon(), Hero (+16 more)

### Community 130 - "studios/build.mjs"
Cohesion: 0.16
Nodes (21): 1er janv. 2027 (soir) : une seule rangée « Studios », seulement les producteurs, ALL, ask(), BRANDS, madeBy(), madeQuery(), onProv(), STAMP (+13 more)

### Community 131 - "features.test.js"
Cohesion: 0.28
Nodes (13): 27 déc. 2026 : améliorations issues de l'audit par personas, httpCause(), login(), whyNot(), checkAccount(), kv, busyLine(), day() (+5 more)

### Community 132 - "norm"
Cohesion: 0.16
Nodes (22): brandRows(), BRANDS, capLive(), casing(), ccMem, ccOf(), chBase(), CLASSIC (+14 more)

### Community 133 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 134 - "demovod.js"
Cohesion: 0.48
Nodes (6): demoEpisodes(), demoVod(), img(), MOVIES, SHOWS, url()

### Community 136 - "avhead.js"
Cohesion: 0.21
Nodes (13): avatarKeep(), avatarLoad(), AVATARS, avatarTint(), avatarUrl(), find(), image(), kept() (+5 more)

### Community 138 - "telechargement-banc.yml"
Cohesion: 0.15
Nodes (12): jobs, telechargement, name, on, push, workflow_dispatch, permissions, contents (+4 more)

### Community 139 - "pumpkin.js"
Cohesion: 0.22
Nodes (7): canPair, logo(), pairStart(), cnReady(), cnSprites, loading, markUrl

### Community 140 - "playback.js"
Cohesion: 0.09
Nodes (78): $, fmt(), publishHome(), marksOf(), pack(), usable(), canReplay(), liveRange() (+70 more)

### Community 141 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, preview, test

### Community 142 - "core.test.js"
Cohesion: 0.43
Nodes (5): 30 déc. (matin) : « Serveur injoignable » et téléchargements, connect(), parseAccount(), replayUrl(), serverStamp()

### Community 143 - "steps"
Cohesion: 0.31
Nodes (10): steps, CHANNEL, steps, env, if, name, run, uses (+2 more)

### Community 144 - "sportRows"
Cohesion: 0.19
Nodes (21): 29 déc. 2026 (nuit) : audit de toute l'app en mode TV, Tennis, 29 décembre (suite) : gros matchs, épisodes, démarrage, isBig(), loadKept, loadRuns(), matches(), tennisShows(), tennisTies() (+13 more)

### Community 145 - "cache.js"
Cohesion: 0.42
Nodes (7): fStore(), keepClear(), keepGet(), keepPrune(), keepSet(), kept(), openF()

### Community 146 - "dlsize.js"
Cohesion: 0.42
Nodes (8): estimate(), fileSize(), keep(), known(), secsOf(), sumSizes(), downloading(), headSize()

### Community 147 - "include"
Cohesion: 0.25
Nodes (8): strategy, arch, profile, support, target, include, fail-fast, matrix

### Community 148 - "steps"
Cohesion: 0.25
Nodes (8): X, env, if, name, run, uses, working-directory, steps

### Community 149 - "tvguide.js"
Cohesion: 0.38
Nodes (6): 29 décembre (19 h) : aiguillage match → chaîne, guideState(), NAMES, sundayNight(), tvData(), tvProgs()

### Community 150 - "bande-annonce.mjs"
Cohesion: 0.11
Nodes (10): a, droid, etat(), sleep(), voir(), wait(), { chromium }, server (+2 more)

### Community 151 - "athletes.js"
Cohesion: 0.36
Nodes (9): cap(), findAthletes(), get(), kindOf(), memo, params(), parseAthletes(), rank() (+1 more)

### Community 152 - "État du projet (au 23 décembre 2026)"
Cohesion: 0.33
Nodes (5): Backlog (à faire plus tard, proprement), Outils installés pour économiser des jetons, Règles et pièges à retenir, À faire / idées, État du projet (au 23 décembre 2026)

### Community 153 - "on"
Cohesion: 0.40
Nodes (5): on, push, workflow_dispatch, branches, paths

### Community 154 - "android"
Cohesion: 0.50
Nodes (4): name, runs-on, timeout-minutes, android

### Community 156 - "heroui.js"
Cohesion: 0.16
Nodes (22): ask(), FRESH, full(), info(), infoQuiet(), infoReady(), keyOf(), mem (+14 more)

### Community 162 - "publish"
Cohesion: 0.29
Nodes (7): publish, permissions, contents, if, needs, permissions, runs-on

## Knowledge Gaps
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `État du projet (au 5 décembre 2026)` connect `État du projet (au 5 décembre 2026)` to `potimarron.lua`, `PlayerActivity`, `api.js`, `h`, `enrich`, `testbed/android.mjs`, `tvpage.js`, `tvtab.js`, `mpv.js`, `main.js`, `profilesui.js`, `Lot « Direct, séries, réglages » (3 déc.)`, `settingsui.js`, `native.js`, `Frames`, `android.view.View`, `rows.js`, `livetv.js`, `boot`, `screens.js`, `studios.js`, `app.js`, `sportdata.js`, `downloadsui.js`, `.refresh`, `com.getcapacitor.PluginCall`, `preview.js`, `MiniPlayer.java`, `studios/build.mjs`, `features.test.js`, `norm`, `playback.js`, `core.test.js`, `sportRows`, `cache.js`, `tvguide.js`?**
  _High betweenness centrality (0.252) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `PlayerActivity` (e.g. with `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé` and `27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows)`) actually correct?**
  _`PlayerActivity` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Should `potimarron.lua` be split into smaller, more focused modules?**
  _Cohesion score 0.05064429127959245 - nodes in this community are weakly interconnected._
- **Why does `PlayerActivity` connect `PlayerActivity` to `PlayerActivity.java`, `Lot « Direct, séries, réglages » (3 déc.)`, `TvMode.java`, `Frames`, `État du projet (au 5 décembre 2026)`, `android.view.View`, `boot`, `VlcPlayer`, `Pick`, `.refresh`, `com.getcapacitor.PluginCall`, `PairPlugin.java`, `Player.Listener`, `MiniPlayer.java`, `.resize`?**
  _High betweenness centrality (0.148) - this node is a cross-community bridge._
- **Are the 95 inferred relationships involving `État du projet (au 5 décembre 2026)` (e.g. with `.reading()` and `.fill()`) actually correct?**
  _`État du projet (au 5 décembre 2026)` has 95 INFERRED edges - model-reasoned connections that need verification._
- **Should `teams.js` be split into smaller, more focused modules?**
  _Cohesion score 0.1383399209486166 - nodes in this community are weakly interconnected._
- **Why does `Lot « Direct, séries, réglages » (3 déc.)` connect `Lot « Direct, séries, réglages » (3 déc.)` to `potimarron.lua`, `teams.js`, `PlayerActivity.java`, `PlayerActivity`, `api.js`, `tmdb.js`, `h`, `enrich`, `tvtab.js`, `nav.js`, `settingsui.js`, `TvMode.java`, `Frames`, `État du projet (au 5 décembre 2026)`, `android.view.View`, `rows.js`, `livetv.js`, `boot`, `screens.js`, `studios.js`, `app.js`, `downloads.test.js`, `.refresh`, `com.getcapacitor.PluginCall`, `preview.js`, `MiniPlayer.java`, `norm`, `playback.js`, `heroui.js`?**
  _High betweenness centrality (0.107) - this node is a cross-community bridge._