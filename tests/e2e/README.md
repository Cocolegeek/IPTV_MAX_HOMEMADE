# Environnements de test par support

Le même parcours (`scenario.mjs`) est joué sur chaque support, avec le catalogue fictif (`?demo=1`, aucun serveur ni réseau).
Il est lancé par GitHub Actions (`.github/workflows/tests-supports.yml`) à chaque changement de l'application ; les captures sont dans les artefacts de l'exécution.

| Support | Où il tourne | Commande |
|---|---|---|
| TV, Windows, téléphone (navigateur) | Chromium émulé | `npm run build && node tests/e2e/web.mjs` |
| Logiciel Windows | Electron réel sur Windows | `node tests/e2e/windows.mjs` |
| Android téléphone et Android TV | APK sur émulateur | `node tests/e2e/android.mjs phone` ou `tv` |

`web.mjs` et `windows.mjs` demandent `npm i --no-save playwright@1.56.1`. 
`ordinateur.mjs` lance le logiciel de bureau construit et lit une vraie courte vidéo (`essai.mp4`) jusqu'au bout. Il bloque la publication de Windows (`release.yml`) et de Linux (`linux.yml`), et essaie la mise à jour intégrée sous Linux.
