# Potimarron TV : consignes pour Claude

Lecteur IPTV (Xtream) personnel, nommé Potimarron TV (anciens noms : Flux, Kokoon, Koala TV ; identifiants techniques `flux` à ne pas renommer : appId, `flux.apk`, `FluxSetup.exe`, protocole `flux://`). Répondre en français, en tutoyant. État du projet : voir `MEMORY.md` (à tenir à jour).

## Règles
- Travail : l'utilisateur demande, je fais, je teste ce qui peut l'être, je pousse directement sur `main` sans demander. Un push sur `main` publie le site et les applications.
- Dépôt public : jamais d'identifiants IPTV, de lien M3U, de clé API, de mot de passe ni d'information personnelle dans les fichiers du dépôt. Seule exception voulue par l'utilisateur : sa clé TMDB gratuite par défaut (`src/store.js`).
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
Notes de version : le sujet de chaque commit est repris tel quel dans les « Nouveautés » de l’app — une phrase française claire pour l’utilisateur.
`release.yml` ne se lance sur push que si un fichier de ses `paths` change ; sinon, *Run workflow*.
Un push réussi ne prouve pas une construction réussie : vérifier le résultat de l'exécution.
