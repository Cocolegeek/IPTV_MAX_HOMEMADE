// Encre sombre d'un logo éclaircie (sans dépendance, voir logoink.js).
/** Éclaircit l'encre sombre de `d` (RVBA, `w` x `h`), sur place. Vrai si quelque chose a changé. */
export function liftInk(d, w, h) {
  const n = w * h, kind = new Uint8Array(n); // 0 : transparent, 1 : encre sombre, 2 : le reste
  let clear = 0;
  for (let i = 0; i < n; i++) {
    const r = d[4 * i], g = d[4 * i + 1], b = d[4 * i + 2];
    if (d[4 * i + 3] <= 40) { clear++; continue; }
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    // Noir et gris foncé, ou bleu nuit.
    kind[i] = (lum < 80 && Math.max(r, g, b) - Math.min(r, g, b) < 55) || (lum < 55 && b >= r && b >= g) ? 1 : 2;
  }
  if (clear < n * 0.05) return false; // image pleine (fond compris) : rien à faire
  const seen = new Uint8Array(n), stack = [];
  let changed = false;
  for (let s = 0; s < n; s++) {
    if (kind[s] !== 1 || seen[s]) continue;
    const part = [];
    let air = 0, other = 0;
    seen[s] = 1; stack.push(s);
    while (stack.length) {
      const i = stack.pop(), x = i % w;
      part.push(i);
      for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
        if (j < 0 || j >= n || !kind[j]) air++;
        else if (kind[j] === 2) other++;
        else if (!seen[j]) { seen[j] = 1; stack.push(j); }
      }
    }
    if (air < (air + other) * 0.72) continue; // cartouche qui porte un dessin clair ou coloré, ou contour : on n'y touche pas
    for (const i of part) {
      const p = 4 * i, blue = d[p + 2] - Math.max(d[p], d[p + 1]) > 25;
      if (blue) for (let k = 0; k < 3; k++) d[p + k] = Math.round(d[p + k] * 0.3 + 255 * 0.7);
      else { d[p] = 244; d[p + 1] = 245; d[p + 2] = 248; }
    }
    changed = true;
  }
  return changed;
}
