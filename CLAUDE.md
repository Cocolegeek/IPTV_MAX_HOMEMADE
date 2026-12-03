# Kokoon : consignes pour Claude

Lecteur IPTV (Xtream) personnel, nommé Kokoon (ancien nom : Flux ; identifiants techniques `flux` à ne pas renommer : appId, `flux.apk`, `FluxSetup.exe`, protocole `flux://`). Répondre en français, en tutoyant. État du projet : voir `MEMORY.md` (à tenir à jour).

## Règles
- Dépôt public : ne jamais y écrire d'identifiants IPTV, de lien M3U, de clé API, de mot de passe ni d'information personnelle.
- Façon de travailler (voulue par l'utilisateur) : quand il demande quelque chose, le faire puis pousser directement sur `main`, sans demander d'accord, pour qu'il teste tout de suite. Un push sur `main` publie le site et les applications.
- Ne jamais saisir à la place de l'utilisateur un mot de passe, une clé ou un secret (secrets GitHub compris).
- Ne pas contourner les blocages du serveur IPTV (rotation d'IP, etc.). Pas de solution nécessitant un PC allumé : tout dans le cloud ou sur l'appareil.

## Structure
- `src/` : application web (Vite, JS sans framework), commune à toutes les cibles. Cible Chromium 53 : pas de `gap` flex, `inset`, `aspect-ratio`, `clamp`.
- `android/` : Capacitor 7, lecteur natif ExoPlayer + décodeur FFmpeg (GPL-3.0), mise à jour par `UpdatePlugin`.
- `desktop/` : Electron, lecture par mpv (IPC), `electron-updater`.
- `worker/` : proxy Cloudflare (version web seulement).
- `.github/workflows/` : `release.yml` (APK + Windows ; publie seulement sur `main`), `pages.yml`, `worker.yml`.

## Vérifier
`npm ci && npm run build`. Java/Gradle et electron-builder ne sont vérifiés que par GitHub Actions.
`release.yml` ne se lance sur push que si un fichier de ses `paths` change ; sinon, *Run workflow*.
Un push réussi ne prouve pas une construction réussie : vérifier le résultat de l'exécution.
