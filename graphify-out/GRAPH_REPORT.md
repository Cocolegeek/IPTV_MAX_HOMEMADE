# Graph Report - IPTV_MAX_HOMEMADE  (2026-12-29)

## Corpus Check
- 149 files · ~196,098 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 33 file(s) not represented in the graph (top: .xml 9, .woff2 9, (none) 5)

## Summary
- 2592 nodes · 6411 edges · 136 communities (113 shown, 23 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 374 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `695424d0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- potimarron.lua
- focus
- norm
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
- groupLive
- render.js
- playback.js
- build
- with
- steps
- app.js
- Icon
- build.mjs
- android
- Lot « Direct, séries, réglages » (3 déc.)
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
- touchui.js
- steps
- searchui.js
- gradlew script
- pumpkin/package.json
- tv_preview.sh
- gradlew script
- fetch
- .claude/CLAUDE.md
- detailui.js
- build_brand.py
- env
- VlcPlayer
- steps
- steps
- reprise.mjs
- features.test.js
- package.json
- Potimarron : rendu 3D, animation et logos
- store.js
- e2e/README.md
- release_notes.py
- notes-neutres.yml
- mac-lecture.cjs
- worker-sync/sync.js
- .buildPanel
- MainActivity.java
- film_test.sh
- android
- ordinateur.mjs
- steps
- server.mjs
- sportdata.js
- draw_bottom
- redraw
- jobs
- stroke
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
- screens.js
- sport.test.js
- channels.js
- mac
- relance
- .__init__
- release.yml
- mac
- .onStart
- core.test.js
- appareils3d/README.md
- env
- subscription.js
- livetv.js
- k_enter
- État du projet (au 23 décembre 2026)
- demovod.js
- preview.js
- plainGet
- banc-essai.yml
- log
- android.view.ScaleGestureDetector
- lecture
- linkMatch
- catalog.test.js
- av_options
- steps
- store.js
- 23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé
- on
- bg4k/README.md

## God Nodes (most connected - your core abstractions)
1. `PlayerActivity` - 160 edges
2. `$` - 99 edges
3. `h()` - 71 edges
4. `focus()` - 59 edges
5. `open()` - 56 edges
6. `esc()` - 50 edges
7. `norm()` - 41 edges
8. `VlcPlayer` - 41 edges
9. `redraw()` - 40 edges
10. `playOnDevice()` - 35 edges

## Surprising Connections (you probably didn't know these)
- `Nom et design (3 déc.)` --references--> `logoMark()`  [INFERRED]
  docs/HISTORIQUE.md → src/screens.js
- `Lot « Direct, séries, réglages » (3 déc.)` --references--> `swBuild()`  [INFERRED]
  docs/HISTORIQUE.md → vite.config.js
- `Ce que fabrique `build_brand.py`` --references--> `logoMark()`  [INFERRED]
  tools/pumpkin/README.md → src/screens.js
- `État du projet (au 5 décembre 2026)` --references--> `netCause()`  [INFERRED]
  docs/HISTORIQUE.md → src/api.js
- `27 déc. 2026 : améliorations issues de l'audit par personas` --references--> `httpCause()`  [INFERRED]
  docs/HISTORIQUE.md → src/api.js

## Import Cycles
- 2-file cycle: `src/app.js -> src/detailui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/discover.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/heroui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/livetv.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/playback.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/profilesui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/rows.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/settingsui.js -> src/app.js`
- 2-file cycle: `src/app.js -> src/tvpage.js -> src/app.js`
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

## Communities (136 total, 23 thin omitted)

### Community 0 - "potimarron.lua"
Cohesion: 0.11
Nodes (34): activity(), behind(), behind_s(), cycle_aspect(), ep_title(), esc(), go_live(), goto_index() (+26 more)

### Community 1 - "focus"
Cohesion: 0.19
Nodes (19): app, guideList(), guideMenu(), mem, minutes(), focus(), pairBack(), asked (+11 more)

### Community 2 - "norm"
Cohesion: 0.30
Nodes (12): isHome(), findChannels(), keyOf(), rankMap(), textCol(), liveFlat(), builder(), distance() (+4 more)

### Community 4 - "PlayerActivity"
Cohesion: 0.06
Nodes (3): PlayerActivity, 27 déc. 2026 (soir) : avance maintenue, Échap, fin d'épisode, 28 déc. 2026 : vignettes des épisodes dans les lecteurs

### Community 5 - "api.js"
Cohesion: 0.12
Nodes (30): base(), bgChain, call(), decEpg(), defaultProxy(), DEMO_M3U, demoCatalog(), demoSeries() (+22 more)

### Community 6 - "tmdb.js"
Cohesion: 0.10
Nodes (29): AFTER_DET, bestTrailer(), cache, cap1(), collMem, DEF, detailMem, flush() (+21 more)

### Community 8 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 9 - "quality.js"
Cohesion: 0.09
Nodes (37): ALIAS, aliases(), AUDIO_TAGS, BARE_RE, bestTitle(), BKP_RE, catsOf(), compact() (+29 more)

### Community 10 - "UpdatePlugin.java"
Cohesion: 0.07
Nodes (11): HomeRowPlugin, NativePlayerPlugin, UpdatePlugin, graphify, Potimarron TV : consignes pour Claude, Règles, Structure, Vérifier (+3 more)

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
Cohesion: 0.21
Nodes (30): adb(), alive(), attach(), connect(), consoleLines, diag(), endShots(), episodesShots() (+22 more)

### Community 15 - "rows.js"
Cohesion: 0.11
Nodes (41): 28 déc. 2026 : avancement des épisodes, catSel, homeRowInit(), launch(), publishHome(), epPct(), epRec(), epResume() (+33 more)

### Community 16 - "tvpage.js"
Cohesion: 0.14
Nodes (37): preloadWarm(), hash(), epgNow(), getImage(), guideState(), isLive(), isSoon(), busyPlaying() (+29 more)

### Community 17 - "app.js"
Cohesion: 0.13
Nodes (33): boot(), catAt(), catSig(), ckey(), demoAsked, dropPane(), failView(), firstFrame() (+25 more)

### Community 18 - "nav.js"
Cohesion: 0.16
Nodes (24): centerX(), closestX(), goBackTrail(), handlers, inRail(), liveMove(), liveTop(), map (+16 more)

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
Cohesion: 0.12
Nodes (18): { app, BrowserWindow, ipcMain, protocol, net, session, dialog, Menu, shell }, { autoUpdater }, checkNow(), createWindow(), downloadNow(), logFile(), macCheck(), macDownload() (+10 more)

### Community 29 - "groupLive"
Cohesion: 0.25
Nodes (10): Performance et cache (3 déc.), fillLogos(), index(), baseName(), cleanName(), groupLive(), idCmp(), liveKey() (+2 more)

### Community 30 - "render.js"
Cohesion: 0.11
Nodes (13): { chromium }, fs, http, MIME, path, [prefix, part = 'all', yawsArg = '0', w = '900', h = '900', pitch = '0', n = '6'], srv, runall.sh script (+5 more)

### Community 31 - "playback.js"
Cohesion: 0.11
Nodes (34): 27 déc. 2026 : améliorations issues de l'audit par personas, login(), sagaInCatalog(), loadArt(), isNative, isPhone, isTv, onNativeBack() (+26 more)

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
Cohesion: 0.07
Nodes (53): 27 déc. 2026 : Réglages épurés et aperçu des sous-titres, applyMenu(), applyText(), idbSet(), logText(), fillNotes(), abList(), aboutView() (+45 more)

### Community 36 - "Icon"
Cohesion: 0.14
Nodes (5): Bar, Icon, View.OnLayoutChangeListener, android.view.ViewOutlineProvider, Slider

### Community 37 - "build.mjs"
Cohesion: 0.25
Nodes (7): best, ch, from, list, ORDER, out, rank()

### Community 38 - "android"
Cohesion: 0.33
Nodes (6): env, needs, runs-on, APP_BUILD, APP_VERSION, android

### Community 39 - "Lot « Direct, séries, réglages » (3 déc.)"
Cohesion: 0.13
Nodes (48): Lecteur (Android / TV / Windows), Lot « Direct, séries, réglages » (3 déc.), buildCatalogPane(), catBar(), pickCat(), prebuild(), idbGet(), cleanCat() (+40 more)

### Community 40 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.18
Nodes (12): { app, shell }, buildOf(), download(), fetchUpdate(), find(), fs, getJson(), https (+4 more)

### Community 41 - "État du projet (au 5 décembre 2026)"
Cohesion: 0.10
Nodes (21): av_apply(), 10 déc. 2026 : synchronisation réactivée, 22 déc. : démo réelle, audit navigation, ouverture épurée, 22 déc. (suite) : tests par support, irritants, aperçu au doigt, 24 déc. 2026 : ménage du dépôt (rien de visible), 24 déc. 2026 : pages Télécharger et installation Mac refaites, 27 déc. 2026 : APK Android allégé (bibliothèques natives compressées), 28 déc. 2026 : repères exacts TheIntroDB (+13 more)

### Community 42 - "netdiag.js"
Cohesion: 0.33
Nodes (4): diagnose(), dns, net, tcp()

### Community 43 - "jobs"
Cohesion: 0.20
Nodes (10): jobs, publish, version, build, label, if, needs, runs-on (+2 more)

### Community 44 - "env"
Cohesion: 0.17
Nodes (12): GH_TOKEN, KEYSTORE_B64, KEYSTORE_PASSWORD, LABEL, VERSION, VERSION_LABEL, VITE_BUILD, VITE_PROXY_URL (+4 more)

### Community 46 - "banner"
Cohesion: 0.17
Nodes (11): alpha_bbox(), app_mark(), banner(), canvas(), free_icon(), Hero, over(), shadow_layer() (+3 more)

### Community 48 - "updates"
Cohesion: 0.25
Nodes (7): interval, updates, directory, open-pull-requests-limit, package-ecosystem, schedule, version

### Community 49 - "with"
Cohesion: 0.12
Nodes (16): with, api-level, arch, cache, cache-dependency-path, disable-animations, distribution, emulator-options (+8 more)

### Community 50 - "windows"
Cohesion: 0.33
Nodes (6): MPV_SHA256, MPV_URL, windows, env, needs, runs-on

### Community 51 - "lecteur"
Cohesion: 0.11
Nodes (18): GH_TOKEN, jobs, lecteur, runs-on, steps, strategy, timeout-minutes, os (+10 more)

### Community 52 - "touchui.js"
Cohesion: 0.09
Nodes (59): shortEpg(), streamUrl(), fmt(), hm(), EYE, ICONS, TI, first() (+51 more)

### Community 53 - "steps"
Cohesion: 0.09
Nodes (21): env, runs-on, steps, CF_ACCOUNT, CF_TOKEN, jobs, deploy, name (+13 more)

### Community 54 - "searchui.js"
Cohesion: 0.14
Nodes (35): panes, byAdded(), byRating(), creditLookup(), nearInCatalog(), similarTo(), top(), discoverRows() (+27 more)

### Community 55 - "gradlew script"
Cohesion: 0.28
Nodes (4): jobs, name, permissions, contents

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
Nodes (48): 22 déc. (suite) : la suite après la lecture, vodInfo(), actorView(), backToCard(), closeDetail(), episodesOf(), fillTitles(), I_CHECK (+40 more)

### Community 68 - "build_brand.py"
Cohesion: 0.19
Nodes (12): android(), circle_mask(), path(), radial(), rounded_mask(), save_png(), tile(), to_img() (+4 more)

### Community 69 - "env"
Cohesion: 0.15
Nodes (17): steps, ESSAI, GH_TOKEN, TAG, VITE_PROXY_URL, VITE_SYNC_URL, VITE_TMDB_KEY, steps (+9 more)

### Community 71 - "steps"
Cohesion: 0.22
Nodes (9): preview, runs-on, steps, timeout-minutes, if, name, run, uses (+1 more)

### Community 72 - "steps"
Cohesion: 0.17
Nodes (17): steps, GH_TOKEN, VITE_PROXY_URL, VITE_SYNC_URL, VITE_TMDB_KEY, steps, steps, continue-on-error (+9 more)

### Community 73 - "reprise.mjs"
Cohesion: 0.14
Nodes (12): acct, cases, data, { _electron }, exe, film, FILMS, frame (+4 more)

### Community 74 - "features.test.js"
Cohesion: 0.44
Nodes (10): addProfile(), clean(), currentProfile(), dropProfile(), isMain(), nameError(), OWN, profiles() (+2 more)

### Community 75 - "package.json"
Cohesion: 0.06
Nodes (34): dependencies, @capacitor/android@^7.6.11, @capacitor/app@^7.1.2, @capacitor/core@^7.6.11, hls.js@1.5.17, mpegts.js@1.7.3, devDependencies, @capacitor/cli@^7.6.11 (+26 more)

### Community 76 - "Potimarron : rendu 3D, animation et logos"
Cohesion: 0.29
Nodes (5): mono_layer(), part(), Ce que fabrique `build_brand.py`, Potimarron : rendu 3D, animation et logos, Refaire les images après un changement (couleur, forme, éclairage dans `scene.html`)

### Community 77 - "store.js"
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

### Community 90 - "sportdata.js"
Cohesion: 0.09
Nodes (31): ALIAS, CC_RANK, channelIndex(), COMPS, ctx(), DZ_ES, DZ_IT, feed() (+23 more)

### Community 91 - "draw_bottom"
Cohesion: 0.22
Nodes (30): a2(), button(), c3(), circ(), clamp(), draw_bottom(), draw_bottom_vod(), draw_center() (+22 more)

### Community 92 - "redraw"
Cohesion: 0.13
Nodes (26): add_volume(), channel(), close_menu(), k_back(), k_down(), k_up(), langs_pick(), langs_rows() (+18 more)

### Community 93 - "jobs"
Cohesion: 0.22
Nodes (9): jobs, web, windows, name, runs-on, timeout-minutes, name, runs-on (+1 more)

### Community 94 - "stroke"
Cohesion: 0.24
Nodes (20): f1(), ICON.aspect(), ICON.back(), ICON.cc(), ICON.check(), ICON.chev(), ICON.fullscreen(), ICON.gear() (+12 more)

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
Cohesion: 0.43
Nodes (6): finish(), load(), { nativeImage, net }, sources, still(), vivid()

### Community 105 - "screens.js"
Cohesion: 0.20
Nodes (15): cnSprites, loading, markUrl, calm(), closeAudio(), holdHome(), leaver(), mount() (+7 more)

### Community 106 - "sport.test.js"
Cohesion: 0.14
Nodes (15): clockOf(), compOf(), keysOf(), nick(), nickName(), parseEvents(), teamKeys(), at() (+7 more)

### Community 107 - "channels.js"
Cohesion: 0.23
Nodes (14): brandRows(), BRANDS, capLive(), casing(), ccMem, ccOf(), chBase(), eventInfo() (+6 more)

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
Cohesion: 0.17
Nodes (11): concurrency, group, name, on, push, workflow_dispatch, permissions, contents (+3 more)

### Community 112 - "mac"
Cohesion: 0.40
Nodes (5): mac, continue-on-error, name, runs-on, timeout-minutes

### Community 114 - "core.test.js"
Cohesion: 0.70
Nodes (3): parseAccount(), replayUrl(), serverStamp()

### Community 117 - "subscription.js"
Cohesion: 0.42
Nodes (8): kv, busyLine(), day(), infoLine(), keepInfo(), readInfo(), trouble(), useLine()

### Community 118 - "livetv.js"
Cohesion: 0.19
Nodes (14): chName(), isSportCh(), LIVE_GROUPS, PRIO, epgAlts(), epgLive, epgMem, epgWait (+6 more)

### Community 119 - "k_enter"
Cohesion: 0.19
Nodes (14): draw_top_vod(), exact_now(), intro_chapter(), intro_due(), k_enter(), learn(), learn_early(), marks_now() (+6 more)

### Community 120 - "État du projet (au 23 décembre 2026)"
Cohesion: 0.33
Nodes (5): Backlog (à faire plus tard, proprement), Outils installés pour économiser des jetons, Règles et pièges à retenir, À faire / idées, État du projet (au 23 décembre 2026)

### Community 121 - "demovod.js"
Cohesion: 0.48
Nodes (6): demoEpisodes(), demoVod(), img(), MOVIES, SHOWS, url()

### Community 122 - "preview.js"
Cohesion: 0.30
Nodes (12): 14 déc. 2026 (soir) : aperçu des chaînes, liveNow(), createPlayer(), ago(), applySnap(), armPreview(), keep(), snapOf() (+4 more)

### Community 124 - "banc-essai.yml"
Cohesion: 0.15
Nodes (12): concurrency, cancel-in-progress, group, jobs, name, on, push, workflow_dispatch (+4 more)

### Community 125 - "log"
Cohesion: 0.31
Nodes (4): lines, log(), mask(), save()

### Community 127 - "lecture"
Cohesion: 0.17
Nodes (12): arch, profile, support, target, lecture, name, runs-on, strategy (+4 more)

### Community 128 - "linkMatch"
Cohesion: 0.31
Nodes (11): bare(), covers(), full(), has(), kinds(), linkMatch(), named(), names() (+3 more)

### Community 129 - "catalog.test.js"
Cohesion: 0.22
Nodes (5): vitest, pickVariant(), live, movie, serie

### Community 130 - "av_options"
Cohesion: 0.32
Nodes (8): av_options(), best_sub(), current_track(), is_fr(), lang_name(), sub_is_on(), sub_score(), tracks()

### Community 131 - "steps"
Cohesion: 0.25
Nodes (8): SEUL, steps, env, if, name, run, uses, working-directory

### Community 132 - "store.js"
Cohesion: 0.29
Nodes (7): account, defaults, get(), m3u, set(), tmdbKey, watchSet()

### Community 133 - "23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé"
Cohesion: 0.33
Nodes (4): VlcPlayerActivity, 23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé, groupSeries(), isSeparator()

### Community 134 - "on"
Cohesion: 0.40
Nodes (5): on, push, workflow_dispatch, branches, paths

## Knowledge Gaps
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `État du projet (au 5 décembre 2026)` connect `État du projet (au 5 décembre 2026)` to `potimarron.lua`, `focus`, `norm`, `PlayerActivity`, `api.js`, `UpdatePlugin.java`, `rows.js`, `tvpage.js`, `app.js`, `mpv.js`, `main.js`, `groupLive`, `playback.js`, `app.js`, `Lot « Direct, séries, réglages » (3 déc.)`, `searchui.js`, `detailui.js`, `.buildPanel`, `draw_bottom`, `stroke`, `screens.js`, `channels.js`, `livetv.js`, `k_enter`, `preview.js`, `linkMatch`, `catalog.test.js`, `av_options`, `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé`?**
  _High betweenness centrality (0.181) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `PlayerActivity` (e.g. with `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé` and `27 déc. 2026 : film absent de « Poursuivre la lecture » (signalé par Aurèle, Windows)`) actually correct?**
  _`PlayerActivity` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Should `potimarron.lua` be split into smaller, more focused modules?**
  _Cohesion score 0.10609756097560975 - nodes in this community are weakly interconnected._
- **Why does `Lot « Direct, séries, réglages » (3 déc.)` connect `Lot « Direct, séries, réglages » (3 déc.)` to `potimarron.lua`, `focus`, `norm`, `PlayerActivity`, `api.js`, `tmdb.js`, `.tvScrubBy`, `UpdatePlugin.java`, `rows.js`, `tvpage.js`, `app.js`, `nav.js`, `groupLive`, `playback.js`, `app.js`, `État du projet (au 5 décembre 2026)`, `touchui.js`, `searchui.js`, `detailui.js`, `.buildPanel`, `MainActivity.java`, `sportdata.js`, `draw_bottom`, `redraw`, `windows.mjs`, `screens.js`, `channels.js`, `livetv.js`, `catalog.test.js`, `av_options`, `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé`?**
  _High betweenness centrality (0.158) - this node is a cross-community bridge._
- **Are the 148 inferred relationships involving `Lot « Direct, séries, réglages » (3 déc.)` (e.g. with `.immersive()` and `NativePlayerPlugin`) actually correct?**
  _`Lot « Direct, séries, réglages » (3 déc.)` has 148 INFERRED edges - model-reasoned connections that need verification._
- **Should `PlayerActivity.java` be split into smaller, more focused modules?**
  _Cohesion score 0.04625346901017576 - nodes in this community are weakly interconnected._
- **Why does `PlayerActivity` connect `PlayerActivity` to `PlayerActivity.java`, `.tvScrubBy`, `UpdatePlugin.java`, `Icon`, `Lot « Direct, séries, réglages » (3 déc.)`, `État du projet (au 5 décembre 2026)`, `Pick`, `VlcPlayer`, `.buildPanel`, `MainActivity.java`, `.onStart`, `android.view.ScaleGestureDetector`, `23 déc. 2026 : bascule des lecteurs Android, catalogue nettoyé`?**
  _High betweenness centrality (0.131) - this node is a cross-community bridge._