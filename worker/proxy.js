// Proxy Cloudflare Worker (offre gratuite) : ajoute le CORS, passe l'http en https,
// et réécrit les playlists HLS pour que les segments passent aussi par le proxy.
// Sécurité : seuls les hôtes listés dans ALLOWED_HOSTS sont accessibles (jamais de proxy ouvert).
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'range,content-type',
  'access-control-expose-headers': 'content-length,content-range,accept-ranges',
};
const text = (s, status) => new Response(s, { status, headers: CORS });

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const self = new URL(req.url);
    const target = self.searchParams.get('u');
    if (!target) return text('ok', 200);
    let t;
    try { t = new URL(target); } catch { return text('URL invalide', 400); }
    if (!/^https?:$/.test(t.protocol)) return text('Protocole refusé', 400);
    const allowed = (env.ALLOWED_HOSTS || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (!allowed.length) return text('ALLOWED_HOSTS non configuré', 403);
    if (!allowed.includes(t.hostname)) return text('Hôte non autorisé : ' + t.hostname, 403);

    const headers = {};
    // Identifiant de lecteur demandé par le fournisseur (variable USER_AGENT de wrangler.toml).
    if (env.USER_AGENT) headers['user-agent'] = env.USER_AGENT;
    const range = req.headers.get('range'); if (range) headers.range = range;
    let res;
    try { res = await fetch(t.href, { headers, redirect: 'follow' }); } catch (e) { return text('Serveur injoignable', 502); }

    const out = new Headers(CORS);
    ['content-type', 'content-range', 'accept-ranges', 'cache-control'].forEach((k) => { const v = res.headers.get(k); if (v) out.set(k, v); });

    const ct = res.headers.get('content-type') || '';
    if (/\.m3u8(\?|$)/i.test(res.url) || /mpegurl/i.test(ct)) {
      const body = await res.text();
      const base = res.url;
      const prox = (u) => `${self.origin}${self.pathname}?u=${encodeURIComponent(new URL(u, base).href)}`;
      const rewritten = body.split('\n').map((l) => {
        l = l.replace(/\r$/, '');
        if (!l.trim()) return l;
        if (l.startsWith('#')) return l.replace(/URI="([^"]+)"/g, (_, u) => `URI="${prox(u)}"`);
        return prox(l.trim());
      }).join('\n');
      out.set('content-type', 'application/vnd.apple.mpegurl');
      return new Response(rewritten, { status: res.status, headers: out });
    }
    return new Response(res.body, { status: res.status, headers: out });
  },
};
