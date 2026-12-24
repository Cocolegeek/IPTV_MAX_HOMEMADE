// Écrans plein format : animation de démarrage avec son, installation (première préparation) et mise à jour.
// Tout est dessiné en CSS (transform / opacity : fluide même sur une télé) ; le son est synthétisé (aucun fichier audio).

import { cnSprites, markUrl } from './pumpkin.js';

// Marque : le potimarron brillant de l'animation de démarrage, en image carrée calculée à l'avance (voir tools/pumpkin).
// Même image partout (barres, connexion, mise à jour) : elle n'est téléchargée qu'une fois.
export const logoMark = () => `<img class="mark" src="${markUrl}" alt="" aria-hidden="true" width="192" height="192" draggable="false">`;
// Mot-symbole : POTIMARRON en capitales larges, TV dans une pastille rouge.
export const wordmark = () => '<b>POTIMARRON</b><i>TV</i>';

const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

// ---------- son « tudum » : deux coups graves puis une nappe qui s'ouvre ----------
let actx = null;
export function prepareAudio() {
  try {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    if (!actx) actx = new C();
    if (actx.state === 'suspended' && actx.resume) actx.resume();
    return actx;
  } catch { return null; }
}
export function tudum(K = 0.62) { // K : échelle de temps (0,62 = ouverture accélérée)
  const ctx = prepareAudio();
  if (!ctx) return;
  try {
    const t = ctx.currentTime + 0.05;
    const master = ctx.createGain(); master.gain.value = 0.85;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp); comp.connect(ctx.destination);
    const env = (g, at, peak, rise, fall) => {
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(peak, at + rise);
      g.gain.exponentialRampToValueAtTime(0.0001, at + rise + fall);
    };
    const noise = (len) => { const n = Math.floor(ctx.sampleRate * len), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; };
    const thump = (at, f0, f1, len, vol) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + len);
      env(g, at, vol, 0.012, len + 0.3);
      o.connect(g); g.connect(master); o.start(at); o.stop(at + len + 0.7);
      const h = ctx.createOscillator(), hg = ctx.createGain();   // harmonique : le coup « sonne » aussi sur de petits haut-parleurs
      h.type = 'triangle'; h.frequency.setValueAtTime(f0 * 2, at); h.frequency.exponentialRampToValueAtTime(f1 * 2, at + len);
      env(hg, at, vol * 0.35, 0.01, len * 0.7);
      h.connect(hg); hg.connect(master); h.start(at); h.stop(at + len + 0.4);
    };
    const hit = (at, vol, f) => {
      const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noise(0.08); fl.type = 'lowpass'; fl.frequency.value = f; g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.07 * K);
      s.connect(fl); fl.connect(g); g.connect(master); s.start(at);
    };
    // Premier temps (rubans qui convergent), montée de souffle, second temps puissant (flash) et nappe brillante.
    thump(t + 0.5 * K, 118, 52, 0.4, 0.75); hit(t + 0.5 * K, 0.5, 600);
    const rs = ctx.createBufferSource(), rb = ctx.createBiquadFilter(), rg = ctx.createGain();
    rs.buffer = noise(0.7); rb.type = 'bandpass'; rb.Q.value = 1.2;
    rb.frequency.setValueAtTime(300, t + 0.55 * K); rb.frequency.exponentialRampToValueAtTime(7000, t + 1.05 * K);
    rg.gain.setValueAtTime(0.0001, t + 0.55 * K); rg.gain.exponentialRampToValueAtTime(0.35, t + 1.02 * K); rg.gain.linearRampToValueAtTime(0.0001, t + 1.08 * K);
    rs.connect(rb); rb.connect(rg); rg.connect(master); rs.start(t + 0.55 * K);
    thump(t + 1.05 * K, 100, 32, 0.9, 1.0); hit(t + 1.05 * K, 0.8, 900);
    const lp = ctx.createBiquadFilter(), pad = ctx.createGain();
    lp.type = 'lowpass'; lp.Q.value = 2;
    lp.frequency.setValueAtTime(220, t + 1.05 * K); lp.frequency.exponentialRampToValueAtTime(3200, t + 2.2 * K);
    pad.gain.setValueAtTime(0.0001, t + 1.05 * K); pad.gain.linearRampToValueAtTime(0.17, t + 1.3 * K); pad.gain.exponentialRampToValueAtTime(0.0001, t + 2.8 * K);
    [110, 110.8, 165, 220.5].forEach((f) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(lp); o.start(t + 1.05 * K); o.stop(t + 2.9 * K); });
    lp.connect(pad); pad.connect(master);
    [1319, 1976, 2637].forEach((f, k) => {   // scintillement aigu sur le flash
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f; env(g, t + 1.12 * K + k * 0.07, 0.05, 0.01, 0.9);
      o.connect(g); g.connect(master); o.start(t + 1.12 * K + k * 0.07); o.stop(t + 2.3 * K);
    });
  } catch { /* le son est un bonus : jamais bloquant */ }
}

const mount = (el) => {
  document.body.appendChild(el);
  // Vidéo du potimarron : muette (attribut ignoré quand elle est écrite dans le HTML par endroits) et lancée sans attendre ; refusée = reste sur sa première image.
  const still = calm();
  el.querySelectorAll('video').forEach((v) => { v.muted = true; v.defaultMuted = true; if (still) { v.removeAttribute('autoplay'); v.loop = false; return; } const r = v.play && v.play(); if (r && r.catch) r.catch(() => {}); });
  return el;
};
// Tant qu'une scène plein écran joue, l'accueil construit derrière n'est pas dessiné (`.cn-hold`) : le compositeur n'a que la scène à recomposer à chaque image.
const holdHome = (on) => document.documentElement.classList.toggle('cn-hold', on);
const node = (cls, html) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; return e; };

// ---------- ouverture : courte et épurée (≈ 1,5 s) ----------
// Façon Netflix, calée sur le son « tudum » (deux temps à 0,3 et 0,65 s) : écran noir, le potimarron arrive au premier temps, le nom au second avec une
// lueur, puis la caméra « entre » dans la marque à la sortie. Rien d'autre à l'écran ; quand le chargement dure, une fine barre sans texte.
// Seuls transform et opacity bougent : le compositeur joue la scène sans le fil principal, qui construit l'accueil derrière.
// Mouvement réduit (réglage du système) : marque et nom apparaissent sans mouvement, la vidéo reste sur sa première image, la scène dure moins longtemps.
const calm = () => { try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } };
const INTRO_MS = calm() ? 700 : 1500;
const scene = (cls) => mount(node('intro nx' + cls, `<div class="nx-glow"></div>
  <div class="nx-mark"><i class="nx-ring"></i>${cnSprites.video ? `<video src="${cnSprites.spin}" muted loop autoplay playsinline preload="auto" disablepictureinpicture tabindex="-1"></video>` : logoMark()}</div>
  <div class="nx-word wm">${wordmark()}<u class="nx-sweep"></u></div>
  <div class="nx-bar" role="progressbar" aria-label="Chargement" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>`));
// La barre rejoint la valeur annoncée puis avance très lentement tant que le serveur travaille (jamais au-delà de 97 %) ; elle ne recule jamais.
function progressUI(el) {
  const bar = el.querySelector('.nx-bar'), fill = bar.firstElementChild;
  let target = 0, shown = 0;
  const tick = setInterval(() => {
    if (!el.isConnected) return clearInterval(tick);
    if (shown < target) shown = Math.min(target, shown + Math.max(0.01, (target - shown) * 0.25));
    else if (target < 1) shown = Math.min(0.97, target + 0.12, shown + 0.0015);
    fill.style.webkitTransform = fill.style.transform = `scaleX(${shown.toFixed(3)})`;
    bar.setAttribute('aria-valuenow', Math.floor(shown * 100));
  }, 120);
  return { progress(frac) { target = Math.max(target, Math.min(1, frac || 0)); }, stop() { clearInterval(tick); } };
}
// Relais vers l'accueil : la caméra « entre » dans la marque (scène agrandie qui s'efface) pendant que l'accueil, révélé, se pose depuis un léger zoom.
const leaver = (el) => () => {
  holdHome(false); el.classList.add('out');
  const app = document.getElementById('app');
  if (app && !calm()) { app.classList.add('land'); setTimeout(() => app.classList.remove('land'), 700); }
  setTimeout(() => el.remove(), 450);
};
export function startIntro({ sound, progress, free }) {
  // `progress` : l'ouverture sert aussi d'écran de chargement. `free` : le catalogue est déjà là, un toucher ou OK passe la scène à tout moment.
  const el = scene('');
  // L'accueil se construit derrière : on ne le dessine pas tant que la scène joue (voir `.cn-hold` dans la feuille de style).
  holdHome(true);
  const ui = progressUI(el);
  const t0 = Date.now();
  let skip, ready = false; const skipped = new Promise((ok) => (skip = ok));
  // Première connexion : un toucher n'écourte rien tant que le catalogue n'est pas là.
  el.onclick = () => { if (!progress || free || ready) skip(); };
  // La barre n'apparaît que si le chargement dépasse la scène : un lancement normal ne montre que la marque.
  const slow = setTimeout(() => el.classList.add('waiting'), INTRO_MS - 200);
  // Le son part avec la première image affichée, pas à la création.
  if (sound) requestAnimationFrame(() => requestAnimationFrame(tudum));
  const leave = leaver(el);
  const done = () => { clearTimeout(slow); ui.stop(); leave(); };
  return {
    el, skip, progress: ui.progress, cancel: done,
    // `loading` : chargement en cours (catalogue, images). La scène joue au moins INTRO_MS ; avec le catalogue déjà là, elle n'attend pas plus de 2,5 s.
    async finish(loading) {
      const all = Promise.all([wait(INTRO_MS - (Date.now() - t0)), Promise.resolve(loading).catch(() => {})]);
      await Promise.race(free || !progress ? [all, skipped, wait(2500 - (Date.now() - t0))] : [all, skipped]);
      ready = true;
      done();
    },
  };
}

// ---------- installation : première préparation quand l'animation est désactivée ----------
export function startInstall() {
  const el = scene(' inst waiting');
  holdHome(true);
  const ui = progressUI(el);
  const leave = leaver(el);
  const close = () => { ui.stop(); leave(); };
  return { el, close, cancel: close, progress: ui.progress, async finish(loading) { await loading; close(); } };
}

// ---------- mise à jour ----------
// Liste visuelle des nouveautés (écran de mise à jour, fenêtre « Nouveautés » des Réglages).
export function fillNotes(box, list) {
  box.innerHTML = '';
  box.classList.toggle('hidden', !(list && list.length));
  (list || []).forEach((r) => {
    if (list.length > 1) {
      const h = document.createElement('h3');
      const d = r.date ? new Date(r.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) : '';
      h.textContent = 'Version ' + r.version + (d ? '  ·  ' + d : '');
      box.appendChild(h);
    }
    const ul = document.createElement('ul');
    r.items.forEach((t) => { const li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    box.appendChild(ul);
  });
}
// Bandeau de mise à jour, utilisable pendant que l'application tourne : texte, progression facultative, boutons, croix pour masquer.
let ubar = null;
export function updateBanner({ text, percent, actions, onHide }) {
  if (!ubar) {
    ubar = document.createElement('div');
    ubar.className = 'ubar';
    ubar.innerHTML = '<div class="ubar-ico"></div><div class="ubar-txt"><b></b><span></span><i class="ubar-bar"><u></u></i></div><div class="ubar-act"></div>';
    ubar.querySelector('.ubar-ico').innerHTML = logoMark();
    document.body.appendChild(ubar);
    // Apparition au prochain affichage (transition CSS).
    setTimeout(() => ubar && ubar.classList.add('on'), 30);
  }
  const [title, sub] = Array.isArray(text) ? text : [text, ''];
  ubar.querySelector('b').textContent = title;
  ubar.querySelector('span').textContent = sub || '';
  const bar = ubar.querySelector('.ubar-bar');
  bar.style.display = percent == null ? 'none' : 'block';
  if (percent != null) bar.firstChild.style.width = Math.max(2, Math.min(100, percent)) + '%';
  const act = ubar.querySelector('.ubar-act');
  const mark = (actions || []).map((a) => a.label).join('|') + '|' + (onHide ? 1 : 0);
  if (act._mark !== mark) {
    act._mark = mark;
    act.innerHTML = '';
    (actions || []).forEach((a) => {
      const b = document.createElement('button');
      b.setAttribute('data-f', ''); b.className = 'btn primary'; b.textContent = a.label; b.onclick = a.onClick; act.appendChild(b);
    });
    if (onHide) {
      const x = document.createElement('button');
      x.setAttribute('data-f', ''); x.className = 'btn ubar-x'; x.setAttribute('aria-label', 'Masquer'); x.textContent = '✕'; x.onclick = onHide; act.appendChild(x);
    }
  } else (actions || []).forEach((a, i) => { act.children[i].onclick = a.onClick; });
  if (onHide) act.lastChild.onclick = onHide;
}
export function hideUpdateBanner() {
  if (!ubar) return;
  const el = ubar;
  ubar = null;
  el.classList.remove('on');
  setTimeout(() => el.remove(), 400);
}
