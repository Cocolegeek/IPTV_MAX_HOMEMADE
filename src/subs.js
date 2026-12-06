// Sous-titres français en ligne (OpenSubtitles, API v1). Les identifiants sont ceux de l'utilisateur, saisis dans les Réglages et gardés
// seulement sur l'appareil : rien n'est dans le dépôt. Un compte gratuit suffit (quota de téléchargements par jour).
import { kv } from './store.js';

const API = 'api.opensubtitles.com';
// Clé d'API : celle saisie dans les Réglages, sinon celle fournie à la construction (variable de dépôt OSUB_KEY → VITE_OSUB_KEY), jamais écrite dans le code.
// Elle identifie l'application et suffit à chercher et télécharger (quota anonyme). Un compte (identifiant + mot de passe, facultatif) relève le quota.
// Clé gratuite de l'utilisateur, volontairement dans le dépôt (comme la clé TMDB) : elle identifie l'application, pas une personne.
const OSUB_DEFAULT_KEY = 'IqsMwo7cPmHhLuUFdMBcPxGb1qUJxDka';
export const osub = {
  get: () => { const c = kv.get('osub', {}); return { ...c, key: c.key || import.meta.env.VITE_OSUB_KEY || OSUB_DEFAULT_KEY }; },
  custom: () => kv.get('osub', {}),
  set: (v) => kv.set('osub', v),
};
export const osubReady = () => !!osub.get().key;
export const osubAccount = () => { const c = osub.get(); return !!(c.user && c.pass); };

let session = null; // { token, host }
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('délai dépassé')), ms))]);

async function call(path, init, host) {
  const c = osub.get();
  const r = await fetch(`https://${host || API}/api/v1${path}`, {
    ...init,
    headers: { 'Api-Key': c.key, 'Content-Type': 'application/json', Accept: 'application/json', ...(init && init.headers), ...(session && session.token && !(init && init.noAuth) ? { Authorization: 'Bearer ' + session.token } : {}) },
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.message || 'Erreur ' + r.status); e.status = r.status; throw e; }
  return j;
}

async function login() {
  const c = osub.get();
  session = null;
  if (!(c.user && c.pass)) { session = { token: '', host: API }; return session; } // sans compte : quota anonyme, clé seule
  const j = await call('/login', { method: 'POST', body: JSON.stringify({ username: c.user, password: c.pass }), noAuth: true });
  session = { token: j.token, host: (j.base_url || API).replace(/^https?:\/\//, '') };
  return session;
}

/** Vérifie les identifiants (bouton « Tester » des Réglages). Renvoie un message lisible. */
export async function testLogin() {
  try {
    if (!osubAccount()) { const s = await withTimeout(call('/infos/languages', { noAuth: true }), 8000); return s ? { ok: true } : { ok: false, msg: 'Connexion impossible' }; } await withTimeout(login(), 8000); return { ok: true }; } catch (e) { return { ok: false, msg: e.status === 401 || e.status === 403 ? 'Identifiants refusés' : (e.message || 'Connexion impossible') }; }
}

export const SUB_LANGS = [['fr', 'Français'], ['en', 'Anglais'], ['es', 'Espagnol']];

const pickBest = (list) => list
  .filter((a) => a.files && a.files[0])
  .sort((a, b) => (a.ai_translated ? 1 : 0) - (b.ai_translated ? 1 : 0) || (a.hearing_impaired ? 1 : 0) - (b.hearing_impaired ? 1 : 0) || (b.download_count || 0) - (a.download_count || 0))[0];

/**
 * Un sous-titre d'une langue pour un film ou un épisode (identifiant TMDB), téléchargé seulement à la demande : { u: lien } ou { msg: raison }.
 * La recherche est gratuite ; seul le téléchargement compte dans le quota du compte.
 */
export async function onlineSubtitle({ tmdbId, season, episode }, lang) {
  if (!osubReady()) return { msg: 'Sous-titres en ligne non activés (clé d’API manquante, voir Réglages → Lecture)' };
  if (!tmdbId) return { msg: 'Titre non reconnu : pas de sous-titre en ligne' };
  const id = [tmdbId, season || 0, episode || 0, lang].join(':');
  const cache = kv.get('osubl', {});
  if (cache[id] && Date.now() - cache[id].at < 3 * 3600 * 1000) return { u: cache[id].u };
  const run = async () => {
    if (!session) await login();
    const q = season != null && episode != null
      ? `episode_number=${encodeURIComponent(episode)}&languages=${encodeURIComponent(lang)}&order_by=download_count&order_direction=desc&parent_tmdb_id=${encodeURIComponent(tmdbId)}&season_number=${encodeURIComponent(season)}&type=episode`
      : `languages=${encodeURIComponent(lang)}&order_by=download_count&order_direction=desc&tmdb_id=${encodeURIComponent(tmdbId)}&type=movie`;
    // Les paramètres doivent être dans l'ordre alphabétique : sinon l'API répond par une redirection.
    const s = await call(`/subtitles?${q}`, {}, session.host);
    const best = pickBest((s.data || []).map((d) => d.attributes || {}));
    if (!best) return { msg: 'Aucun sous-titre ' + ((SUB_LANGS.find((x) => x[0] === lang) || [0, lang])[1]).toLowerCase() + ' trouvé' };
    const d = await call('/download', { method: 'POST', body: JSON.stringify({ file_id: best.files[0].file_id, sub_format: 'srt' }) }, session.host);
    if (!d.link) return { msg: 'Téléchargement impossible' };
    cache[id] = { u: d.link, at: Date.now() };
    kv.set('osubl', cache);
    return { u: d.link };
  };
  try { return await withTimeout(run(), 15000); } catch (e) {
    if (e.status === 401) session = null;
    return { msg: e.status === 406 || e.status === 429 ? 'Quota de téléchargements atteint pour aujourd’hui' : e.status === 401 || e.status === 403 ? 'Identifiants OpenSubtitles refusés' : 'Sous-titres en ligne indisponibles' };
  }
}
