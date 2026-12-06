// Client minimal de l'API OpenSubtitles v1 pour le lecteur Windows : un sous-titre, cherché puis téléchargé seulement à la demande.
// Clé et compte viennent des Réglages de l'utilisateur (transmis par l'application, jamais écrits dans le dépôt ni journalisés).
async function call(key, token, host, path, body) {
  const r = await fetch(`https://${host}/api/v1${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'Api-Key': key, Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': 'PotimarronTV v1', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error('http');
    e.status = r.status;
    throw e;
  }
  return j;
}

const NAMES = { fr: 'Français', en: 'Anglais', es: 'Espagnol' };

// ref : { tmdbId, season?, episode? } → { u: lien } ou { msg: raison }
async function link(auth, ref, lang) {
  const [key, user, pass] = auth || [];
  if (!key) return { msg: 'Sous-titres en ligne non activés (clé d’API manquante)' };
  if (!ref || !ref.tmdbId || !NAMES[lang]) return { msg: 'Titre non reconnu : pas de sous-titre en ligne' };
  try {
    // Sans compte : la clé seule suffit (quota anonyme). Avec un compte : connexion, quota plus large.
    const login = user && pass ? await call(key, null, 'api.opensubtitles.com', '/login', { username: user, password: pass }) : { token: '' };
    const host = String(login.base_url || 'api.opensubtitles.com').replace(/^https?:\/\//, '');
    const hasEp = ref.season != null && ref.episode != null;
    // Paramètres dans l'ordre alphabétique (sinon l'API répond par une redirection).
    const q = hasEp ? `episode_number=${+ref.episode}&languages=${lang}&order_by=download_count&order_direction=desc&parent_tmdb_id=${+ref.tmdbId}&season_number=${+ref.season}&type=episode` : `languages=${lang}&order_by=download_count&order_direction=desc&tmdb_id=${+ref.tmdbId}&type=movie`;
    const s = await call(key, login.token, host, `/subtitles?${q}`);
    const best = (s.data || []).map((d) => d.attributes || {}).filter((a) => a.files && a.files[0])
      .sort((a, b) => (a.ai_translated ? 1 : 0) - (b.ai_translated ? 1 : 0) || (a.hearing_impaired ? 1 : 0) - (b.hearing_impaired ? 1 : 0) || (b.download_count || 0) - (a.download_count || 0))[0];
    if (!best) return { msg: 'Aucun sous-titre ' + NAMES[lang].toLowerCase() + ' trouvé' };
    const d = await call(key, login.token, host, '/download', { file_id: best.files[0].file_id, sub_format: 'srt' });
    return d.link ? { u: d.link, label: NAMES[lang] + ' (en ligne)' } : { msg: 'Téléchargement impossible' };
  } catch (e) {
    const st = e && e.status;
    return { msg: st === 406 || st === 429 ? 'Quota de téléchargements atteint pour aujourd’hui' : st === 401 || st === 403 ? 'Identifiants OpenSubtitles refusés' : 'Sous-titres en ligne indisponibles' };
  }
}

module.exports = { link };
