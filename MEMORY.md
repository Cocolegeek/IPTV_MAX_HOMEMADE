# État du projet (au 3 décembre 2026)

## Nouvelle clé Android (3 déc.)
- Ancien mot de passe oublié : nouvelle clé. Workflow `cle-android.yml` (à lancer à la main) la génère dans le cloud et affiche le base64 chiffré.
- Étapes utilisateur : (1) secret `ANDROID_KEYSTORE_PASSWORD` = nouveau mot de passe de choisi par l'utilisateur (app perso, aucune donnée sensible) ; (2) lancer « Créer la clé Android » ;
  (3) copier le texte entre DEBUT/FIN dans le secret `ANDROID_KEYSTORE_B64` ; (4) dire « relance ». Ensuite désinstaller l'ancienne app Android une fois.
- Après réussite : supprimer `cle-android.yml` et les journaux de cette exécution.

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

## Dernière construction des applications (3 déc., commit d47afe1, run 47060880144)
- Android : ÉCHEC à l'étape « Contrôler la clé de signature ». Aucune version publiée par cette exécution.
- `ANDROID_KEYSTORE_B64` est bon (2588 octets). Dernier diagnostic : `keystore password was incorrect` =>
  `ANDROID_KEYSTORE_PASSWORD` ne correspond pas. L'utilisateur le retape à la main (lui seul), puis relance
  « Applications (Android et Windows) » avec *Run workflow* sur `main`.
- Un commit vide ne relance pas cette construction : `release.yml` filtre les chemins sur push.
- Windows : dernière réussite connue au commit b08a57d (artefact `flux-windows`). Jamais installée ni testée.
- Étape de contrôle `keytool` et `cache: gradle` en place dans `release.yml`.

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
