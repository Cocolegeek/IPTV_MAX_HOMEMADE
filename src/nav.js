// Navigation spatiale à la télécommande : flèches + OK + Retour.
// Choisit l'élément focusable le plus proche dans la direction demandée.
const sel = '[data-f]';
let cur = null;
const handlers = { back: null, menu: null, key: null };
export const onBack = (f) => (handlers.back = f);
export const onMenu = (f) => (handlers.menu = f);
export const onKey = (f) => (handlers.key = f);

export function focus(el, smooth = true) {
  if (!el) return;
  if (cur) cur.classList.remove('focus');
  cur = el; el.classList.add('focus');
  el.focus({ preventScroll: true });
  const row = el.closest('.row-scroll');
  if (row) { const x = el.offsetLeft - Math.max(16, innerWidth * 0.04); row.scrollTo ? row.scrollTo({ left: x, behavior: smooth ? 'smooth' : 'auto' }) : (row.scrollLeft = x); }
  const box = el.closest('.scroll-y');
  if (box) {
    const r = el.getBoundingClientRect(), H = innerHeight;
    if (r.top < 130 || r.bottom > H - 50) box.scrollTop += r.top - H * 0.5;
  }
  el.dispatchEvent(new CustomEvent('focusitem', { bubbles: true }));
}
export const current = () => cur;

function move(dir) {
  const scope = document.querySelector('.modal:not(.hidden)') || document;
  const list = [...scope.querySelectorAll(sel)].filter((e) => e.offsetParent !== null);
  if (!list.length) return;
  if (!cur || !list.includes(cur)) return focus(list[0]);
  const a = cur.getBoundingClientRect();
  const ac = { x: a.left + a.width / 2, y: a.top + a.height / 2 };
  let best = null, bs = Infinity;
  for (const e of list) {
    if (e === cur) continue;
    const b = e.getBoundingClientRect();
    const c = { x: b.left + b.width / 2, y: b.top + b.height / 2 };
    const dx = c.x - ac.x, dy = c.y - ac.y;
    const ok = dir === 'left' ? dx < -4 : dir === 'right' ? dx > 4 : dir === 'up' ? dy < -4 : dy > 4;
    if (!ok) continue;
    const primary = dir === 'left' || dir === 'right' ? Math.abs(dx) : Math.abs(dy);
    const side = dir === 'left' || dir === 'right' ? Math.abs(dy) : Math.abs(dx);
    const s = primary + side * 3;
    if (s < bs) { bs = s; best = e; }
  }
  if (best) focus(best);
}

const map = { 37: 'left', 39: 'right', 38: 'up', 40: 'down', 13: 'ok', 8: 'back', 27: 'back', 10009: 'back', 461: 'back', 415: 'play', 19: 'pause', 413: 'stop', 417: 'ff', 412: 'rw', 77: 'menu', 457: 'menu', 10: 'ok' };
addEventListener('keydown', (e) => {
  // Dans un champ, un caractère imprimable (dont « m ») reste de la saisie.
  if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName) && e.key && e.key.length === 1) return;
  const k = map[e.keyCode];
  if (!k) return;
  if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName) && (k === 'left' || k === 'right' || k === 'back' || k === 'ok')) {
    if (k === 'back' && e.keyCode !== 8) { /* échap sort du champ */ } else if (k !== 'down' && k !== 'up') return;
  }
  if (handlers.key && handlers.key(k, e) === true) { e.preventDefault(); return; }
  e.preventDefault();
  if (k === 'back') handlers.back && handlers.back();
  else if (k === 'menu') handlers.menu && handlers.menu();
  else if (k === 'ok') cur && cur.click();
  else if (['left', 'right', 'up', 'down'].includes(k)) move(k);
});
// Samsung/LG : enregistrer les touches multimédia
try { window.tizen && tizen.tvinputdevice.registerKeyBatch(['MediaPlay', 'MediaPause', 'MediaStop', 'MediaFastForward', 'MediaRewind']); } catch {}
