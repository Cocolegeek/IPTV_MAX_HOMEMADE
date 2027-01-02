// Page Télécharger : défilement → écran mis en avant ; les captures défilent sur les trois appareils.
(function () {
  var doc = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var show = $('#show'), pin = $('.pin'), canvas = $('#gl'), caps = $$('.cap'), dots = $$('.dots button');
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var all = function (n) { return { tv: 'tv-' + n, pc: 'pc-' + n, phone: 'phone-' + n }; };
  var mix = function (tv, pc, phone) { return { tv: 'tv-' + tv, pc: 'pc-' + pc, phone: 'phone-' + phone }; };
  // La télécommande qui avance d'affiche en affiche : images enchaînées sans fondu, comme à l'écran.
  var nav = function (n) { var f = all('nav' + n); f.cut = true; f.ms = 750; return f; };
  // Chapitres : l'appareil mis en avant, puis les écrans qui se succèdent sur les trois.
  var CH = [
    { focus: 'all', frames: [mix('foot', 'films', 'film'), mix('accueil', 'guide', 'profils'), mix('serie', 'basket', 'accueil'), mix('lecteur', 'accueil', 'chaines')] },
    { focus: 'tv', frames: [all('profils'), all('gerer'), all('modifier'), all('image')] },
    { focus: 'pc', frames: [all('films'), nav(1), nav(2), nav(3), nav(4), all('series')] },
    { focus: 'phone', frames: [all('film'), all('serie')] },
    { focus: 'tv', frames: [all('foot'), all('basket'), all('rugby'), all('tennis')] },
    { focus: 'pc', frames: [all('chaines'), all('guide')] },
    { focus: 'player', frames: [all('lecteur'), all('episode')] }
  ];
  // Écran haut (téléphone tenu droit) : c'est le téléphone qui se lit le mieux.
  var tall = function () { return pin.clientWidth / pin.clientHeight < 0.85; };
  var focusOf = function (i) { var f = CH[i].focus; return tall() && f !== 'all' && f !== 'player' ? 'phone' : f; };
  var scene = null, cur = -1, f = 0, timer = 0;
  // Téléphone (et petit écran) : pas de long défilement, un seul écran qui avance tout seul et se balaie.
  var storyQ = window.matchMedia ? matchMedia('(max-width: 899px), (max-height: 600px)') : { matches: false };
  var story = storyQ.matches, auto = 0, seen = true, hand = false, touched = false;
  var lasts = function (i) { var t = 0; CH[i].frames.forEach(function (fr) { t += fr.ms || (story ? 1500 : 2800); }); return Math.max(4200, Math.min(7000, t)); };
  function run() {
    clearTimeout(auto);
    dots.forEach(function (d, n) { d.classList.remove('play'); d.classList.toggle('done', story && n < cur); });
    if (!story || reduced || !seen || hand || cur < 0) return;
    // Après un geste, on laisse le temps de regarder avant de reprendre.
    var d = dots[cur], ms = touched ? Math.max(9000, lasts(cur)) : lasts(cur);
    touched = false;
    d.style.setProperty('--ms', ms + 'ms'); void d.offsetWidth; d.classList.add('play');
    auto = setTimeout(function () { if (document.hidden) run(); else jump(cur + 1); }, ms);
  }
  function jump(i, byHand) {
    if (byHand) touched = true; var n = (i + CH.length) % CH.length, dir = i < cur ? -1 : 1; go(n); if (scene) scene.swing(dir); }

  function play() {
    clearTimeout(timer);
    if (!scene || cur < 0) return;
    var frames = CH[cur].frames;
    var fr = frames[f % frames.length], mine = cur;
    scene.screens({ tv: fr.tv, pc: fr.pc, phone: fr.phone }, fr.cut).then(function () {
      if (mine !== cur) return;
      // L'écran suivant est demandé avant d'en avoir besoin.
      var next = frames[(f + 1) % frames.length];
      scene.preload([next.tv, next.pc, next.phone]);
      clearTimeout(timer);
      if (frames.length > 1 && !reduced) timer = setTimeout(function () { if (!document.hidden) f++; play(); }, fr.ms || (story ? 1500 : 2800));
    });
  }
  function go(i) {
    if (i === cur) return;
    cur = i; f = 0;
    caps.forEach(function (c, n) { c.classList.toggle('on', n === i); });
    dots.forEach(function (d, n) { d.classList.toggle('on', n === i); if (n === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    pin.setAttribute('data-ch', i);
    if (scene) { resize(); scene.focus(focusOf(i)); play(); }
    run();
  }
  // Zone du canvas laissée libre par le texte, en fractions.
  var side = function () { var w = pin.clientWidth, h = pin.clientHeight; return w / h > 1.15 && (w >= 900 || w / h > 1.5); };
  function free() {
    var w = pin.clientWidth, h = pin.clientHeight;
    if (!story && side()) return cur === 0 ? { x: 0.38, y: 0.08, w: 0.61, h: 0.83 } : { x: 0.27, y: 0.1, w: 0.72, h: 0.77 };
    if (story && side()) return { x: 0.34, y: 56 / h, w: 0.65, h: 1 - 96 / h };
    var top = 64 / h, low = caps[Math.max(0, cur)].offsetTop / h - 0.02;
    return { x: 0.01, y: top, w: 0.98, h: Math.max(0.3, low - top) };
  }
  var lw = 0, lh = 0, lc = -1;
  function resize() {
    if (!scene) return;
    var w = pin.clientWidth, h = pin.clientHeight, c = cur;
    if (w === lw && h === lh && c === lc) return;
    lw = w; lh = h; lc = c;
    scene.resize(w, h, free());
    scene.focus(focusOf(cur));
  }
  function onScroll() {
    var top = show.getBoundingClientRect().top, step = pin.clientHeight;
    if (story) go(Math.max(0, cur));
    else go(Math.max(0, Math.min(CH.length - 1, Math.round(-top / step))));
    doc.classList.toggle('scrolled', window.pageYOffset > 20);
    // Le bouton de l'en-tête ne sert qu'une fois celui du bas sorti de l'écran.
    doc.classList.toggle('past', -top > step * 0.6);
  }
  dots.forEach(function (d, n) {
    d.addEventListener('click', function () {
      if (story) return jump(n, true);
      window.scrollTo({ top: show.getBoundingClientRect().top + window.pageYOffset + n * pin.clientHeight, behavior: reduced ? 'auto' : 'smooth' });
    });
  });

  function start() {
    try { scene = window.potiScene(canvas, { reduced: reduced }); } catch (e) { doc.classList.add('no3d'); return; }
    window.poti = scene;
    var i = cur; cur = -1; lw = 0; go(Math.max(0, i));
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { scene.visible(es[0].isIntersecting); seen = es[0].isIntersecting; run(); }).observe(pin);
    window.addEventListener('resize', function () { resize(); });
    window.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') scene.pointer(e.clientX / window.innerWidth * 2 - 1, e.clientY / window.innerHeight * 2 - 1); }, { passive: true });
  }
  // Balayer ou toucher : chapitre suivant ou précédent. Le défilement vertical reste celui de la page.
  var tx = 0, ty = 0;
  // Doigt posé : rien n'avance ; l'image suit le doigt.
  pin.addEventListener('touchstart', function (e) {
    tx = e.touches[0].clientX; ty = e.touches[0].clientY;
    if (story && !e.target.closest('a,button')) { hand = true; run(); }
  }, { passive: true });
  pin.addEventListener('touchmove', function (e) {
    if (!hand || !scene) return;
    var dx = e.touches[0].clientX - tx;
    if (Math.abs(dx) > Math.abs(e.touches[0].clientY - ty)) scene.drag(dx / pin.clientWidth);
  }, { passive: true });
  var release = function (e) {
    if (!hand) return;
    hand = false; touched = true;
    var t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty;
    if (scene) scene.drag(null);
    if (e.type === 'touchend' && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) jump(cur + (dx < 0 ? 1 : -1), true);
    else if (e.type === 'touchend' && Math.abs(dx) < 10 && Math.abs(dy) < 10) jump(cur + (tx < pin.clientWidth * 0.3 ? -1 : 1), true);
    else run();
  };
  pin.addEventListener('touchend', release, { passive: true });
  pin.addEventListener('touchcancel', release, { passive: true });
  var mode = function () { story = storyQ.matches; doc.classList.toggle('story', story); lw = 0; };
  doc.classList.toggle('story', story);
  if (storyQ.addEventListener) storyQ.addEventListener('change', function () { mode(); resize(); onScroll(); run(); });
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (window.potiScene) start(); else doc.classList.add('no3d');

  // Les tuiles et le comparatif se révèlent au défilement.
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: 0.15 });
    rv.forEach(function (t) { io.observe(t); });
  } else rv.forEach(function (t) { t.classList.add('in'); });
  // Le fichier Linux arrive quelques minutes après chaque publication : on prend la version la plus récente qui le contient.
  if (window.fetch) fetch('https://api.github.com/repos/Cocolegeek/IPTV_MAX_HOMEMADE/releases?per_page=30').then(function (r) { return r.json(); }).then(function (rel) {
    for (var i = 0; i < rel.length; i++) for (var j = 0, a = rel[i].assets; j < a.length; j++) if (a[j].name === 'PotimarronTV-linux.AppImage') { $('#linux').href = a[j].browser_download_url; return; }
  }).catch(function () {});
  // Comparatif sur téléphone : le concurrent choisi.
  var tbl = $('.tbl');
  $$('.vs button').forEach(function (b) {
    b.addEventListener('click', function () {
      tbl.setAttribute('data-vs', b.getAttribute('data-i'));
      $$('.vs button').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
    });
  });
  // L'avertissement de Windows n'est expliqué qu'une fois le téléchargement lancé.
  var win = $('[data-win]');
  win.addEventListener('click', function () { $('.then').hidden = false; });
})();
