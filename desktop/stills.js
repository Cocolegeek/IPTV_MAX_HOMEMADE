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
function finish(px, w, h, radius, selected, pct) {
  const from = h * 0.55;
  // Avancement de l'épisode : trait rouge au ras de la vignette, fond gris clair (BGR).
  const bar = pct > 0 ? h - Math.max(3, Math.round(h * 0.04)) : h, red = w * Math.max(3, Math.min(100, pct || 0)) / 100;
  for (let y = 0; y < h; y++) {
    const dark = y > from ? 1 - (selected ? 0.25 : 0.55) * ((y - from) / (h - from)) : 1;
    const dy = Math.max(radius - (y + 0.5), y + 0.5 - (h - radius), 0);
    for (let x = 0; x < w; x++) {
      const dx = Math.max(radius - (x + 0.5), x + 0.5 - (w - radius), 0);
      const a = dx && dy ? Math.min(1, Math.max(0, radius - Math.sqrt(dx * dx + dy * dy) + 0.5)) : 1;
      const i = (y * w + x) * 4, k = a * dark;
      if (y >= bar) {
        if (x < red) { px[i] = 37 * a; px[i + 1] = 28 * a; px[i + 2] = 238 * a; }
        else for (let c = 0; c < 3; c++) px[i + c] = (px[i + c] * dark * 0.68 + 255 * 0.32) * a;
      } else { px[i] *= k; px[i + 1] *= k; px[i + 2] *= k; }
      px[i + 3] = Math.round(255 * a);
    }
  }
  return px;
}

// Vignette sélectionnée : couleurs plus vives (saturation + 60 %, lumière + 15 %), sans dépasser l'alpha (prémultiplié). Modifie `px` sur place.
function vivid(px) {
  for (let i = 0; i < px.length; i += 4) {
    const g = px[i] * 0.07 + px[i + 1] * 0.72 + px[i + 2] * 0.21;
    for (let c = 0; c < 3; c++) px[i + c] = Math.max(0, Math.min(px[i + 3], (g + (px[i + c] - g) * 1.6) * 1.15));
  }
  return px;
}

async function still(url, w, h, selected, pct) {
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
  finish(px, w, h, Math.round(h * 0.09), selected, pct);
  return selected ? vivid(px) : px;
}

module.exports = { still, finish, vivid };
