# État du projet (au 3 décembre 2026)

## Signature Android réparée (3 déc.)
- Nouvelle clé créée dans le cloud (mot de passe choisi par l'utilisateur, dans les secrets GitHub). Construction du commit d40ed20 :
  Android et Windows réussis, première version publiée (Releases). Workflow `cle-android.yml` supprimé.
- Les journaux de l'exécution « Créer la clé Android » (#1) contiennent la clé chiffrée : à supprimer dans Actions si voulu.
- À faire côté utilisateur : désinstaller l'ancienne app Android UNE fois, installer `flux.apk`, autoriser « installer des applications ».

## Écrans de démarrage, installation, mise à jour (3 déc.)
- `src/screens.js` : animation de démarrage « film » (~3,4 s : 34 rubans de lumière rouge qui convergent, flash, logo avec reflet horizontal, étincelles canvas, nom en lettres ; vectoriel + canvas net en 4K) avec « tu-dum » à deux temps **synthétisé** (WebAudio : coup, montée de souffle, grand coup, nappe, scintillement ; original, aucun fichier audio). Inspirée du style cinéma, pas copiée d'une marque ; la vidéo YouTube donnée par l'utilisateur n'a pas pu être lue (YouTube bloqué dans la session), à ajuster s'il la décrit.
  Écran d'installation et de mise à jour ci-dessous :
  écran d'installation (première fois / cache vidé : barre de progression et étapes, puis tudum), écran de mise à jour.
- Pendant l'animation : accueil construit, images préchargées, TMDB réchauffé pour 10 titres, onglets Films/Séries/Direct préconstruits.
- OK / Retour (ou un toucher) passent l'animation. Réglages : « Animation de démarrage » et « Son de démarrage » ; mode économie = pas d'animation. `?nointro` pour la couper.
- Son sans geste préalable : Android `setMediaPlaybackRequiresUserGesture(false)`, Windows `autoplay-policy`. Non vérifié sur appareil.
- Mise à jour : Android = progression du téléchargement (`UpdatePlugin` notifie `progress`) ; Windows = `electron-updater` → événements `flux:update` affichés dans l'app (plus de fenêtre système), bouton « Redémarrer et installer » (`flux:install`).
- Windows : les appels à l'API du serveur IPTV passent par le processus principal (`flux:http`, `net.fetch`) et l'erreur affiche le vrai code réseau (ex. `ERR_CONNECTION_REFUSED`).
  Constat utilisateur (3 déc.) : « Serveur injoignable » sur la version PC avant ce changement ; cause exacte non établie, à relire avec le code affiché.
- Aperçus : `?demo=1&demoupdate=1` (écran de mise à jour simulé).

## Plugins Claude (3 déc.)
- Déclarés dans `.claude/settings.json` : `frontend-design@claude-plugins-official` (design d'interface) et `streaming-skills-plugin@confluent-agent-skills` (skills Kafka/Flink de Confluent, sans rapport direct avec l'app).
- `frontend-design` suit la branche par défaut de la marketplace officielle (elle refuse qu'on fige un commit précis).

## Performance et cache (3 déc.)
- Catalogue en cache IndexedDB (`src/cache.js`) : affichage en ~0,1 s au lancement, mise à jour en arrière-plan, appliquée au prochain changement d'onglet.
- Onglets conservés (`panes`) : retour instantané, défilement et sélection gardés. Affiches créées par lots, une seule écoute par conteneur.
- Images : file de 6, décodées avant affichage, fondu, préchargement des 8 suivantes d'une rangée, abandon à 15 s. Plus de changement d'affiche au survol.
- Navigation : voisin direct dans une rangée (aucune mesure), défilement horizontal seulement si nécessaire, vertical en douceur, touche maintenue limitée à 1 pas / 55 ms.
- TMDB : 3 requêtes max, doublons fusionnés, sauvegarde différée. Android : cache WebView prioritaire pour les images. Windows : images gardées 30 jours.
- Mesuré dans un navigateur de bureau (catalogue simulé de 10 500 éléments) : lancement avec cache 90 ms, pas de navigation ~15 ms. Pas mesuré sur Pixel / Google TV.

## Nom et design (3 déc.)
- L'app s'appelle **Potimarron TV** (anciens noms : Flux, Kokoon, Koala TV). Seul l'affichage change ; identifiants techniques `flux` inchangés
  (appId `com.cocolegeek.flux`, `flux.apk`, `FluxSetup.exe`, protocole `flux://`) pour ne pas casser les mises à jour.
- Logo : potimarron blanc minimaliste, bouton lecture en creux, sur fond rouge (style YouTube/Netflix).
- Téléchargement : page `public/telecharger.html` (Pages) et liens `releases/latest/download/flux.apk` / `FluxSetup.exe` (dans le README). Icônes PNG générées par script ; logo SVG en ligne dans `src/app.js` (`logoMark`).
- Design : dominante rouge (#ee1c25), verre dépoli (translucide + backdrop-filter en bonus, désactivé en mode économie), survol des menus en verre, reflet sur les affiches, halo rouge au focus, bannière animée.
- Sur Windows, un changement de `productName` déplace le dossier de données : se reconnecter après la mise à jour.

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
recherche français/anglais (plus vrai depuis le 3 déc. : clé par défaut dans `src/store.js`).

## À savoir
- Le serveur IPTV refuse les navigateurs ; l'application envoie l'identifiant VLC, comme demandé par le fournisseur.
  La version web via le proxy est refusée par intermittence (HTTP 403).
- La clé de signature Android et son mot de passe sont conservés par l'utilisateur, hors du dépôt.
- mpv est figé dans `release.yml` (URL + SHA256) ; l'ancienne version peut disparaître de la source.
- Une ancienne exécution `Android APK` (run 46930000575) est restée en file d'attente ; elle peut être annulée.

## Lecteur (Android / TV / Windows)
- Android : `PlayerActivity` a une interface maison (PlayerView sans contrôleur) : titre + retour, bouton lecture centré, barre rouge avec temps, « EN DIRECT ». Gestes : toucher = contrôles, double-toucher gauche/droite = ∓10 s, centre = pause, glisser horizontal = chercher (aperçu du temps), glisser vertical droite = volume, gauche = luminosité, pincer = remplir/ajuster, appui long = ×2, glisser sur la barre = chercher.
- TV : OK = pause, ←/→ = ±10 s (accélère en maintenant), ↑/↓ = chaîne en direct, touches média gérées, Retour masque puis quitte.
- Windows (mpv) : OSD épuré, titre dans la fenêtre, espace/entrée = pause, ←/→ ±10 s, molette = volume, double-clic = plein écran.
- Non vérifié sur appareil : seule la construction GitHub Actions compile le Java.
- Réglages : tampon « Auto » (15 s direct / 45 s film) et format du direct « Auto » (MPEG-TS sur l'appli, repli HLS si échec, Android et mpv). Web : Auto = HLS.
- Direct : les cartes de chaînes affichent le programme en cours (get_short_epg) et son affiche via TMDB (`programArt`) si le titre correspond exactement.
- Mises à jour : bandeau en bas (`updateBanner`, screens.js) visible à tout moment, masquable (✕ → revient après 20 min), jamais pendant une lecture. Android : recherche toutes les 15 min et au retour dans l'appli, « Mettre à jour » ouvre l'écran de téléchargement. Windows : vérification toutes les 30 min + au retour sur la fenêtre, bandeau de progression puis « Redémarrer ».
- Android plein écran : `MainActivity.immersive()` (barres système masquées, sous l'encoche, balayage pour les rappeler).
- PC « ERR_CONNECTION_RESET » alors qu'Android passe : Android utilise CapacitorHttp (requête Java simple), pas Chromium. `flux:http` (desktop/main.js) fait maintenant la même chose avec le module `http` de Node (UA VLC, gzip), repli sur `net.fetch`. À confirmer par l'utilisateur.
- Bannière d'accueil / films / séries : `featureHero` choisit un film (ou série) récent bien noté avec visuel TMDB, en HD (`/t/p/original`, sauf mode économie). Bug corrigé : la préconstruction de l'onglet Direct écrasait la bannière de l'accueil (TF1 SD sans image).
- Lecteur Android : bouton « Réglages » (haut droite) = panneau latéral audio / sous-titres / qualité / affichage / vitesse. TV : OK en direct, haut/bas en film, ou touche Menu/Info l'ouvre ; Retour le ferme. Extracteur TS tolérant pour les flux IPTV. Moteurs = media3/ExoPlayer et mpv (tous deux open source). Windows : A audio, S sous-titres, R format, Z remplir, I infos.
- Bannière : à défaut de TMDB, visuel large pris dans la fiche du serveur (`backdrop_path`), sinon affiche floutée.
- Lecteur Android refait façon YouTube : icônes dessinées (classe `Icon`), rangée centrale précédent / −10 s / lecture / +10 s / suivant, barre rouge en bas, CC et format en bas à droite, réglages en haut à droite, bulle ±10 s au double-toucher.
- Lecteur Windows : interface maison en Lua (`desktop/mpv-ui/potimarron.lua`, mpv lancé avec `--osc=no --script=…`, embarquée par `extraResources`) : dégradés haut/bas, barre rouge avec zone mise en mémoire et bulle de temps, play/pause, précédent/suivant, volume, EN DIRECT, CC, audio, réglages (menu Audio / Sous-titres / Vitesse / Format), bulles ±10 s, double-clic, ESC retour. Aucun script tiers (uosc refusé). Testé sous Xvfb, pas sur un vrai PC.
- Fiche film/série : `details()` (tmdb.js) → distribution avec photos, réalisation, avis, titres proches (ceux du catalogue) ; complété par la fiche du serveur (`providerInfo`/`fullInfo`) si TMDB ne répond pas. Même `fullInfo` pour la bannière : affiche nette + fond flou en dernier recours.
- Catégories : bouton « Toutes les catégories » (Films, Séries, Direct) → liste avec recherche, `catSel`. Logo en haut = retour à l'accueil.
- Langue/sous-titres : réglage `audioMode` (auto = VO sous-titrée FR si la langue d'origine TMDB n'est pas le français, sinon VF ; vf ; vo ; vostfr). Android : `applyLanguagePrefs()` ; un choix fait dans le panneau du lecteur est renvoyé (`mode`) et devient le réglage. Windows : `languages()` dans mpv.js (alang/slang/sid).
- Recherche par onglet (Films, Séries, Direct) : champ à côté du bouton de catégories (`tabQ`, `tabSearch`), limité à la catégorie choisie.
- Licence GPL-3.0 (`LICENSE`), crédits (`NOTICE.md`, mention TMDB) et écran « À propos et licences » dans les Réglages (`aboutView`).
- POURSUIVRE LA LECTURE : première rangée de Films, Séries et Accueil (`pinRows`, `prog` dans le stockage local). Pour une série on retient l'épisode (`ep` : id, saison, numéro) ; épisode terminé → reprise sur le suivant ; la fiche de la série propose « Reprendre / Continuer S2 · E4 ». Barre rouge de progression sur les affiches.
- Favoris : rangée juste après la reprise sur Accueil, Films, Séries et Direct (en premier dans Direct). Ajout/retrait : étoile sur l'affiche (survol, ou toujours visible au doigt), bouton dans la fiche et dans la bannière, clic droit / appui long, touche F ou Menu/Info sur la télécommande (`toggleFav`, stockage local `favs`).
- Serveur IPTV : il a coupé les connexions (ECONNRESET sur PC et Android) puis est revenu seul ; piste = limite de requêtes par IP. Appels d'arrière-plan (programme en cours, fiches des bannières) désormais un par un, espacés de 350 ms, suspendus 10 min si le serveur coupe (`quiet`, api.js) ; fiches du serveur mémorisées 14 jours (IndexedDB). Sur PC, l'erreur ajoute un diagnostic DNS / TCP (`desktop/netdiag.js`), sans identifiants.
- Défilement : sur la première rangée d'une page (nav.js `focus`), flèches et clics ne font plus descendre la page ; seules la molette / le pavé tactile ou une flèche bas vers la rangée suivante le font, et une flèche haut depuis une rangée plus basse ramène tout en haut. Bannière : hauteur mini 34 rem et ligne d'infos sur une ligne, pour que le bouton de catégories ne chevauche plus le badge.
- Chargement : écran d'installation avec anneau de progression autour du logo, point orbitant, halo animé, phase en cours et astuces qui défilent (`startInstall`) ; l'animation de démarrage affiche trois points pulsants si le chargement dépasse ses 3,4 s.
- Réglages réorganisés : sections Lecture (langue, qualité max, épisode suivant auto), Affichage (animation de démarrage = intro + son fusionnés, animations réduites), Compte (serveur, déconnexion), Application (version, rechercher une mise à jour, vider le cache, à propos) et « Réglages avancés » repliés (tampon, format du direct, clé TMDB). « Affichage vidéo » n'est plus dans les Réglages : il est dans le menu du lecteur.
- Finitions interface : barre du haut opaque dès qu'on défile, fondus (bannière, premières rangées, fiches, panneau lecteur, changement de titre de la bannière), états « appuyé » sur les boutons, textes agrandis, animations coupées avec « Animations réduites » ou `prefers-reduced-motion`. Seuls opacity/transform sont animés.

## Lot « Direct, séries, réglages » (3 déc.)
- Réglages : trois types de contrôles (`OPT`, `kind`) : interrupteur (`switch`), sélecteur segmenté (`seg`, ex. Qualité, Format du direct) et liste de choix (`pick`, fenêtre `.modal.pickopt`). Option `menu` (Auto / En haut / Sur le côté) pour forcer la barre latérale.
- Menu : téléphone = barre du bas à grosse police façon TF1+ ; PC = barre du haut façon Netflix (onglets centrés en pilules, recherche et réglages à droite) ; TV (`isTv`, heuristique de `native.js`) = barre latérale pleine (classe `html.side`), qui s'élargit en douceur (largeur animée, fond plein, sans fondu) ; `nav.js` : `railTab` / `railMove`, flèche gauche depuis le bord → barre latérale.
- Films / Séries / Direct : un clic sur l'onglet ouvre toujours en haut de page ; la recherche d'onglet masque la bannière et n'affiche que les résultats (`.pane.searching`) ; champ renommé « Rechercher un film / une série / une chaîne », lisible en entier.
- Catégories : `cleanCat()` retire les parties entre parenthèses (« ( NETFLIX | PRIME | … ) ») pour l'affichage.
- Direct enrichi : puces de groupes (Sport, Cinéma, Actualités, Enfants, Musique… `LIVE_GROUPS`, `liveGroups()`), rangée « Regardées récemment » (`pushRecent`), toutes les chaînes par catégorie (plafonds 150 / 400 par rangée), cartes avec programme en cours + barre de progression + horaire, vignette du programme (TMDB puis TVmaze), pastille du logo de la chaîne, étiquette « DIRECT ».
- Vignettes d'épisodes : serveur → TMDB (`episodeStills`) → TVmaze (`tvmazeShow`, nom exact, gratuit sans clé, ~20 appels / 10 s). Crédit TVmaze (CC BY-SA) dans `NOTICE.md` et l'écran « À propos ». Non vérifié avec le vrai catalogue (dépend de la correspondance exacte du titre).
- Fiche film/série : rangée « Similaires » sur toute la largeur, 6 affiches visibles, flèches blanches (droite, puis gauche après défilement), fondu de l'image derrière la flèche (`nearArrows`, `.near-wrap`).
- Épisode suivant : carte « Épisode suivant · lecture dans N s » en fin d'épisode (Échap / Retour la masque) et bouton « Épisodes » pendant la lecture, dans les trois lecteurs : web (`.nextup`, `.p-eps`), Android (`PlayerActivity` : `nextCard`, `openEpisodes`), PC (Lua : `draw_next`, `open_episodes`, messages `flux-titles` / `flux-goto`, option `potimarron-autonext`). Réglage « Épisode suivant automatique » respecté (sinon lecture en pause en fin d'épisode, carte avec bouton).
- Vérifié : Playwright (PC, TV 1920, téléphone 390) sans erreur, mpv Lua sous Xvfb. Java (`PlayerActivity`) seulement relu : à confirmer par la construction GitHub Actions.
- Second moteur vidéo VLC (Android seulement, optionnel) : réglage avancé « Moteur vidéo » ExoPlayer (défaut) / VLC (`engine` → `NativePlayerPlugin` choisit `VlcPlayerActivity`, libVLC 3.6.0, ABI arm64-v8a + armeabi-v7a). Interface simple : mêmes gestes et touches, sans carte « épisode suivant » ni liste d'épisodes (réservées à ExoPlayer). APK plus gros. Java jamais compilé en local : vérifier la construction GitHub Actions, jamais testé sur appareil.
- TVmaze testé avec les VRAIES données (3 déc., accès `api.tvmaze.com` + `static.tvmaze.com` ouvert dans l'environnement « IPTV_MAX_HOMEMADE ») : 6 programmes français sur 14 testés ont une image (Plus belle la vie, Columbo, Cash Investigation, Joséphine, Zone interdite, Kaamelott…), aucun faux positif. Constats : le programme du jour `schedule?country=FR` est VIDE (inutilisable) ; plusieurs séries portent le même nom (« Capital » : persane, anglaise, française) → `tvmazeShow` utilise `/search/shows`, préfère la française puis l'anglaise, écarte les autres langues ; un titre traduit n'existe que comme titre alternatif (`/shows/:id/akas`) ; les titres traduits de grands classiques US (Les Simpson, Esprits criminels) ne sont pas trouvés sans TMDB. Images d'épisodes : présentes pour Friends, ABSENTES pour Kaamelott, Plus belle la vie, Joséphine ; les saisons de certaines séries sont numérotées par année (Columbo). Épisodes chargés saison par saison (`/shows/:id/seasons` puis `/seasons/:id/episodes`), image `original` (~50-140 Ko).
- Sans clé TMDB (cas d'avant le 3 déc. ; maintenant la clé par défaut de `store.js` s'applique), seul TVmaze est interrogé : peu de programmes ont une image (rien pour sport, journaux). `programTitles()` nettoie le titre du guide (S01E02, saison, épisode, année, « direct », partie avant « - » / « : »). Pas de capture du flux : elle ouvrirait des connexions au serveur IPTV (limite de connexions, blocages).
- Épisodes : `epName()` retire le nom de la série, les étiquettes (MULTI, FHD…) et « S01E01 » du titre ; vignette plus grande (téléphone 11,5 rem ≈ 46 % de la carte, PC 15 rem). Logos de chaînes sans programme : marges réduites à 9 %.
- Lecteur PC (mpv Lua) : panneau unique « Audio et sous-titres » (`open_langs`, `draw_langs`) remplaçant les deux menus séparés : deux colonnes côte à côte, langue en français en gras + détail dessous (titre, 5.1/Stéréo, format Dolby/DTS/AAC, SRT/PGS, « Forcés », « Pour malentendants »), coche rouge sur le choix actuel, un choix s'applique tout de suite et le panneau reste ouvert (Échap / ✕ / clic extérieur le ferme). Clavier : ←/→ change de colonne, ↑/↓ choisit, Entrée applique ; touches A (audio) et S (sous-titres) ouvrent sur la bonne colonne ; Z / X décalent les sous-titres de ∓0,1 s ; boutons −/+ pour le décalage et la taille (`sub-delay`, `sub-scale`). Testé sous Xvfb avec un fichier à 3 audios et 4 sous-titres (`/tmp/claude-0/mpvtest/multi.mkv`, `drive3.py` / `drive4.py`), clavier et souris. Pas testé sur un vrai PC Windows.
- Barre Catégories / Recherche (Films, Séries, Direct) : la recherche a exactement la taille du bouton « Toutes les catégories » (16 rem sur PC, deux moitiés égales sur téléphone ; hauteurs égales).
- iOS : pas d'application. Possible en théorie (Capacitor sait faire iOS, construction sur un runner macOS de GitHub), mais il faut un compte Apple Developer payant (~99 €/an) pour installer sur iPhone sans PC (TestFlight) et un lecteur natif iOS à écrire (AVPlayer lit mal MKV / TS / DTS ; il faudrait MobileVLCKit). En attendant : la version web s'installe sur l'écran d'accueil d'un iPhone via Safari (manifeste + icône 180 présents), avec les limites de la version web (proxy Cloudflare, parfois HTTP 403).
- Trait sombre de 1 px sous la barre de menu (PC) : le dégradé de fond se répétait dans la bordure de 1 px (`background-origin` par défaut = padding-box). Corrigé par `.topbar{background-origin:border-box}` en fin de `style.css` ; vérifié en mesurant la luminosité des pixels sur un fond clair (plus aucun saut).
- Chaînes en plusieurs qualités (3 déc.) : `src/quality.js` regroupe les chaînes qui ne diffèrent que par l'étiquette (4K/UHD, FHD/1080, HD/720, SD/480, HEVC… ; sans étiquette = « Standard »). Clé de regroupement = nom sans étiquette, sans accents ni ponctuation, préfixe pays compris (« FR| TF1 HD » et « FR| TF1 4K » fusionnent, pas « TF1+ »). Une seule case (nom propre, meilleure qualité comme représentante, stable) avec `vars` = [{ id, name, label, h }]. Regroupement fait dans `api.loadCatalog` (cache marqué `q: 1`, ancien cache regroupé au chargement). Flux lancé = qualité retenue dans le lecteur (`liveQ`), sinon la meilleure ≤ « Qualité maximale » du réglage (1080p si Auto) (`pickVariant`, `src()` dans app.js). Favoris / récents mémorisés sous un ancien identifiant retrouvent la bonne case (`fresh`, `favKeys`).
  Lecteurs : web = bouton « ⚙ qualité » (`.p-qual`, `qualityPanel`) ; Android ExoPlayer = section « Qualité de la chaîne » du panneau (extra `variants`, `switchVariant`, retour `picks` mémorisé côté JS) ; PC = pastille de qualité dans la barre + menu « Qualité de la chaîne » (`flux-variants` / `flux-quality` dans mpv.js et potimarron.lua). Le moteur VLC lance la qualité choisie mais ne propose pas de changer en cours de lecture. Démo : 5 chaînes en 4 qualités. Java et mpv.js (Windows) non testés sur appareil (mpv Lua testé sous Xvfb).
- Bug corrigé : la rangée « Regardées récemment » n'apparaissait pas après avoir regardé une chaîne (`pushRecent` appelait `panes.live._pin` au lieu de `panes.live.el._pin`).
- Clé TMDB (3 déc.) : l'utilisateur a demandé de mettre sa clé gratuite (« API Key » courte, pas le jeton de lecture) EN DUR dans le dépôt : `TMDB_DEFAULT_KEY` dans `src/store.js`. Ordre : clé saisie dans Réglages → avancés > variable de dépôt `TMDB_KEY` (VITE_TMDB_KEY) > clé par défaut. Exception voulue à la règle « pas de clé API dans le dépôt » (clé TMDB uniquement). Non vérifiée : TMDB est injoignable depuis le bac à sable ; si les affiches manquent, la clé est peut-être invalide (à regénérer, puis la changer dans `store.js`).
- Identité visuelle (3 déc.) : nouvelle marque SVG (`logoMark()` dans `screens.js` : potimarron à 3 nervures en dégradé rouge, filet clair, tige blanche, bouton lecture ; identifiants de dégradé uniques par instance) + mot-symbole `wordmark()` (POTIMARRON blanc en Unbounded 800, « TV » dans une pastille rouge ; classe `.wm`). Polices embarquées dans `src/fonts` (woff2 latin, licences OFL jointes, crédit dans NOTICE.md et « À propos ») : Plus Jakarta Sans 400-800 pour toute l'interface (`body`), Unbounded 700/800 pour le nom (`--display`). Pas de CDN : tout est hors ligne.
- Animation de démarrage refaite, sobre (≈ 3,2 s) : fond sombre, les nervures se dessinent (stroke-dash), remplissage + tige + lecture au second temps du son (≈ 1,05 s), lettres qui se lèvent derrière un masque, pastille TV, filet fin. Plus de rubans, flash ni étincelles (canvas supprimé). Mêmes états `waiting` / `out`, mode `low` pris en compte.
- Icônes régénérées (sources : la marque de `screens.js`, script jetable) : `public/icon-*.png` (aussi l'icône Windows), mipmaps Android (fond adaptatif `#0B0C11`), écrans de lancement Android = fond sombre sans logo (l'ancien était l'écran Capacitor blanc à croix bleue) + `windowSplashScreenBackground`. Android non vérifié sur appareil.
- Barre du haut PC : le flou ne s'arrête plus sur une arête ; il vit dans `.topbar::before` avec un masque dégradé (le parent ne doit pas avoir de backdrop-filter). Masqué quand la barre devient pleine (défilement).
- Réglages épurés : visibles = Langue et sous-titres, Qualité maximale, Animation de démarrage, Rechercher une mise à jour (version affichée), À propos, Se déconnecter (serveur affiché). « Avancé » (replié) : Menu, Animations réduites, Mémoire tampon, Format du direct, Moteur vidéo (Android), Vider le cache. Retirés de l'écran (valeurs par défaut) : Épisode suivant automatique (reste activé), champ de clé TMDB (clé par défaut dans `store.js`).
- Lecteur PC (mpv Lua) : plus de texte d'aide au démarrage (« Clic droit : réglages… » supprimé). Chargement / mise en mémoire = anneau fin + comète lumineuse (arcs emboîtés à la même tête, vitesse modulée), lecture qui respire, fondu d'entrée après 0,25 s et de sortie (`S.busy_at`, `S.out_at`). Testé sous Xvfb (FIFO pour simuler un chargement sans fin).
