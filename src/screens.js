// Écrans plein format : animation de démarrage avec son, installation (première préparation) et mise à jour.
// Tout est dessiné en CSS (transform / opacity : fluide même sur une télé) ; le son est synthétisé (aucun fichier audio).

import { cnSprites } from './pumpkin.js';

// Logo : potimarron blanc minimaliste, bouton lecture en creux (SVG en ligne).
// Marque : potimarron à trois nervures (dégradé rouge, filet clair) avec bouton lecture. Chaque instance a ses propres
// identifiants de dégradé (un <svg> masqué par display:none casserait ceux d'un voisin).
let markId = 0;
// `sweep` (intro seulement) : ajoute un reflet de lumière qui balaie la marque.
export const logoMark = (sweep) => {
  const g = 'pm' + ++markId;
  return `<svg class="mark" viewBox="0 0 100 100" aria-hidden="true"><defs>
<linearGradient id="${g}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6a52"/><stop offset=".5" stop-color="#ee1c25"/><stop offset="1" stop-color="#9c0a12"/></linearGradient>
<linearGradient id="${g}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a6e"/><stop offset=".45" stop-color="#ff3b33"/><stop offset="1" stop-color="#b60e19"/></linearGradient></defs>
<g stroke="#fff" stroke-opacity=".42" stroke-width="1.3"><ellipse class="rib" cx="30" cy="63" rx="22" ry="25" fill="url(#${g}a)"/><ellipse class="rib" cx="70" cy="63" rx="22" ry="25" fill="url(#${g}a)"/><ellipse class="rib" cx="50" cy="62" rx="19" ry="29" fill="url(#${g}b)"/></g>
<ellipse class="gl" cx="41" cy="46" rx="4.2" ry="10" fill="#fff" opacity=".2" transform="rotate(16 41 46)"/>
<path class="stem" d="M47 34C45.5 25 49 18 57 14l3 4.6c-5.4 3-6.6 8-5.6 15.4z" fill="#fff"/>
<path class="play" d="M45.5 51.5v21l18-10.5z" fill="#fff" stroke="#fff" stroke-width="4.4" stroke-linejoin="round"/>${sweep ? `<defs><mask id="${g}m" maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120"><g fill="#fff"><ellipse cx="30" cy="63" rx="22" ry="25"/><ellipse cx="70" cy="63" rx="22" ry="25"/><ellipse cx="50" cy="62" rx="19" ry="29"/></g></mask><linearGradient id="${g}s" x1="0" y1="0" x2="1" y2="0" gradientTransform="rotate(16 .5 .5)"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><g mask="url(#${g}m)"><rect class="sweep" x="-60" y="0" width="60" height="100" fill="url(#${g}s)"/></g>` : ''}</svg>`;
};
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
export function tudum() {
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
      s.buffer = noise(0.08); fl.type = 'lowpass'; fl.frequency.value = f; g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.07);
      s.connect(fl); fl.connect(g); g.connect(master); s.start(at);
    };
    // Premier temps (rubans qui convergent), montée de souffle, second temps puissant (flash) et nappe brillante.
    thump(t + 0.5, 118, 52, 0.4, 0.75); hit(t + 0.5, 0.5, 600);
    const rs = ctx.createBufferSource(), rb = ctx.createBiquadFilter(), rg = ctx.createGain();
    rs.buffer = noise(0.7); rb.type = 'bandpass'; rb.Q.value = 1.2;
    rb.frequency.setValueAtTime(300, t + 0.55); rb.frequency.exponentialRampToValueAtTime(7000, t + 1.05);
    rg.gain.setValueAtTime(0.0001, t + 0.55); rg.gain.exponentialRampToValueAtTime(0.35, t + 1.02); rg.gain.linearRampToValueAtTime(0.0001, t + 1.08);
    rs.connect(rb); rb.connect(rg); rg.connect(master); rs.start(t + 0.55);
    thump(t + 1.05, 100, 32, 0.9, 1.0); hit(t + 1.05, 0.8, 900);
    const lp = ctx.createBiquadFilter(), pad = ctx.createGain();
    lp.type = 'lowpass'; lp.Q.value = 2;
    lp.frequency.setValueAtTime(220, t + 1.05); lp.frequency.exponentialRampToValueAtTime(3200, t + 2.2);
    pad.gain.setValueAtTime(0.0001, t + 1.05); pad.gain.linearRampToValueAtTime(0.17, t + 1.3); pad.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
    [110, 110.8, 165, 220.5].forEach((f) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(lp); o.start(t + 1.05); o.stop(t + 2.9); });
    lp.connect(pad); pad.connect(master);
    [1319, 1976, 2637].forEach((f, k) => {   // scintillement aigu sur le flash
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f; env(g, t + 1.12 + k * 0.07, 0.05, 0.01, 0.9);
      o.connect(g); g.connect(master); o.start(t + 1.12 + k * 0.07); o.stop(t + 2.3);
    });
  } catch { /* le son est un bonus : jamais bloquant */ }
}

const mount = (el) => { document.body.appendChild(el); return el; };
const node = (cls, html) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; return e; };
const WORD = 'POTIMARRON';

// ---------- décor commun : logo 3D sur un sol réfléchissant (animation de démarrage et écran de chargement) ----------
// Deux versions du potimarron, choisies à la construction de la scène (`cnSprites.ready`, voir pumpkin.js) :
// - en volume (par défaut) : un vrai rendu 3D calculé à l'avance (éclairage, nervures creusées, reflets, ombres). Le corps tourne vraiment : neuf vues
//   (de -12° à +12°) se fondent l'une dans l'autre au rythme de l'orbite ; la tige et le bouton lecture sont des calques à part, le bouton glisse avec la
//   rotation du corps ; le reflet sur le sol vient du même rendu. Peu de calques et seulement des opacités / translations : léger pour une télé.
// - dessiné (repli si les images manquent) : couches SVG à des profondeurs différentes (épaisseur, trois nervures, reflets, tige, bouton), la
//   « caméra » oscille (CSS 3D) et la parallaxe donne le volume ; le reflet est une copie inversée dont le flou et le fondu sont cuits dans le dessin.
// Tout se règle en `em` (voir `.cn-in`). Seuls transform et opacity bougent (le compositeur s'en charge sans solliciter le processeur).
// Fluidité : seuls transform et opacity bougent (le compositeur s'en charge sans solliciter le processeur), y compris l'éclat qui balaie le
// logo (un masque découpé à sa silhouette) : le chargement qui tourne en même temps ne ralentit pas l'animation, et inversement.
let cnId = 0;
const CN_RIBS = [[30, 63, 22, 25], [70, 63, 22, 25], [50, 62, 19, 29]]; // gauche, droite, centre (devant)
const CN_STEM = 'M47 34C45.5 25 49 18 57 14l3 4.6c-5.4 3-6.6 8-5.6 15.4z';
const CN_PLAY = 'M45.5 51.5v21l18-10.5z';
const ell = (r, extra) => `<ellipse cx="${r[0]}" cy="${r[1]}" rx="${r[2]}" ry="${r[3]}"${extra || ''}/>`;
const stop = (o, c, a) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`;
const blur = (id, d) => `<filter id="${id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${d}"/></filter>`;
// Masque « tout sauf les nervures de devant » : le liseré d'une nervure ne traverse jamais celles qui la cachent (sinon on dirait du verre).
const cnCut = (id, front) => `<mask id="${id}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120"><rect x="-10" y="-10" width="120" height="120" fill="#fff"/><g fill="#000">${front.map((r) => ell(r)).join('')}</g></mask>`;
// Éclairage par le haut gauche : [cx, cy, r, fx, fy, dégradé] pour la nervure gauche, la droite et la centrale.
const CN_TONE = [
  [.4, .3, .85, .33, .2, [[0, '#ffa088'], [.2, '#ff5645'], [.48, '#e6151f'], [.78, '#a30b14'], [1, '#5b0307']]],
  [.35, .28, .9, .28, .18, [[0, '#ff8a70'], [.22, '#f33b2e'], [.52, '#cb111b'], [.8, '#8c0910'], [1, '#4d0307']]],
  [.42, .28, .82, .36, .18, [[0, '#ffb79c'], [.16, '#ff6650'], [.42, '#ef1c25'], [.72, '#b30d17'], [1, '#650509']]],
];
// Une nervure (k : 0 gauche, 1 droite, 2 centre) : corps éclairé, ombres portées et plis sombres de celles de devant, lueur de rebond du sol,
// liseré de lumière masqué là où une autre nervure passe devant.
function cnRib(g, k) {
  const R = CN_RIBS[1], C = CN_RIBS[2], me = CN_RIBS[k], t = CN_TONE[k];
  const rim = ` fill="none" stroke="url(#${g}r)" stroke-width="1.5"`;
  const front = k === 0 ? [R, C] : k === 1 ? [C] : null;
  const cast = (k === 0 ? ell([R[0] - 1, R[1] + 1, R[2] + 1, R[3] + 1], ` fill="#2a0105" opacity=".55" filter="url(#${g}f2)"`) : '')
    + (k < 2 ? ell([C[0] + 1, C[1] + 1.5, C[2] + 1.5, C[3] + 1.5], ` fill="#240104" opacity=".65" filter="url(#${g}f2)"`) + ell(C, ` fill="none" stroke="#1a0003" stroke-width="2.6" opacity=".42" filter="url(#${g}f1)"`) : '')
  ;
  return `<defs><radialGradient id="${g}F" cx="${t[0]}" cy="${t[1]}" r="${t[2]}" fx="${t[3]}" fy="${t[4]}">${t[5].map((s) => stop(s[0], s[1])).join('')}</radialGradient>
<linearGradient id="${g}r" x1="0" y1="0" x2="1" y2="1">${stop(0, '#ffb08c', 0)}${stop(.5, '#ff9070', 0)}${stop(.82, '#ff8a64', .5)}${stop(1, '#ffc2a0', .85)}</linearGradient>
<radialGradient id="${g}b" cx=".5" cy=".5" r=".5">${stop(0, '#ff8a62', .65)}${stop(1, '#ff5a3c', 0)}</radialGradient>
${blur(g + 'f1', 1.1)}${blur(g + 'f2', 2.6)}<clipPath id="${g}c">${ell(me)}</clipPath>${front ? cnCut(g + 'm', front) : ''}</defs>
${ell(me, ` fill="url(#${g}F)"`)}<g clip-path="url(#${g}c)">${cast}<ellipse cx="50" cy="93" rx="38" ry="12" fill="url(#${g}b)"/></g>${front ? `<g mask="url(#${g}m)">${ell(me, rim)}</g>` : ell(me, rim)}`;
}
// Reflets (couche à part, un peu devant le corps) : ciel réfléchi sur le haut, croissants brillants, liseré de lumière sur les arêtes.
function cnSpec(g) {
  const R = CN_RIBS[1], C = CN_RIBS[2], rim = ` fill="none" stroke="url(#${g}e)" stroke-width=".8"`;
  return `<defs>
<linearGradient id="${g}s" x1="0" y1="0" x2="0" y2="1">${stop(0, '#fff', .3)}${stop(1, '#fff', 0)}</linearGradient>
<radialGradient id="${g}h" cx=".5" cy=".5" r=".5">${stop(0, '#fff', .9)}${stop(.55, '#fff', .28)}${stop(1, '#fff', 0)}</radialGradient>
<linearGradient id="${g}e" x1="0" y1="0" x2="1" y2="1">${stop(0, '#fff', .95)}${stop(.35, '#fff', .28)}${stop(.62, '#fff', 0)}</linearGradient>
${blur(g + 'f', .45)}${cnCut(g + 'n1', [R, C])}${cnCut(g + 'n2', [C])}
<clipPath id="${g}k">${CN_RIBS.map((r) => ell(r)).join('')}</clipPath>
</defs>
<path clip-path="url(#${g}k)" d="M0 0H100V44C74 36 40 40 0 56z" fill="url(#${g}s)"/>
<g mask="url(#${g}n1)">${ell(CN_RIBS[0], rim)}</g><g mask="url(#${g}n2)">${ell(R, rim)}</g>${ell(C, rim)}
<ellipse cx="19" cy="52" rx="4.2" ry="11" transform="rotate(24 19 52)" fill="url(#${g}h)" opacity=".8"/>
<ellipse cx="80.5" cy="53" rx="2.8" ry="8" transform="rotate(-22 80.5 53)" fill="url(#${g}h)" opacity=".5"/>
<ellipse cx="43" cy="46" rx="3.6" ry="13" transform="rotate(9 43 46)" fill="url(#${g}h)" opacity=".85"/>
<ellipse cx="41.8" cy="39.5" rx="1.5" ry="2.6" transform="rotate(9 41.8 39.5)" fill="#fff" opacity=".95" filter="url(#${g}f)"/>`;
}
// Ombres de la tige et du bouton lecture sur la nervure centrale (couche à part : elles apparaissent en même temps qu'eux).
const cnShadow = (g) => `<defs>${blur(g + 'f', 1.1)}<clipPath id="${g}c">${ell(CN_RIBS[2])}</clipPath></defs><g clip-path="url(#${g}c)"><path d="${CN_STEM}" transform="translate(1.7 2.6)" fill="#1c0003" opacity=".55" filter="url(#${g}f)"/><path d="${CN_PLAY}" transform="translate(2.2 3.2)" fill="#1c0003" stroke="#1c0003" stroke-width="4.4" stroke-linejoin="round" opacity=".6" filter="url(#${g}f)"/></g>`;
const cnStem = (g) => `<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1">${stop(0, '#fff')}${stop(.5, '#e5e8ef')}${stop(1, '#a3a9ba')}</linearGradient></defs><path d="${CN_STEM}" fill="url(#${g})"/><path d="M48 32.5C47 26 50.2 20.4 56 16.8" fill="none" stroke="#fff" stroke-width=".8" stroke-linecap="round"/>`;
const cnPlay = (g) => `<defs><linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="44" y1="48" x2="66" y2="76">${stop(0, '#fff')}${stop(.55, '#eef0f5')}${stop(1, '#bcc3d2')}</linearGradient></defs><path d="${CN_PLAY}" fill="url(#${g})" stroke="url(#${g})" stroke-width="4.4" stroke-linejoin="round"/><path d="M47.4 54.4L61.4 61.4" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round"/>`;
// Reflet sur le sol : tout le logo en un seul dessin, flou et fondu (plus net près du sol, effacé en haut) cuits dans le SVG.
function cnMirror(g) {
  return `<svg class="cn-a" viewBox="${CN_BOX.mir.join(' ')}" preserveAspectRatio="none" aria-hidden="true"><defs>${blur(g + 'm', .6)}<linearGradient id="${g}g" gradientUnits="userSpaceOnUse" x1="0" y1="100" x2="0" y2="38">${stop(0, '#fff', .95)}${stop(.42, '#fff', .4)}${stop(1, '#fff', 0)}</linearGradient><mask id="${g}k" maskUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="140"><rect x="-20" y="-20" width="140" height="140" fill="url(#${g}g)"/></mask></defs><g mask="url(#${g}k)" opacity=".62"><g filter="url(#${g}m)">${[0, 1, 2].map((k) => cnRib(g + 'r' + k, k)).join('')}${cnShadow(g + 'h')}${cnStem(g + 's')}${cnPlay(g + 'p')}${cnSpec(g + 'e')}</g></g></svg>`;
}
// Boîtes des calques en % de la scène : [x, y, largeur, hauteur]. Chaque calque ne couvre que son dessin : le compositeur mélange tous les pixels
// d'un calque à chaque image, un calque plein cadre à moitié vide coûterait deux fois trop (le coût de l'animation vient surtout de là).
const CN_BOX = {
  all: [6, 30, 88, 64], // les trois nervures et leur liseré
  dep: [7, 32, 86, 60], // silhouette
  rib: [[6, 31, 48, 62], [46, 31, 48, 62], [29, 31, 42, 62]], // gauche, droite, centre : même hauteur, donc même animation d'apparition
  stem: [43, 11, 20, 27],
  play: [41, 47, 27, 30],
  mir: [6, 36, 88, 58], // la partie visible du reflet (le fondu efface le reste)
};
const pc = (v) => (v * 100).toFixed(1) + '%';
const cnBox = (b) => `left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%`;
// Une couche du logo : un conteneur placé à sa profondeur (z, en em) qui porte un dessin SVG recadré sur sa boîte `b` ; les animations d'apparition
// visent le dessin (`o` : leur point d'ancrage, en % de la scène). Toujours un translateZ (même nul) : chaque couche est ainsi un vrai plan de la
// scène 3D, et ses animations restent à l'intérieur de ce plan.
const cnLayer = (cls, inner, z, b, o) => {
  const org = o ? ` style="-webkit-transform-origin:${pc((o[0] - b[0]) / b[2])} ${pc((o[1] - b[1]) / b[3])};transform-origin:${pc((o[0] - b[0]) / b[2])} ${pc((o[1] - b[1]) / b[3])}"` : '';
  return `<div class="cn-w ${cls}" style="${cnBox(b)};-webkit-transform:translateZ(${z || 0}em);transform:translateZ(${z || 0}em)"><svg class="cn-a" viewBox="${b.join(' ')}" preserveAspectRatio="none" aria-hidden="true"${org}>${inner}</svg></div>`;
};
// Épaisseur : quatre copies de la silhouette de plus en plus sombres, reculées par pas de 1,2 em (visibles sur les côtés quand le logo tourne ; à six
// copies l'œil ne voit pas de différence, mais chaque copie est un calque que le compositeur doit mélanger à chaque image).
const CN_DEPTH = ['#7e0812', '#5b050c', '#400308', '#290205'];
// Logo dessiné (repli) : épaisseur, nervures, reflets, tige, bouton, puis son reflet sur le sol.
function vectorLogo(g) {
  const B = CN_BOX;
  const dep = CN_DEPTH.map((f, i) => cnLayer('cn-dep', `<g fill="${f}">${CN_RIBS.map((r) => ell(r)).join('')}</g>`, -(i + 1) * 1.2, B.dep)).join('');
  const ribs = CN_RIBS.map((r, k) => cnLayer('cn-rib r' + k, cnRib(g + 'a' + k, k), 0, B.rib[k], [50, 90])).join('');
  const gl = `<div class="cn-w cn-gl" style="${cnBox(B.all)};-webkit-transform:translateZ(1.6em);transform:translateZ(1.6em)"><div class="cn-glint"><i></i></div></div>`;
  return `<div class="cn-logo"><div class="cn-obj">${dep}${ribs}${cnLayer('cn-sp', cnShadow(g + 'u') + cnSpec(g + 'b'), 1.5, B.all)}${gl}${cnLayer('cn-st', cnStem(g + 'c'), 5, B.stem)}${cnLayer('cn-pl', cnPlay(g + 'd'), 3.4, B.play, [54, 62])}</div>
<div class="cn-mir">${cnMirror(g + 'm')}</div></div>`;
}
// Logo en volume : corps (neuf vues superposées, `.cn-v0` à `.cn-v8`, dont les fondus sont réglés dans la feuille de style), éclat, tige, bouton lecture
// (`.cn-px` le fait glisser avec la rotation) et reflet. Chaque image porte `alt=""` : décor pur.
function spriteLogo() {
  const S = cnSprites, img = (u, c) => `<img${c ? ` class="${c}"` : ''} src="${u}" alt="" draggable="false">`;
  return `<div class="cn-logo"><div class="cn-obj"><div class="cn-bd">${S.views.map((u, i) => img(u, 'cn-v cn-v' + i)).join('')}</div>
<div class="cn-gl"><div class="cn-glint"><i></i></div></div>
<div class="cn-st2">${img(S.stem)}</div><div class="cn-pl2"><div class="cn-px">${img(S.play)}</div></div></div>
<div class="cn-mir">${img(S.mir)}</div></div>`;
}
// `extra` : décor à glisser derrière le logo (rayons de l'animation de démarrage).
function scene3d(extra) {
  const sp = cnSprites.ready;
  // Décor de lumière : sol, flaque, reflet horizontal (fixes) puis le halo qui pulse par-dessus : un seul calque bouge.
  return `<div class="cn-stage${sp ? ' sp' : ''}"><div class="cn-lit"><div class="cn-floor"></div><div class="cn-pool"></div><div class="cn-flare"></div><div class="cn-bloom"><i></i></div></div>${extra || ''}
<div class="cn-punch">${sp ? spriteLogo() : vectorLogo('cn' + ++cnId + '_')}</div></div>`;
}
// Faisceaux de lumière verticaux, doux (dégradé radial : ni bord ni extrémité nette) comme les rubans de l'intro Netflix, et poussière lumineuse :
// positions fixes, calculées (jamais de hasard), tailles en vmin. Les rayons ne bougent pas (ils sont peints une fois pour toutes dans le fond) ;
// seule la poussière monte, grain par grain.
const beams = (n) => Array.from({ length: n }, (_, i) => {
  const u = (i + .5) / n, edge = 1 - Math.abs(u - .5) * 1.3;
  const w = 7 + ((i * 37) % 5) * 3.4, a = (edge * (0.5 + ((i * 53) % 5) * 0.12)).toFixed(2);
  return `<i${i % 3 === 1 ? ' class="w"' : ''} style="left:${(u * 100).toFixed(1)}%;width:${w.toFixed(1)}vmin;margin-left:${(-w / 2).toFixed(2)}vmin;opacity:${a}"></i>`;
}).join('');
const dust = (n) => Array.from({ length: n }, (_, i) => {
  const x = (i * 61 + 17) % 100, sz = 0.28 + ((i * 13) % 6) * 0.13, d = 11 + ((i * 7) % 9) * 1.7, dl = -((i * 23) % 17);
  return `<i style="left:${x}%;width:${sz.toFixed(2)}vmin;height:${sz.toFixed(2)}vmin;-webkit-animation-duration:${d.toFixed(1)}s;animation-duration:${d.toFixed(1)}s;-webkit-animation-delay:${dl}s;animation-delay:${dl}s"></i>`;
}).join('');
// Le nom : chaque lettre se lève de derrière un cache (animation de `.cn-title .lt em`), de `from` s en `from + step` s par lettre.
const cnWord = (from, step) => [...WORD].map((c, i) => { const d = (from + i * step).toFixed(2); return `<span class="lt"><em style="-webkit-animation-delay:${d}s;animation-delay:${d}s">${c}</em></span>`; }).join('');

// ---------- animation de démarrage (≈ 4,4 s) ----------
// Façon Netflix, calée sur le son « tudum » : écran noir, le potimarron se lève dans l'ombre (premier temps, 0,5 s ; version dessinée : les trois
// nervures l'une après l'autre), puis au second temps (1,05 s) tout s'allume d'un coup : flash, rayons de lumière qui jaillissent, sol brillant et
// reflet, bouton lecture, tige, éclat qui balaie le logo ; le nom se lève lettre par lettre, « By Coco » apparaît très discrètement et la caméra
// « entre » dans la marque à la sortie. Le logo tourne doucement pendant tout ce temps (en volume : le corps tourne vraiment ; dessiné : la caméra orbite).
const INTRO_MS = 4400;
// Traînées de lumière verticales qui s'écartent du potimarron au second temps (comme les rubans de l'intro Netflix) : valeurs fixes, pas de hasard.
const strands = (n) => Array.from({ length: n }, (_, i) => {
  const u = ((i + 0.5) / n) * 2 - 1;
  const x = u * 57 + Math.sin(i * 12.9898) * 3.1;
  const w = 0.39 + ((i * 37) % 7) * 0.2;
  const h = 80 + ((i * 53) % 9) * 8;
  const d = 1.05 + Math.abs(u) * 0.4 + ((i * 29) % 5) * 0.02;
  return `<i class="s${1 + ((i * 7) % 4)}" style="left:${x.toFixed(2)}em;width:${w.toFixed(2)}em;height:${h}em;margin-top:${-h / 2}em;animation-delay:${d.toFixed(2)}s"></i>`;
}).join('');
export function startIntro({ sound, progress, free }) {
  // `progress` : l'ouverture sert aussi d'écran de chargement, dans la même scène (pas deux animations à la suite) : la barre et les étapes se glissent
  // sous le nom pendant que le catalogue arrive (première connexion, reconnexion) ou que les programmes et les miniatures se préchargent (lancement
  // habituel), puis « By Coco » signe quand tout est prêt. `free` : lancement avec cache, tout est déjà prêt, un toucher ou OK passe la scène à tout moment.
  const sig = Array.from('By Coco').map((c, i) => `<span style="animation-delay:${(progress ? 0.15 + i * 0.07 : 2.6 + i * 0.09).toFixed(2)}s">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  const el = mount(node('intro film cine cn-intro' + (progress ? ' prog' : ''), `<div class="cn-bg"><div class="cn-beams">${beams(7)}</div><div class="vig"></div><div class="cn-haze"></div></div>
    <div class="cn-in">${scene3d(`<div class="strands">${strands(22)}</div><div class="streak"></div>`)}
      <div class="cn-title"><b>${cnWord(1.55, 0.05)}</b><i>TV</i></div>${progress ? `<div class="cn-under">${progHTML()}</div>` : ''}<div class="rule"></div>
      <div class="by">${sig}</div></div>
    <div class="cn-dust">${dust(12)}</div><div class="wait"><i></i><i></i><i></i></div><div class="flash"></div>`));
  // La barre ne bouge qu'à partir de 2 s : elle apparaît à 2,3 s, on la voit partir de zéro au lieu de la découvrir à moitié pleine.
  const ui = progress ? progressUI(el, 2000) : null;
  const t0 = Date.now();
  const minMs = free ? 4200 : 4800, hold = free ? 1700 : 2600; // durée mini avant la signature ; temps où « By Coco » reste affiché
  // Les nervures sont posées à 1,5 s : on retire alors leurs animations (même rendu), le compositeur libère leurs calques.
  setTimeout(() => el.classList.add('settled'), 1700);
  let skip, signed = false; const skipped = new Promise((ok) => (skip = ok));
  // Tant que le catalogue n'est pas là (première connexion), un toucher n'écourte rien : seule la signature finale peut être passée.
  el.onclick = () => { if (!progress || free || signed) skip(); };
  // Le son part avec la première image affichée, pas à la création : pendant que l'accueil se construit, le fil principal peut rester occupé un
  // moment, et l'image arriverait en retard sur le son.
  if (sound) requestAnimationFrame(() => requestAnimationFrame(tudum));
  const leave = () => { el.classList.add('out'); setTimeout(() => el.remove(), 900); };
  return {
    el, skip,
    progress(frac) { if (ui) ui.progress(frac); },
    // Échec du chargement : l'écran se retire tout de suite (la page de connexion reparaît dessous).
    cancel() { if (ui) ui.stop(); leave(); },
    // `ready` : promesse du chargement en cours (catalogue, images). Animation simple : elle joue au moins 3,8 s et au plus 6 s. Mode chargement : elle
    // attend la fin du chargement, sans limite de durée (la barre dit où on en est), puis au moins `minMs` depuis le début.
    async finish(ready) {
      const used = Date.now() - t0;
      if (ui) {
        let go = true; skipped.then(() => { go = false; });
        await Promise.race([Promise.resolve(ready).catch(() => {}), skipped]);
        if (go) { ui.progress(1); await Promise.race([wait(Math.max(free ? 700 : 900, minMs - (Date.now() - t0))), skipped]); } // « Bonne dégustation ! » : la barre rattrape jusqu'à 100 %
        ui.stop();
        if (go) {
          signed = true;
          el.classList.add('sign'); // la barre s'efface, « By Coco » signe
          await Promise.race([wait(hold), skipped]);
        }
        return leave();
      }
      // Si le chargement dure plus que l'animation, trois points pulsent sous le nom au lieu d'un écran figé.
      let done = false;
      Promise.resolve(ready).then(() => { done = true; }, () => { done = true; });
      setTimeout(() => { if (!done && el.isConnected) el.classList.add('waiting'); }, Math.max(0, INTRO_MS - used) + 200);
      await Promise.race([Promise.all([wait(Math.max(0, INTRO_MS - used)), ready]), wait(Math.max(0, 6000 - used)), skipped]);
      leave();
    },
  };
}

// ---------- installation : première préparation, avec progression ----------
// Écran plein format façon Netflix : logo 3D sur un sol réfléchissant, faisceaux de lumière, nom en capitales, barre lumineuse dont la tête
// reste collée au bout de la barre, et les quatre étapes. Tout se règle sur la plus petite dimension de l'écran (télé, ordinateur, téléphone).
export function startInstall() {
  const el = mount(node('intro inst film cine', `<div class="cn-bg"><div class="cn-beams">${beams(9)}</div><div class="vig"></div><div class="cn-haze"></div></div>
    <div class="cn-in">${scene3d()}
      <h1 class="cn-title"><b>${cnWord(0.95, 0.06)}</b><i>TV</i></h1>
      ${progHTML()}
      </div>
    <div class="cn-dust">${dust(18)}</div><div class="cn-flash"></div>`));
  const ui = progressUI(el);
  // Fermée une fois tout chargé, la barre finit à 100 % pendant le fondu.
  const close = () => { ui.stop(); el.classList.add('out'); setTimeout(() => el.remove(), 800); };
  return {
    el, close, cancel: close, progress: ui.progress,
    async finish(ready) { await ready; ui.progress(1); await wait(450); close(); },
  };
}

// Barre de progression commune à l'écran d'installation (animation désactivée) et à l'ouverture en mode chargement : logique de la barre, du
// pourcentage, de la phrase et des quatre étapes. Le chargement raconté comme une recette de potimarron : découpage (connexion, catégories),
// cuisson (les grosses listes : le plus long), épices (l'accueil se prépare, programmes et miniatures se préchargent), dégustation (tout est prêt).
// L'étape affichée suit la position de la barre (jamais en avance sur elle) : 0-8 % découpage, 8-55 % cuisson, 55 % et plus épices, dégustation
// quand tout est chargé et que la barre a rattrapé.
const PROG_STEPS = ['Découpage', 'Cuisson', 'Épices', 'Dégustation'];
const PROG_PHASES = ['Découpage du potimarron…', 'Cuisson à feu doux…', 'Ajout de petites épices…', 'Bonne dégustation !'];
const progHTML = () => `<div class="cn-prog" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <div class="cn-bar"><div class="cn-fill"><i class="cn-shim"></i><b class="cn-dot"></b></div></div>
        <div class="cn-info"><span class="cn-phase">${PROG_PHASES[0]}</span><span class="cn-pct">0<small>%</small></span></div>
        <ol class="cn-steps">${PROG_STEPS.map((t) => `<li><span class="dot"></span>${t}</li>`).join('')}</ol>
      </div>`;
// `delay` : la barre ne se met en mouvement qu'au bout de ce délai (ms) ; les valeurs annoncées avant sont gardées.
function progressUI(el, delay) {
  const fill = el.querySelector('.cn-fill'), pct = el.querySelector('.cn-pct'), phase = el.querySelector('.cn-phase'),
    prog = el.querySelector('.cn-prog'), bloom = el.querySelector('.cn-bloom'), li = el.querySelectorAll('.cn-steps li');
  // La barre rejoint doucement la valeur annoncée, puis continue d'avancer très lentement tant que le serveur travaille (jamais au-delà de
  // 12 points de la prochaine étape, ni de 97 %) : elle ne reste jamais figée. Elle ne recule jamais : une barre qui recule inquiète.
  let target = 0, shown = 0, lastStage = -1, lastPct = -1;
  const born = Date.now();
  const stage = () => (shown >= 0.999 ? 4 : target >= 1 && shown >= 0.9 ? 3 : shown >= 0.55 ? 2 : shown >= 0.08 ? 1 : 0);
  const paint = () => {
    fill.style.width = (shown * 100).toFixed(2) + '%';
    const v = Math.min(100, Math.floor(shown * 100 + 0.0001));
    if (v !== lastPct) { lastPct = v; pct.innerHTML = v + '<small>%</small>'; prog.setAttribute('aria-valuenow', v); }
    bloom.style.opacity = (0.5 + shown * 0.5).toFixed(2);
    const g = stage();
    if (g !== lastStage) { lastStage = g; phase.textContent = PROG_PHASES[Math.min(g, 3)]; li.forEach((x, i) => { x.className = i < g ? 'done' : i === g ? 'now' : ''; }); }
  };
  const tick = setInterval(() => {
    if (!el.isConnected) return clearInterval(tick);
    if (Date.now() - born < (delay || 0)) return;
    // Une fois tout chargé, la barre rattrape vite : « Bonne dégustation ! » ne doit pas s'afficher à 60 %.
    if (shown < target) shown = Math.min(target, shown + (target >= 1 ? Math.max(0.012, (target - shown) * 0.3) : Math.max(0.003, (target - shown) * 0.1)));
    else if (target < 1) shown = Math.min(Math.min(0.97, target + 0.12), shown + 0.0015);
    paint();
  }, 120);
  return {
    progress(frac) {
      target = Math.max(target, Math.min(1, frac || 0));
      if (target >= 1) el.classList.add('full');
    },
    // Arrêt de la minuterie ; tout chargé, la barre finit à 100 % (la minuterie ne l'aurait pas atteint).
    stop() { clearInterval(tick); if (target >= 1) { shown = 1; paint(); } },
  };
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
      h.textContent = 'Version 1.0.' + r.n + (d ? '  ·  ' + d : '');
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
