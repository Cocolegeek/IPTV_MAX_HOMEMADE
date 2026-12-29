# Crédits et licences

**Potimarron TV** est un lecteur : il ne fournit, n'héberge et ne recommande aucun contenu. L'utilisateur est seul responsable des flux qu'il lit et doit disposer des droits correspondants.

Le projet est publié sous licence **GNU GPL v3** (voir `LICENSE`), car il embarque des composants GPL (décodeur FFmpeg sur Android, mpv sur Windows). Le code source est disponible dans ce dépôt.

## Composants tiers
| Composant | Rôle | Licence |
|---|---|---|
| [AndroidX Media3 / ExoPlayer](https://github.com/androidx/media) | lecteur vidéo Android | Apache-2.0 |
| [FFmpeg](https://ffmpeg.org) via [jellyfin/media3-ffmpeg-decoder](https://github.com/jellyfin/jellyfin-android) | audio AC3 / E-AC3 / DTS sur Android | GPL-3.0 (LGPL-2.1+ pour FFmpeg seul) |
| [VLC / libVLC](https://www.videolan.org) | second moteur vidéo Android (optionnel) | LGPL-2.1+ |
| [mpv](https://mpv.io) (embarque FFmpeg) | lecteur vidéo Windows, Mac et Linux ; sources chez le projet d'origine | GPL-2.0+ |
| [Capacitor](https://capacitorjs.com) | application Android | MIT |
| [Electron](https://www.electronjs.org), electron-updater | logiciel pour ordinateur (Windows, Mac, Linux) ; licences de Chromium livrées avec Electron | MIT |
| AndroidX, Guava | bibliothèques de l'application Android | Apache-2.0 |
| [hls.js](https://github.com/video-dev/hls.js), [mpegts.js](https://github.com/xqq/mpegts.js) | lecture web | Apache-2.0 |
| [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans), [Audiowide](https://fonts.google.com/specimen/Audiowide) | polices (fichiers dans `src/fonts`, licences OFL jointes) | SIL OFL 1.1 |

## Données
Ce produit utilise l'API de TMDB mais n'est ni approuvé ni certifié par TMDB.
Affiches, visuels, synopsis, distributions et avis proviennent de [The Movie Database](https://www.themoviedb.org). L'usage de la clé TMDB gratuite est réservé à un usage non commercial.

Les vignettes d'épisodes et de programmes de secours proviennent de l'API gratuite de [TVmaze](https://www.tvmaze.com), sous licence [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

Les repères d'intro, de résumé et de générique viennent de [TheIntroDB](https://theintrodb.org). Les matchs, scores et écussons viennent de l'API publique d'[ESPN](https://www.espn.com) (sans clé, non officielle) ; noms et écussons restent la propriété des clubs et des ligues. Les affiches annoncées sur les chaînes sportives françaises viennent aussi du guide libre [XML TV Fr](https://github.com/racacax/XML-TV-Fr). Les logos de chaînes manquants sont complétés depuis la base [iptv-org](https://github.com/iptv-org) et restent la propriété de leurs titulaires. Les bandes-annonces s'ouvrent sur YouTube.

Mode démonstration (caché) : flux de test iptv-org, films d'archive.org (domaine public ou Creative Commons) et flux de test de Mux.
