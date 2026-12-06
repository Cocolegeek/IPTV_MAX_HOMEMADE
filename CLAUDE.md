# Potimarron TV : consignes pour Claude

Lecteur IPTV (Xtream) personnel, nommé Potimarron TV (anciens noms : Flux, Kokoon, Koala TV ; identifiants techniques `flux` à ne pas renommer : appId, `FluxSetup.exe`, protocole `flux://`). Répondre en français, en tutoyant. État du projet : voir `MEMORY.md` (à tenir à jour).

## Règles
- Travail : l'utilisateur demande, je fais, je teste ce qui peut l'être, je pousse directement sur `main` sans demander. Un push sur `main` publie le site et les applications.
- Dépôt public : jamais d'identifiants IPTV, de lien M3U, de clé API, de mot de passe ni d'information personnelle dans les fichiers du dépôt. Seules exceptions voulues par l'utilisateur : ses clés gratuites par défaut, TMDB (`src/store.js`) et OpenSubtitles (`src/subs.js`).
- Signature Android : le mot de passe du keystore est propre à cette seule app, faite pour l'utilisateur (peu sensible). Je peux proposer un mot de passe ou une nouvelle clé, mais il vit dans les secrets GitHub (`ANDROID_KEYSTORE_B64`, `ANDROID_KEYSTORE_PASSWORD`), jamais dans le dépôt. Mon accès GitHub ne peut pas écrire les secrets : l'utilisateur les colle.
- Ne pas contourner les blocages du serveur IPTV (rotation d'IP, etc.). Tout dans le cloud ou sur l'appareil, rien qui exige un PC allumé.

## Structure
- `src/` : application web (Vite, JS sans framework), commune à toutes les cibles. Cible Chromium 53 : pas de `gap` flex, `inset`, `aspect-ratio`, `clamp`.
- `android/` : Capacitor 7, lecteur natif ExoPlayer + décodeur FFmpeg (GPL-3.0), mise à jour par `UpdatePlugin`.
- `desktop/` : Electron, lecture par mpv (IPC), `electron-updater`.
- `worker/` : proxy Cloudflare (version web seulement).
- `.github/workflows/` : `release.yml` (APK + Windows ; publie seulement sur `main`), `pages.yml`, `worker.yml`.

## Vérifier
`npm ci && npm run build`. Java/Gradle et electron-builder ne sont vérifiés que par GitHub Actions.
Notes de version (« Nouveautés » de l’app, produites par `.github/scripts/release_notes.py`) : n’y figure que ce qui change l’expérience de l’utilisateur, en phrases courtes et claires.
- Changement visible : le sujet du commit est la phrase (français courant, sans jargon), ou une ou plusieurs lignes `Notes: <phrase>` dans le message si le sujet doit rester technique.
- Technique, interne ou petit réglage : sujet libre (pour l’historique git) **et** une ligne `Notes: -` ; l’app affiche alors, une seule fois par version, « Optimisations et améliorations diverses. ». Une phrase neutre précise est possible : `Notes: Optimisation du cache.`
- Oublier `Notes:` sur un commit technique publie son sujet tel quel : toujours y penser avant de pousser.
`release.yml` ne se lance sur push que si un fichier de ses `paths` change ; sinon, *Run workflow*.
Un push réussi ne prouve pas une construction réussie : vérifier le résultat de l'exécution.
Après un push : surveiller les deux exécutions du commit (Pages + « Applications (Android et Windows) ») avec `gh api repos/…/actions/runs?head_sha=…` ; `release.yml` met les exécutions en file (pas d'annulation), on peut donc pousser sans attendre la précédente.
Animation d'ouverture : la mesurer avant et après toute retouche (trace Chromium, coût de dessin « tout l'écran redessiné ») ; le potimarron est la vidéo `src/img/cn/spin.webm` (refaite avec `tools/pumpkin/runvideo.sh` puis `build_video.py`, voir son README), les neuf vues ne sont que le repli. Lua (`desktop/mpv-ui`) : syntaxe vérifiable avec `pip install lupa` ; le reste (mpv, Electron, Java) seulement par Actions ou sur l'appareil de l'utilisateur, à dire honnêtement.
