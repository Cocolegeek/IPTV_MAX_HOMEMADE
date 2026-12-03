# État du projet (au 3 décembre 2026)

## Nom et design (3 déc.)
- L'app s'appelle désormais **Kokoon** (« Coco » + cocoon). Ancien nom : Flux. Seul l'affichage a changé ; les identifiants techniques
  restent `flux` (appId `com.cocolegeek.flux`, `flux.apk`, `FluxSetup.exe`, protocole `flux://`) pour ne pas casser les mises à jour.
- Logo : anneau ouvert dégradé corail (#ff7a59) → violet (#8b5cf6) + bouton lecture + étincelle. Icônes PNG (web, Android, Windows)
  générées par script ; logo SVG en ligne dans `src/app.js` (`logoMark`).
- Design : accent corail/violet (plus de rouge Netflix), reflet qui balaie les affiches, halo au focus, bannière animée.
- Sur Windows, le changement de `productName` déplace le dossier de données : il faudra se reconnecter (app jamais installée jusqu'ici).

## Branches
- `main` contient tout (web, Android, Windows) depuis la fusion du 2 décembre 2026. Travailler sur `main`.
- `app-android` : ancienne branche de travail, plus nécessaire.
- Un push sur `main` redéploie le site ; si les deux constructions réussissent, il publie aussi une version
  que les applications installées récupèrent. La signature Android réparée publiera donc la première version.

## Dernière construction (commit b08a57d, run 46982819930)
- Windows : réussie (artefact `flux-windows`). Jamais installée ni testée.
- Android : ÉCHEC à `:app:packageDebug` :
  `KeytoolException: Failed to read key flux from store ".../flux.p12": null`.
- Cause non établie. La clé d'origine de l'utilisateur contient bien l'alias `flux` (PKCS12, AES-256).
  Piste : secrets `ANDROID_KEYSTORE_B64` / `ANDROID_KEYSTORE_PASSWORD` mal collés ou tronqués.
- DIAGNOSTIC (3 déc.) : `ANDROID_KEYSTORE_B64` est maintenant bon (2588 octets). Reste : `keytool error: keystore password was
  incorrect` => `ANDROID_KEYSTORE_PASSWORD` (8 caractères) ne correspond pas. L'utilisateur le retape à la main, puis on relance.
- Étape « Contrôler la clé de signature » et `cache: gradle` sont en place dans `release.yml`.
- (Ancien plan) ajouter dans `release.yml`, après le décodage, la taille du fichier et
  `keytool -list -keystore "$KEYSTORE_FILE" -storetype pkcs12 -storepass:env KEYSTORE_PASSWORD` ;
  selon le résultat, demander à l'utilisateur de recoller les secrets (lui seul le fait).

## À faire ensuite
1. Réparer la signature Android.
2. Cache Gradle ajouté dans `release.yml` (à vérifier sur la durée après push ; avant : environ 2 min 40).
3. L'utilisateur teste : désinstaller une fois l'ancienne app, installer l'APK (son, miniatures, lien M3U conservé).
4. Tester une mise à jour automatique sur Android et Windows (`flux.apk`, `FluxSetup.exe` des Releases).
5. Avant l'installation définitive : décider si le dépôt reste public. En privé, les mises à jour et le site gratuit
   cessent de fonctionner (alternative : second dépôt public réservé aux Releases).

## Jamais vérifié
Son et miniatures sur appareil, logiciel Windows et vrai mpv, mise à jour automatique, Google TV,
recherche français/anglais (variable de dépôt `TMDB_KEY` non définie).

## À savoir
- Le serveur IPTV refuse les navigateurs ; l'application envoie l'identifiant VLC, comme demandé par le fournisseur.
  La version web via le proxy est refusée par intermittence (HTTP 403).
- La clé de signature Android et son mot de passe sont conservés par l'utilisateur, hors du dépôt.
- mpv est figé dans `release.yml` (URL + SHA256) ; l'ancienne version peut disparaître de la source.
- Une ancienne exécution `Android APK` (run 46930000575) est restée en file d'attente ; elle peut être annulée.
