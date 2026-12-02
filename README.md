# Flux : lecteur IPTV (Xtream) perso

Une seule base web (Vite, JS) pour Samsung (Tizen), LG (webOS), Google TV / Android et iOS.

## Tester dans le navigateur
    npm install
    npm run dev          # http://localhost:5173  (?demo=1 pour le mode démo)
Flèches = télécommande, Entrée = OK, Échap/Retour = retour, M = réglages du lecteur.
Le serveur de dev embarque un proxy anti-CORS ; il n'est pas utilisé sur les appareils.

## Construire
    npm run build        # sortie dans dist/ (transpilé pour Chromium 53+ : vieilles TV OK)

## Samsung (Tizen)
1. Copier `platforms/tizen/config.xml` dans `dist/`.
2. Tizen Studio : créer un certificat Samsung, activer le mode développeur sur la TV (Apps > 12345 > ON, IP du PC).
3. `tizen package -t wgt -s <profil> -- dist` puis `tizen install -n Flux.wgt -t <TV>`.

## LG (webOS)
1. Copier `platforms/webos/appinfo.json` + une icône `icon.png` dans `dist/`.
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
Identifiants et clé TMDB restent sur l'appareil (localStorage).
