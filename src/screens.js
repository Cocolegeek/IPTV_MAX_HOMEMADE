// Écrans plein format : animation de démarrage avec son, installation (première préparation) et mise à jour.
// Tout est dessiné en CSS (transform / opacity : fluide même sur une télé) ; le son est synthétisé (aucun fichier audio).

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
const letters = (from, step) => [...WORD].map((c, i) => `<span class="lt"><em style="animation-delay:${(from + i * step).toFixed(2)}s">${c}</em></span>`).join('') + '<span class="tv">TV</span>';

// ---------- animation de démarrage (≈ 3,8 s, vectoriel : net en 4K) ----------
// Façon Netflix : écran noir, les trois nervures du potimarron se lèvent l'une après l'autre (premier temps du son, 0,5 s),
// puis flash, reflet de lumière et bouton lecture au second temps (1,05 s) ; le nom se lève lettre par lettre,
// « By Coco » apparaît très discrètement, et la caméra « entre » dans la marque à la sortie.
const INTRO_MS = 4400;
// Traînées de lumière verticales qui s'écartent du potimarron au second temps (comme les rubans de l'intro Netflix) : valeurs fixes, pas de hasard.
// Toutes les tailles de l'intro sont en `em` : l'échelle (1,1 % de la plus petite dimension de l'écran, 1,2 % en portrait) se règle dans `.intro-in`.
const strands = (n) => Array.from({ length: n }, (_, i) => {
  const u = ((i + 0.5) / n) * 2 - 1;
  const x = u * 57 + Math.sin(i * 12.9898) * 3.1;
  const w = 0.39 + ((i * 37) % 7) * 0.2;
  const h = 80 + ((i * 53) % 9) * 8;
  const d = 1.05 + Math.abs(u) * 0.4 + ((i * 29) % 5) * 0.02;
  return `<i class="s${1 + ((i * 7) % 4)}" style="left:${x.toFixed(2)}em;width:${w.toFixed(2)}em;height:${h}em;margin-top:${-h / 2}em;animation-delay:${d.toFixed(2)}s"></i>`;
}).join('');
export function startIntro({ sound }) {
  const el = mount(node('intro film', `<div class="vig"></div><div class="flash"></div>
    <div class="intro-in"><div class="glow"></div><div class="strands">${strands(34)}</div><div class="streak"></div>${logoMark(true)}<div class="word">${letters(1.55, 0.05)}</div><div class="rule"></div><div class="by">${Array.from('By Coco').map((c, i) => `<span style="animation-delay:${(2.55 + i * 0.1).toFixed(2)}s">${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</div><div class="wait"><i></i><i></i><i></i></div></div>`));
  const t0 = Date.now();
  let skip; const skipped = new Promise((ok) => (skip = ok));
  el.onclick = () => skip();
  if (sound) tudum();
  return {
    el, skip,
    // `ready` : promesse du chargement en cours (catalogue, images). L'animation joue au moins 3,8 s et au plus 6 s.
    async finish(ready) {
      const used = Date.now() - t0;
      // Si le chargement dure plus que l'animation, trois points pulsent sous le nom au lieu d'un écran figé.
      let done = false;
      Promise.resolve(ready).then(() => { done = true; }, () => { done = true; });
      setTimeout(() => { if (!done && el.isConnected) el.classList.add('waiting'); }, Math.max(0, INTRO_MS - used) + 200);
      await Promise.race([Promise.all([wait(Math.max(0, INTRO_MS - used)), ready]), wait(Math.max(0, 6000 - used)), skipped]);
      el.classList.add('out');
      setTimeout(() => el.remove(), 900);
    },
  };
}

// ---------- logo 3D de l'écran de chargement ----------
// Le potimarron est dessiné en couches SVG (épaisseur, corps éclairé, reflets, tige, bouton lecture) placées à des profondeurs différentes :
// la « caméra » oscille doucement (CSS 3D) et la parallaxe donne le volume. Une copie inversée, floutée et dégradée sert de reflet sur le sol.
// Tout est vectoriel (net en 4K) et se règle en `em` : l'échelle suit la plus petite dimension de l'écran (voir `.cn-in`).
let cnId = 0;
const CN_RIBS = [[30, 63, 22, 25], [70, 63, 22, 25], [50, 62, 19, 29]];
const CN_STEM = 'M47 34C45.5 25 49 18 57 14l3 4.6c-5.4 3-6.6 8-5.6 15.4z';
const CN_PLAY = 'M45.5 51.5v21l18-10.5z';
const ell = (r, extra) => `<ellipse cx="${r[0]}" cy="${r[1]}" rx="${r[2]}" ry="${r[3]}"${extra || ''}/>`;
const stop = (o, c, a) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`;
const blur = (g, n, d) => `<filter id="${g}${n}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${d}"/></filter>`;
// Masque « tout sauf les nervures de devant » : le liseré d'une nervure ne traverse jamais celles qui la cachent (sinon on dirait du verre).
const cnCut = (id, front) => `<mask id="${id}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120"><rect x="-10" y="-10" width="120" height="120" fill="#fff"/><g fill="#000">${front.map((r) => ell(r)).join('')}</g></mask>`;
// Corps : trois nervures éclairées par le haut gauche, ombres portées et plis sombres entre elles, lueur de rebond du sol, ombres de la tige et du bouton.
function cnBody(g) {
  const [L, R, C] = CN_RIBS;
  const rim = ` fill="none" stroke="url(#${g}r)" stroke-width="1.5"`;
  return `<defs>
<radialGradient id="${g}L" cx=".4" cy=".3" r=".85" fx=".33" fy=".2">${stop(0, '#ffa088')}${stop(.2, '#ff5645')}${stop(.48, '#e6151f')}${stop(.78, '#a30b14')}${stop(1, '#5b0307')}</radialGradient>
<radialGradient id="${g}R" cx=".35" cy=".28" r=".9" fx=".28" fy=".18">${stop(0, '#ff8a70')}${stop(.22, '#f33b2e')}${stop(.52, '#cb111b')}${stop(.8, '#8c0910')}${stop(1, '#4d0307')}</radialGradient>
<radialGradient id="${g}C" cx=".42" cy=".28" r=".82" fx=".36" fy=".18">${stop(0, '#ffb79c')}${stop(.16, '#ff6650')}${stop(.42, '#ef1c25')}${stop(.72, '#b30d17')}${stop(1, '#650509')}</radialGradient>
<linearGradient id="${g}r" x1="0" y1="0" x2="1" y2="1">${stop(0, '#ffb08c', 0)}${stop(.5, '#ff9070', 0)}${stop(.82, '#ff8a64', .5)}${stop(1, '#ffc2a0', .85)}</linearGradient>
<radialGradient id="${g}b" cx=".5" cy=".5" r=".5">${stop(0, '#ff8a62', .65)}${stop(1, '#ff5a3c', 0)}</radialGradient>
${blur(g, 'f1', 1.1)}${blur(g, 'f2', 2.6)}${cnCut(g + 'm1', [R, C])}${cnCut(g + 'm2', [C])}
<clipPath id="${g}s">${CN_RIBS.map((r) => ell(r)).join('')}</clipPath><clipPath id="${g}l">${ell(L)}</clipPath><clipPath id="${g}v">${ell(L)}${ell(R)}</clipPath><clipPath id="${g}c">${ell(C)}</clipPath>
</defs>
${ell(L, ` fill="url(#${g}L)"`)}
<g clip-path="url(#${g}l)">${ell([R[0] - 1, R[1] + 1, R[2] + 1, R[3] + 1], ` fill="#2a0105" opacity=".55" filter="url(#${g}f2)"`)}</g>
${ell(R, ` fill="url(#${g}R)"`)}
<g clip-path="url(#${g}v)">${ell([C[0] + 1, C[1] + 1.5, C[2] + 1.5, C[3] + 1.5], ` fill="#240104" opacity=".65" filter="url(#${g}f2)"`)}${ell(C, ` fill="none" stroke="#1a0003" stroke-width="2.6" opacity=".42" filter="url(#${g}f1)"`)}</g>
${ell(C, ` fill="url(#${g}C)"`)}
<g clip-path="url(#${g}s)"><ellipse cx="50" cy="93" rx="38" ry="12" fill="url(#${g}b)"/></g>
<g mask="url(#${g}m1)">${ell(L, rim)}</g><g mask="url(#${g}m2)">${ell(R, rim)}</g>${ell(C, rim)}
<g clip-path="url(#${g}s)"><path d="${CN_STEM}" transform="translate(1.7 2.6)" fill="#1c0003" opacity=".55" filter="url(#${g}f1)"/></g>
<g clip-path="url(#${g}c)"><path d="${CN_PLAY}" transform="translate(2.2 3.2)" fill="#1c0003" stroke="#1c0003" stroke-width="4.4" stroke-linejoin="round" opacity=".6" filter="url(#${g}f1)"/></g>`;
}
// Reflets : ciel réfléchi sur le haut, croissants brillants, liseré de lumière sur les arêtes (masqué là où une autre nervure passe devant),
// et l'éclat (.cn-sw) qui balaie le logo de temps en temps : un parallélogramme au dégradé doux, pour ne jamais « laver » une nervure.
function cnSpec(g) {
  const [L, R, C] = CN_RIBS;
  const rim = ` fill="none" stroke="url(#${g}e)" stroke-width=".8"`;
  return `<defs>
<linearGradient id="${g}s" x1="0" y1="0" x2="0" y2="1">${stop(0, '#fff', .3)}${stop(1, '#fff', 0)}</linearGradient>
<radialGradient id="${g}h" cx=".5" cy=".5" r=".5">${stop(0, '#fff', .9)}${stop(.55, '#fff', .28)}${stop(1, '#fff', 0)}</radialGradient>
<linearGradient id="${g}e" x1="0" y1="0" x2="1" y2="1">${stop(0, '#fff', .95)}${stop(.35, '#fff', .28)}${stop(.62, '#fff', 0)}</linearGradient>
<linearGradient id="${g}w" x1="0" y1="0" x2="1" y2="0">${stop(0, '#fff', 0)}${stop(.5, '#fff', .46)}${stop(1, '#fff', 0)}</linearGradient>
${blur(g, 'f', .45)}${cnCut(g + 'n1', [R, C])}${cnCut(g + 'n2', [C])}
<clipPath id="${g}k">${CN_RIBS.map((r) => ell(r)).join('')}</clipPath>
</defs>
<g clip-path="url(#${g}k)"><path d="M0 0H100V44C74 36 40 40 0 56z" fill="url(#${g}s)"/><g transform="skewX(-16)"><rect class="cn-sw" x="-70" y="-10" width="34" height="130" fill="url(#${g}w)"/></g></g>
<g mask="url(#${g}n1)">${ell(L, rim)}</g><g mask="url(#${g}n2)">${ell(R, rim)}</g>${ell(C, rim)}
<ellipse cx="19" cy="52" rx="4.2" ry="11" transform="rotate(24 19 52)" fill="url(#${g}h)" opacity=".8"/>
<ellipse cx="80.5" cy="53" rx="2.8" ry="8" transform="rotate(-22 80.5 53)" fill="url(#${g}h)" opacity=".5"/>
<ellipse cx="43" cy="46" rx="3.6" ry="13" transform="rotate(9 43 46)" fill="url(#${g}h)" opacity=".85"/>
<ellipse cx="41.8" cy="39.5" rx="1.5" ry="2.6" transform="rotate(9 41.8 39.5)" fill="#fff" opacity=".95" filter="url(#${g}f)"/>`;
}
const cnStem = (g) => `<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1">${stop(0, '#fff')}${stop(.5, '#e5e8ef')}${stop(1, '#a3a9ba')}</linearGradient></defs><path d="${CN_STEM}" fill="url(#${g})"/><path d="M48 32.5C47 26 50.2 20.4 56 16.8" fill="none" stroke="#fff" stroke-width=".8" stroke-linecap="round"/>`;
const cnPlay = (g) => `<defs><linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="44" y1="48" x2="66" y2="76">${stop(0, '#fff')}${stop(.55, '#eef0f5')}${stop(1, '#bcc3d2')}</linearGradient></defs><path d="${CN_PLAY}" fill="url(#${g})" stroke="url(#${g})" stroke-width="4.4" stroke-linejoin="round"/><path d="M47.4 54.4L61.4 61.4" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round"/>`;
const cnLayer = (cls, inner, style) => `<svg class="cn-l ${cls}"${style ? ` style="${style}"` : ''} viewBox="0 0 100 100" aria-hidden="true">${inner}</svg>`;
// Épaisseur : huit copies de la silhouette de plus en plus sombres, reculées par pas de .6 em (visibles sur les côtés quand le logo tourne).
const CN_DEPTH = ['#9a0a14', '#850811', '#72060e', '#61050c', '#510409', '#420308', '#340206', '#260105'];
function scene3d() {
  const g = 'cn' + ++cnId;
  const depth = CN_DEPTH.map((f, i) => cnLayer('', `<g fill="${f}">${CN_RIBS.map((r) => ell(r)).join('')}</g>`, `-webkit-transform:translateZ(${(-(i + 1) * 0.6).toFixed(1)}em);transform:translateZ(${(-(i + 1) * 0.6).toFixed(1)}em)`)).join('');
  const refl = cnBody(g + 'rb') + cnStem(g + 'rs') + cnPlay(g + 'rp') + cnSpec(g + 'rk');
  return `<div class="cn-stage"><div class="cn-bloom"><i></i></div><div class="cn-floor"></div><div class="cn-pool"></div><div class="cn-flare"></div>
<div class="cn-logo"><div class="cn-obj">${depth}${cnLayer('cn-body', cnBody(g + 'a'))}${cnLayer('cn-spec', cnSpec(g + 'b'))}${cnLayer('cn-stem', cnStem(g + 'c'))}${cnLayer('cn-play', cnPlay(g + 'd'))}</div>
<div class="cn-mir">${cnLayer('cn-refl', refl)}</div></div></div>`;
}
// Faisceaux de lumière verticaux, doux (dégradé radial : ni bord ni extrémité nette) comme les rubans de l'intro Netflix, et poussière lumineuse :
// positions fixes, calculées (jamais de hasard), tailles en vmin.
const beams = (n) => Array.from({ length: n }, (_, i) => {
  const u = (i + .5) / n, edge = 1 - Math.abs(u - .5) * 1.3;
  const w = 7 + ((i * 37) % 5) * 3.4, a = (edge * (0.5 + ((i * 53) % 5) * 0.12)).toFixed(2);
  const d = 14 + ((i * 29) % 7) * 2.6, dl = -((i * 41) % 13);
  return `<i${i % 3 === 1 ? ' class="w"' : ''} style="left:${(u * 100).toFixed(1)}%;width:${w.toFixed(1)}vmin;margin-left:${(-w / 2).toFixed(2)}vmin;opacity:${a};-webkit-animation-duration:${d.toFixed(1)}s;animation-duration:${d.toFixed(1)}s;-webkit-animation-delay:${dl}s;animation-delay:${dl}s"></i>`;
}).join('');
const dust = (n) => Array.from({ length: n }, (_, i) => {
  const x = (i * 61 + 17) % 100, sz = 0.28 + ((i * 13) % 6) * 0.13, d = 11 + ((i * 7) % 9) * 1.7, dl = -((i * 23) % 17);
  return `<i style="left:${x}%;width:${sz.toFixed(2)}vmin;height:${sz.toFixed(2)}vmin;-webkit-animation-duration:${d.toFixed(1)}s;animation-duration:${d.toFixed(1)}s;-webkit-animation-delay:${dl}s;animation-delay:${dl}s"></i>`;
}).join('');

// ---------- installation : première préparation, avec progression ----------
// Écran plein format façon Netflix : logo 3D sur un sol réfléchissant, faisceaux de lumière, nom en capitales, barre lumineuse dont la tête
// reste collée au bout de la barre, étapes et astuces. Tout se règle sur la plus petite dimension de l'écran (télé, ordinateur, téléphone).
export function startInstall() {
  const steps = ['Connexion', 'Catégories', 'Catalogue', 'Accueil'];
  const phases = ['Connexion au serveur…', 'Lecture des catégories…', 'Chargement des chaînes, films et séries…', 'Préparation de ton accueil…', 'C’est prêt !'];
  const tips = [
    '« Poursuivre la lecture » te remet là où tu t’étais arrêté.',
    'Le logo, en haut, te ramène toujours à l’accueil.',
    'Le lecteur retient ta langue : VO sous-titrée quand le film n’est pas en français.',
    'Une pastille rouge sur les Réglages signale une mise à jour : tu choisis quand l’installer.',
  ];
  const word = [...WORD].map((c, i) => `<span class="lt"><em style="-webkit-animation-delay:${(0.95 + i * 0.06).toFixed(2)}s;animation-delay:${(0.95 + i * 0.06).toFixed(2)}s">${c}</em></span>`).join('');
  const el = mount(node('intro inst film cine', `<div class="cn-bg"><div class="cn-haze"></div><div class="cn-beams">${beams(9)}</div><div class="cn-dust">${dust(28)}</div></div><div class="vig"></div>
    <div class="cn-in">${scene3d()}
      <h1 class="cn-title"><b>${word}</b><i>TV</i></h1>
      <p class="cn-sub">Première préparation, une seule fois.</p>
      <div class="cn-prog" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <div class="cn-bar"><div class="cn-fill"><i class="cn-shim"></i><b class="cn-dot"></b></div></div>
        <div class="cn-info"><span class="cn-phase">${phases[0]}</span><span class="cn-pct">0<small>%</small></span></div>
        <ol class="cn-steps">${steps.map((t) => `<li><span class="dot"></span>${t}</li>`).join('')}</ol>
      </div>
      <p class="cn-tip">${tips[0]}</p></div>
    <div class="cn-flash"></div>`));
  const fill = el.querySelector('.cn-fill'), pct = el.querySelector('.cn-pct'), phase = el.querySelector('.cn-phase'), tip = el.querySelector('.cn-tip'),
    prog = el.querySelector('.cn-prog'), bloom = el.querySelector('.cn-bloom'), li = el.querySelectorAll('.cn-steps li');
  // Une astuce toutes les 4,5 s, en fondu.
  let n = 0;
  const timer = setInterval(() => {
    if (!el.isConnected) return clearInterval(timer);
    tip.classList.add('off');
    setTimeout(() => { n = (n + 1) % tips.length; tip.textContent = tips[n]; tip.classList.remove('off'); }, 350);
  }, 4500);
  // La barre rejoint doucement la valeur annoncée, puis continue d'avancer très lentement tant que le serveur travaille (jamais au-delà de
  // 12 points de la prochaine étape, ni de 97 %) : elle ne reste jamais figée. Elle ne recule jamais : une barre qui recule inquiète.
  let target = 0, shown = 0, lastStep = -1, lastPct = -1;
  const paint = () => {
    fill.style.width = (shown * 100).toFixed(2) + '%';
    const v = Math.min(100, Math.floor(shown * 100 + 0.0001));
    if (v !== lastPct) { lastPct = v; pct.innerHTML = v + '<small>%</small>'; prog.setAttribute('aria-valuenow', v); }
    bloom.style.opacity = (0.5 + shown * 0.5).toFixed(2);
  };
  const tick = setInterval(() => {
    if (!el.isConnected) return clearInterval(tick);
    if (shown < target) shown = Math.min(target, shown + Math.max(0.003, (target - shown) * 0.1));
    else if (target < 1) shown = Math.min(Math.min(0.97, target + 0.12), shown + 0.0015);
    paint();
  }, 120);
  return {
    el,
    progress(frac, step) {
      target = Math.max(target, Math.min(1, frac || 0));
      if (step !== lastStep) { lastStep = step; phase.textContent = phases[Math.min(step, phases.length - 1)]; }
      li.forEach((x, i) => { x.className = i < step ? 'done' : i === step ? 'now' : ''; });
      if (target >= 1) el.classList.add('full');
    },
    close() { clearInterval(timer); clearInterval(tick); el.classList.add('out'); setTimeout(() => el.remove(), 800); },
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
