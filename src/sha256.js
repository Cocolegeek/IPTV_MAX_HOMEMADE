// SHA-256 en JavaScript : `crypto.subtle` n'existe pas dans l'application pour ordinateur (page `flux://`, contexte non sécurisé).
const primes = (n) => { const o = []; for (let i = 2; o.length < n; i++) if (o.every((p) => i % p)) o.push(i); return o; };
const frac = (x) => ((x - Math.floor(x)) * 4294967296) | 0;
const P = primes(64), K = P.map((p) => frac(Math.cbrt(p))), H0 = P.slice(0, 8).map((p) => frac(Math.sqrt(p)));
const rot = (x, n) => (x >>> n) | (x << (32 - n));

export function sha256(text) {
  const src = new TextEncoder().encode(text), n = src.length;
  const data = new Uint8Array(((n + 72) >> 6) << 6), view = new DataView(data.buffer);
  data.set(src); data[n] = 128;
  view.setUint32(data.length - 8, Math.floor(n / 536870912)); view.setUint32(data.length - 4, n << 3);
  const h = H0.slice(), w = new Int32Array(64);
  for (let off = 0; off < data.length; off += 64) {
    for (let i = 0; i < 64; i++) {
      if (i < 16) { w[i] = view.getInt32(off + i * 4); continue; }
      const a = w[i - 15], b = w[i - 2];
      w[i] = w[i - 16] + (rot(a, 7) ^ rot(a, 18) ^ (a >>> 3)) + w[i - 7] + (rot(b, 17) ^ rot(b, 19) ^ (b >>> 10));
    }
    let [a, b, c, d, e, f, g, z] = h;
    for (let i = 0; i < 64; i++) {
      const t = (z + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
      const u = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      z = g; g = f; f = e; e = (d + t) | 0; d = c; c = b; b = a; a = (t + u) | 0;
    }
    [a, b, c, d, e, f, g, z].forEach((v, i) => { h[i] = (h[i] + v) | 0; });
  }
  return h.map((v) => (v >>> 0).toString(16).padStart(8, '0')).join('');
}
