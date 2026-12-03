// Diagnostic réseau (logiciel Windows) : quand le serveur IPTV est injoignable, indique où ça casse
// (nom d'hôte, connexion TCP, réponse HTTP), sans jamais envoyer d'identifiants ni les afficher.
const dns = require('dns');
const net = require('net');

const userAgent = 'VLC/3.0.20 LibVLC/3.0.20';

// Connexion TCP puis requête vide (GET /) : renvoie « TCP ok · HTTP 200 », « TCP ECONNREFUSED », « TCP ok · coupée (ECONNRESET) »…
function tcp(host, port, hostHeader) {
  return new Promise((resolve) => {
    let done = false;
    let up = false;
    const end = (s) => { if (!done) { done = true; sock.destroy(); resolve(s); } };
    const sock = net.connect({ host, port, timeout: 8000 });
    sock.once('timeout', () => end('TCP délai'));
    sock.once('error', (e) => end(up ? 'TCP ok · coupée (' + (e.code || 'erreur') + ')' : 'TCP ' + (e.code || 'erreur')));
    sock.once('connect', () => {
      up = true;
      sock.removeAllListeners('timeout');
      sock.setTimeout(8000, () => end('TCP ok · pas de réponse'));
      sock.write('GET / HTTP/1.1\r\nHost: ' + hostHeader + '\r\nUser-Agent: ' + userAgent + '\r\nConnection: close\r\n\r\n');
    });
    sock.once('data', (d) => { const m = String(d).match(/^HTTP\/\d(?:\.\d)? (\d{3})/); end('TCP ok · HTTP ' + (m ? m[1] : '?')); });
    sock.once('close', () => end('TCP ok · fermée sans réponse'));
  });
}

async function diagnose(url) {
  let t;
  try { t = new URL(url); } catch { return 'adresse invalide'; }
  const port = Number(t.port) || (t.protocol === 'https:' ? 443 : 80);
  const list = await new Promise((resolve) => dns.lookup(t.hostname, { all: true }, (err, a) => resolve(err ? err : a)));
  if (list instanceof Error) return 'DNS ' + (list.code || 'échec');
  const out = [];
  for (const a of list.slice(0, 2)) {
    // Sur HTTPS la requête vide n'a pas de sens : seule la connexion TCP est testée.
    const r = t.protocol === 'https:' ? await tcp(a.address, port, t.host).then((s) => s.replace(/ · .*/, '')) : await tcp(a.address, port, t.host);
    out.push(a.address + ' → ' + r);
  }
  return 'DNS ' + out.join(' ; ');
}

module.exports = { diagnose };
