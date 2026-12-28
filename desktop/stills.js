// Vignettes d'épisodes pour le panneau « Épisodes » de mpv. mpv n'affiche que des pixels bruts (BGRA, alpha prémultiplié) à la taille exacte :
// l'image est téléchargée ici, recadrée, arrondie, assombrie en bas, puis écrite dans un fichier temporaire que le lecteur pose à l'écran.
const { nativeImage, net } = require('electron');

const MAX = 4 * 1024 * 1024;
const sources = new Map(); // adresse → image décodée (promesse), réutilisée quand la fenêtre change de taille

async function load(url) {
  const r = await net.fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!r.ok || Number(r.headers.get('content-length')) > MAX) throw new Error('image refusée');
  const img = nativeImage.createFromBuffer(Buffer.from(await r.arrayBuffer()));
  if (img.isEmpty()) throw new Error('image illisible');
  return img;
}

// Coins arrondis (bord lissé) et fondu sombre sur le bas de l'image. Modifie `px` sur place.
function finish(px, w, h, radius) {
  const from = h * 0.55;
  for (let y = 0; y < h; y++) {
    const dark = y > from ? 1 - 0.55 * ((y - from) / (h - from)) : 1;
    const dy = Math.max(radius - (y + 0.5), y + 0.5 - (h - radius), 0);
    for (let x = 0; x < w; x++) {
      const dx = Math.max(radius - (x + 0.5), x + 0.5 - (w - radius), 0);
      const a = dx && dy ? Math.min(1, Math.max(0, radius - Math.sqrt(dx * dx + dy * dy) + 0.5)) : 1;
      const i = (y * w + x) * 4, k = a * dark;
      px[i] *= k; px[i + 1] *= k; px[i + 2] *= k; px[i + 3] = Math.round(255 * a);
    }
  }
  return px;
}

// Vignette sélectionnée : couleurs plus vives, disque rouge vif et triangle blanc au centre (mpv pose les images au-dessus de son dessin, l'icône doit donc être dans l'image).
function playIcon(px, w, h) {
  const R = h * 0.2, r = R * 0.5, cx = w / 2, cy = h / 2;
  for (let i = 0; i < px.length; i += 4) { // saturation + 35 %, sans dépasser l'alpha (prémultiplié)
    const g = px[i] * 0.07 + px[i + 1] * 0.72 + px[i + 2] * 0.21;
    for (let c = 0; c < 3; c++) px[i + c] = Math.max(0, Math.min(px[i + 3], (g + (px[i + c] - g) * 1.35) * 1.06));
  }
  const mix = (i, bgr, a) => { for (let c = 0; c < 3; c++) px[i + c] = Math.round(px[i + c] * (1 - a) + bgr[c] * a); };
  const cover = (d) => Math.min(1, Math.max(0, d + 0.5)); // bord lissé
  for (let y = Math.max(0, Math.floor(cy - R - 1)); y < Math.min(h, cy + R + 1); y++) {
    for (let x = Math.max(0, Math.floor(cx - R - 1)); x < Math.min(w, cx + R + 1); x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy, i = (y * w + x) * 4;
      mix(i, [58, 45, 255], cover(R - Math.sqrt(dx * dx + dy * dy)));
      const right = (r - dx - Math.abs(dy) * 1.6) / 1.89; // triangle : pointe à droite, base à gauche
      mix(i, [255, 255, 255], cover(Math.min(right, dx + r * 0.62)));
    }
  }
  return px;
}

async function still(url, w, h, selected) {
  if (!sources.has(url)) {
    if (sources.size > 80) sources.delete(sources.keys().next().value);
    const p = load(url);
    sources.set(url, p);
    p.catch(() => sources.delete(url));
  }
  const img = await sources.get(url);
  const s = img.getSize(), k = Math.max(w / s.width, h / s.height);
  const cw = Math.min(s.width, Math.round(w / k)), ch = Math.min(s.height, Math.round(h / k));
  const out = img.crop({ x: Math.floor((s.width - cw) / 2), y: Math.floor((s.height - ch) / 2), width: cw, height: ch }).resize({ width: w, height: h, quality: 'good' });
  const px = Buffer.from(out.toBitmap());
  if (px.length !== w * h * 4) throw new Error('taille inattendue');
  finish(px, w, h, Math.round(h * 0.09));
  return selected ? playIcon(px, w, h) : px;
}

module.exports = { still, finish, playIcon };
