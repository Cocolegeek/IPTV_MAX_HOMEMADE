// Stockage local (identifiants, réglages, caches). Rien n'est envoyé ailleurs qu'à ton serveur IPTV et TMDB.
const get = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
// Écouteur de changement pour la progression et les favoris (synchronisation entre appareils, voir sync.js).
let onSet = null;
export const watchSet = (f) => { onSet = f; };
const set = (k, v, during) => {
  const watched = onSet && (k === 'prog' || k === 'likes' || k === 'teams');
  const before = watched ? get(k, {}) : null;
  try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
  if (watched) { try { onSet(k, before, v, during); } catch {} }
};

export const defaults = {
  buffer: 0,           // secondes préchargées ; 0 = auto (15 s en direct, 45 s en film)
  maxQuality: 0,       // 0 = auto, sinon hauteur max (ex. 1080)
  liveFormat: 'auto',   // auto | m3u8 | ts (auto : HLS, repli MPEG-TS si le flux échoue ou ne démarre pas)
  aspect: 'contain',   // contain | cover | fill
  lowPower: false,     // coupe animations lourdes (vieilles TV)
  autoNext: true,
  audioMode: 'auto',   // auto | vf | vo | vostfr (langue de l'audio et des sous-titres)
  subSize: 'm',        // s | m | l | xl (taille des sous-titres)
  subColor: 'white',   // white | yellow | cyan | green
  subBold: false,      // sous-titres en gras
  subPos: 'mid',       // low | mid | high (hauteur des sous-titres)
  subFont: 'sans',     // sans | serif | mono (police des sous-titres)
  subBg: 'outline',    // outline | shadow | box (contour, ombre ou bandeau)
  uiSize: 'm',         // m | l | xl (taille du texte de toute l'interface)
  menu: 'auto',        // auto | top | side (auto : barre latérale sur télévision)
  livePreview: true,   // aperçu en miniature de la chaîne sélectionnée dans le direct (ouvre une 2e connexion brève au serveur)
  thumbs: true,        // Android : aperçus d'images pendant l'avance à la télécommande (2e connexion brève au serveur)
  engine: 'exo',       // exo | vlc (Android : moteur vidéo)
  intro: true,         // animation de démarrage
  introSound: true,    // son de démarrage (tudum)
  sync: true,          // synchronisation de la progression et des favoris entre appareils (si un Worker est configuré)
};
export const account = { get: () => get('acct', null), set: (v) => set('acct', v), clear: () => localStorage.removeItem('acct') };
// Dernier lien M3U utilisé : conservé après déconnexion pour préremplir la connexion.
export const m3u = { get: () => get('m3u', ''), set: (v) => set('m3u', v) };
export const settings = {
  get: () => ({ ...defaults, ...get('settings', {}) }),
  set: (v) => set('settings', v),
};
// Clé TMDB : celle saisie dans les Réglages, sinon celle fournie au build (VITE_TMDB_KEY), sinon la clé par défaut
// ci-dessous (clé gratuite de l'utilisateur, volontairement dans le dépôt : elle est de toute façon lisible dans l'app).
const TMDB_DEFAULT_KEY = 'bb7a7ef8e180dedddd8fa9616aed3c22';
export const tmdbKey = {
  get: () => get('tmdbKey', '') || import.meta.env.VITE_TMDB_KEY || TMDB_DEFAULT_KEY,
  custom: () => get('tmdbKey', ''),
  set: (v) => set('tmdbKey', v),
};
export const kv = { get, set };
