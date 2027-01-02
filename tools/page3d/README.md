# Page Télécharger : scène 3D et captures

- `scene.js` : télé, ordinateur et téléphone en three.js. `npm install && npm run build` écrit `site/telecharger/scene.js`.
- `rendus.cjs` : images fixes (`site/telecharger/rendu-*.webp`) tirées de la même scène ; voir l'en-tête du fichier.
- `captures/` : captures de la vraie application avec un faux serveur Xtream (comptes et profils fictifs). Dans `/tmp/cap` :
  `data.py` (catalogue TMDB), `ev.py` (matchs ESPN), `logos.json` (logos des chaînes du dépôt tv-logo/tv-logos : `{"TF1": "https://…/tf1-fr.png"}`),
  puis `npm run build && npx vite preview --port 4180` à la racine, `node run.cjs tv pc phone` et `node sports.cjs tv pc phone`.
- `lecteurs/` : vrai lecteur Android, photographié par le workflow « Captures du lecteur » (branches `claude/**`).
  Le lecteur ordinateur (`pc-lecteur-film.png`, `pc-lecteur-serie.png`) : mpv avec `desktop/mpv-ui/potimarron.lua` sous Xvfb.
- `ecrans.py <dossier des captures>` : convertit tout en WebP dans `site/telecharger/ecrans/`.

`site/` est copié sur le site par `pages.yml` après la construction : rien de lourd ne part dans les applications. Voir la page en local : `mkdir -p /tmp/site && cp -r public/. site/. /tmp/site && python3 -m http.server 4190 -d /tmp/site`.
Après les captures principales, `node nav.cjs tv pc phone` photographie la sélection qui avance (effet vidéo).
`node prof.cjs tv pc phone` photographie la gestion des profils (avec portraits).
