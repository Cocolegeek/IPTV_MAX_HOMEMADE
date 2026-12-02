# État du projet (au 2 décembre 2026)

## Branches
- `main` : version web seule (en ligne sur GitHub Pages). Elle a encore le bug des miniatures qui ne se chargent pas.
- `app-android` : application Android, logiciel Windows, mises à jour automatiques. Pas encore fusionnée.

## Dernière construction (commit b08a57d, run 46982819930)
- Windows : réussie (artefact `flux-windows`). Jamais installée ni testée.
- Android : ÉCHEC à `:app:packageDebug` :
  `KeytoolException: Failed to read key flux from store ".../flux.p12": null`.
- Cause non établie. La clé d'origine de l'utilisateur contient bien l'alias `flux` (PKCS12, AES-256).
  Piste : secrets `ANDROID_KEYSTORE_B64` / `ANDROID_KEYSTORE_PASSWORD` mal collés ou tronqués.
- Prochaine étape : ajouter dans `release.yml`, après le décodage, la taille du fichier et
  `keytool -list -keystore "$KEYSTORE_FILE" -storetype pkcs12 -storepass:env KEYSTORE_PASSWORD` ;
  selon le résultat, demander à l'utilisateur de recoller les secrets (lui seul le fait).

## À faire ensuite
1. Réparer la signature Android.
2. Accélérer la construction : `cache: gradle` dans `actions/setup-java` (durée actuelle environ 2 min 40).
3. L'utilisateur teste : désinstaller une fois l'ancienne app, installer l'APK (son, miniatures, lien M3U conservé).
4. Avec son accord : fusion dans `main` (première version publiée), puis installation de `flux.apk` et `FluxSetup.exe`,
   et test d'une mise à jour automatique sur les deux.

## Jamais vérifié
Son et miniatures sur appareil, logiciel Windows et vrai mpv, mise à jour automatique, Google TV,
recherche français/anglais (variable de dépôt `TMDB_KEY` non définie).

## À savoir
- Le serveur IPTV refuse les navigateurs ; l'application envoie l'identifiant VLC, comme demandé par le fournisseur.
  La version web via le proxy est refusée par intermittence (HTTP 403).
- La clé de signature Android et son mot de passe sont conservés par l'utilisateur, hors du dépôt.
- mpv est figé dans `release.yml` (URL + SHA256) ; l'ancienne version peut disparaître de la source.
- Une ancienne exécution `Android APK` (run 46930000575) est restée en file d'attente ; elle peut être annulée.
