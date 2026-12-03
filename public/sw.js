// Potimarron TV : cache de l'application pour la version web (jamais utilisé dans les applications Android / Windows).
// - Fichiers de /assets/ : leur nom change à chaque version, on les garde donc tels quels (ouverture instantanée au retour).
// - Page d'accueil : toujours demandée au réseau d'abord (nouvelle version immédiate) ; le cache ne sert que hors ligne.
// - Tout le reste (serveur IPTV, flux vidéo, TMDB, proxy, téléchargements) passe sans que ce fichier n'y touche.
const BUILD = '__BUILD__';
const CACHE = 'ptv-' + BUILD;
const SCOPE = new URL(self.registration.scope).pathname;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    // On garde la version actuelle et la précédente (une page restée ouverte peut encore charger ses anciens modules).
    const names = (await caches.keys()).filter((k) => k.indexOf('ptv-') === 0).sort();
    await Promise.all(names.slice(0, Math.max(0, names.length - 2)).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== self.location.origin || u.pathname.indexOf(SCOPE) !== 0) return;
  const rel = u.pathname.slice(SCOPE.length);
  if (rel.indexOf('assets/') === 0) {
    e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then((res) => {
      if (res.ok && res.type === 'basic') { const c = res.clone(); caches.open(CACHE).then((x) => x.put(r, c)).catch(() => {}); }
      return res;
    })));
  } else if (r.mode === 'navigate' && (rel === '' || rel === 'index.html')) {
    e.respondWith(fetch(r).then((res) => {
      if (res.ok && res.type === 'basic') { const c = res.clone(); caches.open(CACHE).then((x) => x.put(new Request(SCOPE), c)).catch(() => {}); }
      return res;
    }).catch(() => caches.match(new Request(SCOPE)).then((hit) => hit || Response.error())));
  }
});
