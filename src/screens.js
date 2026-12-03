// Écrans plein format : animation de démarrage avec son, installation (première préparation) et mise à jour.
// Tout est dessiné en CSS (transform / opacity : fluide même sur une télé) ; le son est synthétisé (aucun fichier audio).

// Logo : potimarron blanc minimaliste, bouton lecture en creux (SVG en ligne).
export const logoMark = () => `<svg class="mark" viewBox="0 8 100 100" aria-hidden="true"><g fill="#fff"><ellipse cx="30" cy="64" rx="21" ry="24"/><ellipse cx="70" cy="64" rx="21" ry="24"/><ellipse cx="50" cy="64" rx="19" ry="28"/><path d="M45 40h10l-2-16h-6z"/></g><ellipse cx="50" cy="64" rx="19" ry="28" fill="none" stroke="#ee1c25" stroke-width="1.8"/><path d="M44 54v20l16.5-10z" fill="#ee1c25" stroke="#ee1c25" stroke-width="4.8" stroke-linejoin="round"/></svg>`;

const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const NAME = 'POTIMARRON TV';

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
const letters = (from, step) => [...NAME].map((c, i) => `<span style="animation-delay:${(from + i * step).toFixed(2)}s">${c === ' ' ? '&nbsp;' : c}</span>`).join('');

// ---------- animation de démarrage (≈ 3,4 s, rendu vectoriel + canvas : net en 4K) ----------
// Rubans de lumière qui convergent, flash, apparition du logo avec reflet horizontal, étincelles, puis le nom.
function sparks(canvas, from) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = (canvas.width = Math.floor(innerWidth * dpr)), H = (canvas.height = Math.floor(innerHeight * dpr));
  const cx = W / 2, cy = H * 0.46, u = Math.min(W, H) / 100;
  const list = Array.from({ length: 70 }, () => {
    const a = Math.random() * Math.PI * 2, v = (0.5 + Math.random() * 2.6) * u * 0.12;
    return { x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - u * 0.05, r: (0.12 + Math.random() * 0.4) * u, life: 0, max: 50 + Math.random() * 50, hot: Math.random() < 0.4 };
  });
  let last = 0;
  const frame = (now) => {
    if (!canvas.isConnected) return;
    if (!last) last = now;
    const k = Math.min(2, (now - last) / 16.7); last = now;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    let alive = 0;
    list.forEach((p) => {
      p.life += k; if (p.life > p.max) return; alive++;
      p.x += p.vx * k; p.y += p.vy * k; p.vx *= 0.985; p.vy = p.vy * 0.985 + u * 0.004 * k;
      const t = 1 - p.life / p.max;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
      g.addColorStop(0, p.hot ? `rgba(255,235,220,${t})` : `rgba(255,70,60,${t})`);
      g.addColorStop(1, 'rgba(238,28,37,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3, 0, 6.283); ctx.fill();
    });
    if (alive) requestAnimationFrame(frame);
  };
  setTimeout(() => requestAnimationFrame(frame), from);
}
export function startIntro({ sound }) {
  const ribbons = Array.from({ length: 34 }, (_, i) => {
    const x = 4 + (i / 33) * 92 + (Math.random() - 0.5) * 2, d = (Math.random() * 0.25).toFixed(2), w = (0.12 + Math.random() * 0.4).toFixed(2), o = (0.45 + Math.random() * 0.55).toFixed(2);
    return `<i style="left:${x.toFixed(1)}vw;--dx:${(50 - x).toFixed(1)}vw;--w:${w}vmin;--o:${o};animation-delay:${d}s"></i>`;
  }).join('');
  const el = mount(node('intro film', `<div class="ribbons">${ribbons}</div><div class="flash"></div><div class="glow"></div><div class="flare"></div><canvas class="sparks"></canvas><div class="vig"></div>
    <div class="intro-in">${logoMark()}<div class="word">${letters(1.75, 0.045)}</div><div class="wait"><i></i><i></i><i></i></div></div>`));
  sparks(el.querySelector('.sparks'), 1000);
  const t0 = Date.now();
  let skip; const skipped = new Promise((ok) => (skip = ok));
  el.onclick = () => skip();
  if (sound) tudum();
  return {
    el, skip,
    // `ready` : promesse du chargement en cours (catalogue, images). L'animation joue au moins 3,4 s et au plus 6 s.
    async finish(ready) {
      const used = Date.now() - t0;
      // Si le chargement dure plus que l'animation, trois points pulsent sous le nom au lieu d'un écran figé.
      let done = false;
      Promise.resolve(ready).then(() => { done = true; }, () => { done = true; });
      setTimeout(() => { if (!done && el.isConnected) el.classList.add('waiting'); }, Math.max(0, 3400 - used) + 200);
      await Promise.race([Promise.all([wait(Math.max(0, 3400 - used)), ready]), wait(Math.max(0, 6000 - used)), skipped]);
      el.classList.add('out');
      setTimeout(() => el.remove(), 800);
    },
  };
}

// ---------- installation : première préparation, avec progression ----------
export function startInstall() {
  const steps = ['Connexion au serveur', 'Catégories', 'Chaînes, films et séries', 'Préparation de l’accueil'];
  const phases = ['Connexion au serveur…', 'Lecture des catégories…', 'Chargement des chaînes, films et séries…', 'Préparation de ton accueil…', 'C’est prêt !'];
  const tips = [
    'Appui long (ou clic droit) sur une affiche : ajout aux favoris.',
    'POURSUIVRE LA LECTURE te remet là où tu t’étais arrêté.',
    'Le logo, en haut, te ramène toujours à l’accueil.',
    'Le lecteur retient ta langue : VO sous-titrée quand le film n’est pas en français.',
    'Les mises à jour arrivent toutes seules : un bandeau te prévient.',
  ];
  const el = mount(node('intro inst', `<div class="aurora"><i></i><i></i><i></i></div>
    <div class="inst-in"><div class="ringbox"><svg class="ring" viewBox="0 0 120 120" aria-hidden="true"><circle class="ring-bg" cx="60" cy="60" r="54"/><circle class="ring-fg" cx="60" cy="60" r="54"/></svg><div class="orbit"><i></i></div>${logoMark()}</div>
    <h1>Potimarron TV</h1><p class="inst-sub">Première préparation, une seule fois.</p>
    <div class="pct">0 %</div><div class="phase">${phases[0]}</div>
    <ul class="steps">${steps.map((s) => `<li><span class="dot"></span>${s}</li>`).join('')}</ul>
    <p class="tip">${tips[0]}</p></div>`));
  const ring = el.querySelector('.ring-fg'), pct = el.querySelector('.pct'), phase = el.querySelector('.phase'), tip = el.querySelector('.tip'), li = el.querySelectorAll('.steps li');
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
      pct.textContent = Math.round(shown * 100) + ' %';
      if (step !== lastStep) { lastStep = step; phase.textContent = phases[Math.min(step, phases.length - 1)]; }
      li.forEach((x, i) => { x.className = i < step ? 'done' : i === step ? 'now' : ''; });
    },
    close() { clearInterval(timer); el.classList.add('out'); setTimeout(() => el.remove(), 800); },
  };
}

// ---------- mise à jour ----------
export function startUpdate({ version }) {
  const el = mount(node('intro upd modal update', `<div class="inst-in">${logoMark()}<h1>Mise à jour disponible</h1><p class="inst-sub"></p>
    <div class="pbar hidden"><i></i></div><div class="pct hidden"></div><p class="upd-status"></p><div class="upd-actions"></div></div>`));
  el.querySelector('.inst-sub').textContent = 'Potimarron TV ' + version;
  const bar = el.querySelector('.pbar'), fill = bar.querySelector('i'), pct = el.querySelector('.pct'), status = el.querySelector('.upd-status'), actions = el.querySelector('.upd-actions');
  const ctrl = {
    el,
    setStatus(t) { status.textContent = t || ''; },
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
