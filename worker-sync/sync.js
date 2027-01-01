// Synchronisation de la progression et des favoris entre appareils (Cloudflare Worker + KV, offre gratuite).
// Les données sont rangées sous une clé de 64 caractères hexadécimaux calculée par l'application (empreinte SHA-256 du compte) :
// le Worker ne connaît ni l'adresse du serveur IPTV, ni l'identifiant, ni le mot de passe. Rien d'autre que ce JSON n'est stocké.
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET,PUT,OPTIONS',
  'access-control-allow-headers': 'content-type',
  'cache-control': 'no-store',
};
const MAX = 200 * 1024; // octets : largement assez pour des centaines de titres
const YEAR = 365 * 24 * 3600;
const reply = (body, status) => new Response(body, { status: status || 200, headers: { ...CORS, 'content-type': 'application/json' } });

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const m = /^\/v1\/([a-f0-9]{64})$/.exec(new URL(req.url).pathname);
    if (!m) return reply('{"ok":true}');
    if (!env.SYNC) return reply('{"error":"stockage non configuré"}', 503);
    const key = m[1];
    if (req.method === 'GET') {
      const v = await env.SYNC.get(key, { cacheTtl: 30 }); // 60 s par défaut ; 30 est le minimum
      return reply(v || '{}');
    }
    if (req.method === 'PUT') {
      const body = await req.text();
      if (body.length > MAX) return reply('{"error":"trop gros"}', 413);
      let data;
      try { data = JSON.parse(body); } catch { return reply('{"error":"JSON invalide"}', 400); }
      if (!data || typeof data !== 'object' || Array.isArray(data)) return reply('{"error":"format"}', 400);
      await env.SYNC.put(key, JSON.stringify(data), { expirationTtl: YEAR }); // un an sans écriture : effacé
      return reply('{"ok":true}');
    }
    return reply('{"error":"méthode"}', 405);
  },
};
