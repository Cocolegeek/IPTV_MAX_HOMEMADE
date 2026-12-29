# Potimarron TV : consignes pour Claude

Lecteur IPTV (Xtream) personnel, nommé Potimarron TV (anciens noms : Flux, Kokoon, Koala TV ; identifiants techniques `flux` à ne pas renommer : appId, `FluxSetup.exe`, protocole `flux://`). Répondre en français, en tutoyant. État du projet : voir `MEMORY.md` (résumé court, à tenir à jour ; le journal détaillé est `docs/HISTORIQUE.md`, à fouiller par `grep` ou `graphify query`, jamais à lire en entier).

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
- `.github/workflows/` : `release.yml` (APK + Windows ; publie seulement sur `main`), `mac.yml` (ajoute ensuite le `.dmg` à la dernière version, avec relances), `linux.yml` (ajoute ensuite l'AppImage ; sur un push de `desktop/`, construit et essaie sans publier), `pages.yml`, `worker.yml`.

## Vérifier
`npm ci && npm run build`. Java/Gradle et electron-builder ne sont vérifiés que par GitHub Actions.
Notes de version (« Nouveautés » de l’app, produites par `.github/scripts/release_notes.py`) : n’y figure que ce qui change l’expérience de l’utilisateur, en phrases courtes et claires.
- Changement visible : le sujet du commit est la phrase (français courant, sans jargon), ou une ou plusieurs lignes `Notes: <phrase>` dans le message si le sujet doit rester technique.
- Technique, interne ou petit réglage : sujet libre (pour l’historique git) **et** une ligne `Notes: -` ; l’app affiche alors, une seule fois par version, « Optimisations et améliorations diverses. ». Une phrase neutre précise est possible : `Notes: Optimisation du cache.`
- Oublier `Notes:` sur un commit technique publie son sujet tel quel : toujours y penser avant de pousser.
`release.yml` ne se lance sur push que si un fichier de ses `paths` change ; sinon, *Run workflow*.
Un push réussi ne prouve pas une construction réussie : vérifier le résultat de l'exécution.
Après un push : surveiller les deux exécutions du commit (Pages + « Applications (Android et Windows) ») avec `gh api repos/…/actions/runs?head_sha=…` ; `release.yml` met les exécutions en file (pas d'annulation), on peut donc pousser sans attendre la précédente.
Animation d'ouverture : la mesurer avant et après toute retouche (trace Chromium, coût de dessin « tout l'écran redessiné ») ; le potimarron est la vidéo `src/img/cn/spin.webm` (refaite avec `tools/pumpkin/runvideo.sh` puis `build_video.py`, voir son README) ; repli : la marque fixe `mark.webp`. L'ouverture reste épurée et courte : ≈ 1,5 s quand tout est prêt, prolongée au plus à 4,5 s pour finir le préchargement (demande du 29/12, un toucher la passe) (marque, nom, barre fine seulement si le chargement dure). Lua (`desktop/mpv-ui`) : syntaxe vérifiable avec `pip install lupa` ; le reste (mpv, Electron, Java) seulement par Actions ou sur l'appareil de l'utilisateur, à dire honnêtement.

## Économiser les jetons
- Commencer par `MEMORY.md` (court). Pour chercher dans le code : `graphify query` / `graphify def` / `graphify callers` avant tout `grep` ou lecture de fichier entier ; lire ensuite seulement les lignes indiquées (`graphify` est installé par le hook de démarrage de `.claude/settings.json` s'il manque : `uv tool install graphifyy`).
- Après une modification du code : `graphify update .` (local, gratuit) puis commiter `graphify-out/graph.json` et `GRAPH_REPORT.md` (le diff de `graph.json` est volumineux et c'est normal).
- Fichiers énormes à éviter : `src/app.js`, `PlayerActivity.java`, `potimarron.lua` (lire par plages, après `graphify def/outline`), `docs/HISTORIQUE.md`.
- Skills et plugins : `frontend-design` est activé au niveau du dépôt ; ne pas réactiver le plugin Confluent (hors sujet). Chaque skill ou plugin ajouté coûte des jetons à chaque session (descriptions chargées) : n'en ajouter que s'il sert ce projet. Utiles déjà disponibles : `graphify` (recherche dans le code), `simplify` et `code-review` (relecture avant un gros push), `fewer-permission-prompts`. Lecture interdite par `.claude/settings.json` (fichiers énormes ou générés) : `node_modules`, `dist`, `package-lock.json`, `graphify-out/graph.json`, APK.
- Fin de lot : détail dans `docs/HISTORIQUE.md`, résumé de trois lignes dans `MEMORY.md`.
- Backlog : section « Backlog » de `MEMORY.md` ; le tenir à jour, ne pas y piocher sans demande.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, use the graph before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. For a precise structural lookup, run a terse `file:line` command — `graphify def NAME`, `graphify callers NAME` / `graphify callees NAME` (add `--depth 3` for callers of callers), `graphify chain FROM TO`, `graphify importers FILE`, `graphify tests NAME`, or `graphify outline FILE`; `callers` already cross-checks with rg, so do not grep again to confirm. Use `graphify query "<question>"` for a broad question about how a feature spans files. Read raw files only for the lines these commands point to. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
