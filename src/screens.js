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
    const t = ctx.currentTime + 0.3;
    const master = ctx.createGain(); master.gain.value = 0.85;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp); comp.connect(ctx.destination);
    const env = (g, at, peak, rise, fall) => {
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(peak, at + rise);
      g.gain.exponentialRampToValueAtTime(0.0001, at + rise + fall);
    };
    const thump = (at, f0, f1, len, vol) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + len);
      env(g, at, vol, 0.012, len + 0.25);
      o.connect(g); g.connect(master); o.start(at); o.stop(at + len + 0.6);
      // légère harmonique pour que le coup « sonne » sur de petits haut-parleurs
      const h = ctx.createOscillator(), hg = ctx.createGain();
      h.type = 'triangle'; h.frequency.setValueAtTime(f0 * 2, at); h.frequency.exponentialRampToValueAtTime(f1 * 2, at + len);
      env(hg, at, vol * 0.35, 0.01, len * 0.7);
      h.connect(hg); hg.connect(master); h.start(at); h.stop(at + len + 0.4);
    };
    const click = (at, vol) => {
      const n = ctx.sampleRate * 0.06, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = buf; f.type = 'lowpass'; f.frequency.value = 500; g.gain.value = vol;
      s.connect(f); f.connect(g); g.connect(master); s.start(at);
    };
    thump(t, 130, 50, 0.34, 0.8); click(t, 0.5);
    thump(t + 0.5, 105, 38, 0.62, 1.0); click(t + 0.5, 0.7);
    // nappe : deux dents de scie légèrement désaccordées dont le filtre s'ouvre
    const lp = ctx.createBiquadFilter(), pad = ctx.createGain();
    lp.type = 'lowpass'; lp.Q.value = 2;
    lp.frequency.setValueAtTime(180, t + 0.5); lp.frequency.exponentialRampToValueAtTime(2600, t + 1.7);
    pad.gain.setValueAtTime(0.0001, t + 0.5); pad.gain.linearRampToValueAtTime(0.16, t + 0.8); pad.gain.exponentialRampToValueAtTime(0.0001, t + 2.1);
    [110, 110.8, 165].forEach((f) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(lp); o.start(t + 0.5); o.stop(t + 2.2); });
    lp.connect(pad); pad.connect(master);
  } catch { /* le son est un bonus : jamais bloquant */ }
}

const mount = (el) => { document.body.appendChild(el); return el; };
const node = (cls, html) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; return e; };
const letters = (from, step) => [...NAME].map((c, i) => `<span style="animation-delay:${(from + i * step).toFixed(2)}s">${c === ' ' ? '&nbsp;' : c}</span>`).join('');

// ---------- animation de démarrage (≈ 2,6 s) ----------
export function startIntro({ sound }) {
  const el = mount(node('intro', `<div class="glow"></div><div class="line"></div><div class="intro-in">${logoMark()}<div class="word">${letters(1.0, 0.04)}</div></div>`));
  const t0 = Date.now();
  let skip; const skipped = new Promise((ok) => (skip = ok));
  el.onclick = () => skip();
  if (sound) tudum();
  return {
    el, skip,
    // `ready` : promesse du chargement en cours (catalogue, images). L'animation joue au moins 2,4 s et au plus 5,2 s.
    async finish(ready) {
      const used = Date.now() - t0;
      await Promise.race([Promise.all([wait(Math.max(0, 2400 - used)), ready]), wait(Math.max(0, 5200 - used)), skipped]);
      el.classList.add('out');
      setTimeout(() => el.remove(), 800);
    },
  };
}

// ---------- installation : première préparation, avec progression ----------
export function startInstall() {
  const steps = ['Connexion au serveur', 'Catégories', 'Chaînes, films et séries', 'Préparation de l’accueil'];
  const el = mount(node('intro inst', `<div class="inst-in">${logoMark()}<h1>Potimarron TV</h1><p class="inst-sub">Installation : première préparation, une seule fois.</p>
    <div class="pbar"><i></i></div><div class="pct">0 %</div>
    <ul class="steps">${steps.map((s) => `<li><span class="dot"></span>${s}</li>`).join('')}</ul></div>`));
  const bar = el.querySelector('.pbar i'), pct = el.querySelector('.pct'), li = el.querySelectorAll('.steps li');
  let shown = 0;
  return {
    el,
    // jamais en arrière : une barre qui recule inquiète
    progress(frac, step) {
      shown = Math.max(shown, Math.min(1, frac || 0));
      bar.style.width = shown * 100 + '%';
      pct.textContent = Math.round(shown * 100) + ' %';
      li.forEach((x, i) => { x.className = i < step ? 'done' : i === step ? 'now' : ''; });
    },
    close() { el.classList.add('out'); setTimeout(() => el.remove(), 800); },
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
