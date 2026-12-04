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

// ---------- installation : première préparation, avec progression ----------
export function startInstall() {
  const steps = ['Connexion au serveur', 'Catégories', 'Chaînes, films et séries', 'Préparation de l’accueil'];
  const phases = ['Connexion au serveur…', 'Lecture des catégories…', 'Chargement des chaînes, films et séries…', 'Préparation de ton accueil…', 'C’est prêt !'];
  const tips = [
    '« Poursuivre la lecture » te remet là où tu t’étais arrêté.',
    'Le logo, en haut, te ramène toujours à l’accueil.',
    'Le lecteur retient ta langue : VO sous-titrée quand le film n’est pas en français.',
    'Une pastille rouge sur les Réglages signale une mise à jour : tu choisis quand l’installer.',
  ];
  const el = mount(node('intro inst', `<div class="aurora"><i></i><i></i><i></i></div>
    <div class="inst-in"><div class="ringbox"><svg class="ring" viewBox="0 0 120 120" aria-hidden="true"><circle class="ring-bg" cx="60" cy="60" r="54"/><circle class="ring-fg" cx="60" cy="60" r="54"/></svg><div class="orbit"><i></i></div>${logoMark()}</div>
    <h1 class="wm">${wordmark()}</h1><p class="inst-sub">Première préparation, une seule fois.</p>
    <div class="pct">0 %</div><div class="phase">${phases[0]}</div>
    <ul class="steps">${steps.map((s) => `<li><span class="dot"></span>${s}</li>`).join('')}</ul>
    <p class="tip">${tips[0]}</p></div>`));
  const ring = el.querySelector('.ring-fg'), pct = el.querySelector('.pct'), phase = el.querySelector('.phase'), tip = el.querySelector('.tip'), orbit = el.querySelector('.orbit'), li = el.querySelectorAll('.steps li');
  const C = 2 * Math.PI * 54;
  ring.style.strokeDasharray = C.toFixed(1);
  ring.style.strokeDashoffset = C.toFixed(1);
  // Une astuce toutes les 4,5 s, en fondu.
  let n = 0;
  const timer = setInterval(() => {
    if (!el.isConnected) return clearInterval(timer);
    tip.classList.add('off');
    setTimeout(() => { n = (n + 1) % tips.length; tip.textContent = tips[n]; tip.classList.remove('off'); }, 350);
  }, 4500);
  let shown = 0, lastStep = -1;
  return {
    el,
    // jamais en arrière : une barre qui recule inquiète
    progress(frac, step) {
      shown = Math.max(shown, Math.min(1, frac || 0));
      ring.style.strokeDashoffset = (C * (1 - shown)).toFixed(1);
      // le point blanc suit le bout de l'arc rouge (même durée et même courbe que l'arc)
      orbit.style.webkitTransform = orbit.style.transform = 'rotate(' + (shown * 360).toFixed(1) + 'deg)';
      pct.textContent = Math.round(shown * 100) + ' %';
      if (step !== lastStep) { lastStep = step; phase.textContent = phases[Math.min(step, phases.length - 1)]; }
      li.forEach((x, i) => { x.className = i < step ? 'done' : i === step ? 'now' : ''; });
    },
    close() { clearInterval(timer); el.classList.add('out'); setTimeout(() => el.remove(), 800); },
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
export function startUpdate({ version }) {
  const el = mount(node('intro upd modal update', `<div class="inst-in">${logoMark()}<h1>Mise à jour disponible</h1><p class="inst-sub"></p>
    <div class="upd-notes hidden"></div><div class="pbar hidden"><i></i></div><div class="pct hidden"></div><p class="upd-status"></p><div class="upd-actions"></div></div>`));
  el.querySelector('.inst-sub').textContent = 'Potimarron TV ' + version;
  const bar = el.querySelector('.pbar'), fill = bar.querySelector('i'), pct = el.querySelector('.pct'), status = el.querySelector('.upd-status'), actions = el.querySelector('.upd-actions');
  const ctrl = {
    el,
    setStatus(t) { status.textContent = t || ''; },
    // Nouveautés : [{ version, date, items: [texte] }] ; plusieurs versions → un titre par version.
    setNotes(list) { fillNotes(el.querySelector('.upd-notes'), list); },
    setProgress(frac, label) {
      bar.classList.toggle('hidden', frac == null); pct.classList.toggle('hidden', frac == null);
      if (frac != null) { fill.style.width = Math.min(100, frac * 100) + '%'; pct.textContent = label || Math.round(frac * 100) + ' %'; }
    },
    // Boutons : [{ label, primary, onClick }]
    setButtons(list) {
      actions.innerHTML = '';
      list.forEach((b) => {
        const x = document.createElement('button');
        x.setAttribute('data-f', ''); x.className = 'btn' + (b.primary ? ' primary' : ''); x.textContent = b.label; x.onclick = b.onClick;
        actions.appendChild(x);
      });
      return actions.firstChild;
    },
    close() { el.classList.add('out'); setTimeout(() => el.remove(), 600); },
  };
  el._close = () => ctrl.close();
  return ctrl;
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
