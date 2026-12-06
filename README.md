# Potimarron TV : lecteur IPTV (Xtream) perso

## Télécharger
- Page simple : https://cocolegeek.github.io/IPTV_MAX_HOMEMADE/telecharger.html
- Lien court Android TV (Downloader) : https://cocolegeek.github.io/IPTV_MAX_HOMEMADE/apk (redirige vers la dernière APK)
- Android / Google TV : https://github.com/Cocolegeek/IPTV_MAX_HOMEMADE/releases/latest/download/potimarrontv.apk
- Windows : https://github.com/Cocolegeek/IPTV_MAX_HOMEMADE/releases/latest/download/FluxSetup.exe

(Le nom technique `flux` reste dans les identifiants, le fichier `FluxSetup.exe` et le dépôt : il ne doit pas changer, sinon les mises à jour automatiques cassent. L'APK s'appelle `potimarrontv.apk` ; une copie `flux.apk` est jointe aux versions le temps que les anciennes installations se mettent à jour.)

Une seule base web (Vite, JS) pour Samsung (Tizen), LG (webOS), Google TV / Android et iOS.

## Tester dans le navigateur
    npm install
    npm run dev          # http://localhost:5173  (?demo=1 pour le mode démo)
Flèches = télécommande, Entrée = OK, Échap/Retour = retour, M = réglages du lecteur.
Le serveur de dev embarque un proxy anti-CORS ; il n'est pas utilisé sur les appareils.


## Hébergement gratuit (GitHub Pages + proxy Cloudflare)
L'app est déployée automatiquement sur GitHub Pages à chaque push sur `main` (workflow `.github/workflows/pages.yml`).
Adresse : `https://<utilisateur>.github.io/IPTV_MAX_HOMEMADE/` (en minuscules sur GitHub).

Une page https ne peut pas lire un serveur IPTV en http (contenu mixte) et le CORS bloque aussi : il faut le proxy `worker/proxy.js`.
1. Compte gratuit sur cloudflare.com.
2. `cd worker && npx wrangler login && npx wrangler deploy` (adapter `ALLOWED_HOSTS` dans `wrangler.toml` : hôtes de ton serveur).
3. Copier l'URL obtenue (`https://flux-proxy.<compte>.workers.dev`) :
   - soit dans le champ « Proxy » de l'écran de connexion,
   - soit dans la variable de dépôt `PROXY_URL` (Settings > Secrets and variables > Actions > Variables) pour qu'elle soit préremplie.
Le proxy refuse tout hôte hors `ALLOWED_HOSTS` (pas de proxy ouvert). Offre gratuite Cloudflare : 100 000 requêtes/jour.

### Installer sur téléphone
Ouvrir l'adresse Pages dans Safari (iOS) ou Chrome (Android) > « Ajouter à l'écran d'accueil » : plein écran, sans store ni compte développeur.

## Application Android et Google TV
Chaque push sur `main` qui touche l'application déclenche le workflow `Applications (Android et Windows)`,
qui publie une version dans les [Releases](https://github.com/Cocolegeek/IPTV_MAX_HOMEMADE/releases) : `potimarrontv.apk` (et sa copie `flux.apk`) et `FluxSetup.exe`.
Il suffit d'installer une fois :
- Android / Google TV : installer `potimarrontv.apk`. Ensuite l'app propose elle-même la mise à jour (à confirmer sur l'écran d'Android).
- Windows : lancer `FluxSetup.exe` (SmartScreen : « Informations complémentaires » > « Exécuter quand même », logiciel non signé).
  Ensuite les mises à jour se téléchargent seules et s'installent à la fermeture.

Le logiciel Windows lit les vidéos avec [mpv](https://mpv.io) (GPL). Dans le lecteur : Échap revient, Haut/Bas changent de chaîne en direct, F plein écran.
Si le téléchargement de mpv échoue pendant la construction (ancienne version retirée), mettre à jour `MPV_URL` et `MPV_SHA256` dans `release.yml`.
Elle contacte le serveur directement, sans proxy, et lit les vidéos avec un lecteur natif (ExoPlayer).
Signature : secrets du dépôt `ANDROID_KEYSTORE_B64` (fichier PKCS12 en base64, alias `flux`) et `ANDROID_KEYSTORE_PASSWORD`.
Garder une copie du fichier et du mot de passe : sans eux, il faudra désinstaller avant la mise à jour suivante.

## Construire
    npm run build        # sortie dans dist/ (transpilé pour Chromium 53+ : vieilles TV OK)

## Samsung (Tizen)
1. Copier `platforms/tizen/config.xml` et `platforms/tizen/icon.png` dans `dist/`.
2. Tizen Studio : créer un certificat Samsung, activer le mode développeur sur la TV (Apps > 12345 > ON, IP du PC).
3. `tizen package -t wgt -s <profil> -- dist` puis `tizen install -n Flux.wgt -t <TV>`.

## LG (webOS)
1. Copier `platforms/webos/appinfo.json`, `icon.png` et `largeIcon.png` (même dossier) dans `dist/`.
2. Installer l'app « Developer Mode » sur la TV, puis `ares-setup-device`, `ares-package dist`, `ares-install`.
3. La session développeur doit être prolongée tous les ~50 jours (ou Homebrew Channel si TV rootée).

## Google TV Streamer 4K / Android / iOS (Capacitor)
    npm i @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
    npx cap init Flux com.example.flux --web-dir dist
    npx cap add android && npx cap add ios && npm run build && npx cap sync
Android/Google TV : ouvrir dans Android Studio, ajouter `android.intent.category.LEANBACK_LAUNCHER`
dans le manifeste, générer l'APK, `adb connect <ip>` puis `adb install`.
iOS : Xcode + compte Apple (gratuit = app valable 7 jours, 99 €/an = 1 an).
Sur appareil, activer `CapacitorHttp` pour éviter les soucis CORS.

## Réglages du lecteur
Tampon 10-90 s, qualité max, HLS/MPEG-TS pour le direct, ratio, piste audio, épisode suivant auto, mode économie.
Identifiants et clé TMDB saisie dans les Réglages restent sur l'appareil (localStorage).

## Clé TMDB par défaut
Ajouter la variable de dépôt `TMDB_KEY` (Settings > Secrets and variables > Actions > Variables), clé « API v3 », puis relancer le déploiement.
Elle est incluse dans le JavaScript publié : n'importe quel visiteur peut la lire.

## Licence et crédits
Potimarron TV est un lecteur : aucun contenu n'est fourni, l'utilisateur doit avoir les droits sur les flux qu'il lit. Licence GPL-3.0 (`LICENSE`), composants tiers et mention TMDB dans [`NOTICE.md`](NOTICE.md).
