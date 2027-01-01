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
    { focus: 'tv', frames: [all('profils')] },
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
      if (frames.length > 1 && !reduced) timer = setTimeout(function () { if (!document.hidden) f++; play(); }, fr.ms || 2800);
    });
  }
  function go(i) {
    if (i === cur) return;
    cur = i; f = 0;
    caps.forEach(function (c, n) { c.classList.toggle('on', n === i); });
    dots.forEach(function (d, n) { d.classList.toggle('on', n === i); if (n === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    pin.setAttribute('data-ch', i);
    if (scene) { resize(); scene.focus(focusOf(i)); play(); }
  }
  // Zone du canvas laissée libre par le texte, en fractions.
  var side = function () { var w = pin.clientWidth, h = pin.clientHeight; return w / h > 1.15 && (w >= 900 || w / h > 1.5); };
  function free() {
    var w = pin.clientWidth, h = pin.clientHeight;
    if (side()) return cur === 0 ? { x: 0.38, y: 0.08, w: 0.61, h: 0.83 } : { x: 0.27, y: 0.1, w: 0.72, h: 0.77 };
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
    go(Math.max(0, Math.min(CH.length - 1, Math.round(-top / step))));
    doc.classList.toggle('scrolled', window.pageYOffset > 20);
  }
  dots.forEach(function (d, n) {
    d.addEventListener('click', function () {
      window.scrollTo({ top: show.getBoundingClientRect().top + window.pageYOffset + n * pin.clientHeight, behavior: reduced ? 'auto' : 'smooth' });
    });
  });

  function start() {
    try { scene = window.potiScene(canvas, { reduced: reduced }); } catch (e) { doc.classList.add('no3d'); return; }
    window.poti = scene;
    var i = cur; cur = -1; lw = 0; go(Math.max(0, i));
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { scene.visible(es[0].isIntersecting); }).observe(pin);
    window.addEventListener('resize', function () { resize(); });
    window.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') scene.pointer(e.clientX / window.innerWidth * 2 - 1, e.clientY / window.innerHeight * 2 - 1); }, { passive: true });
  }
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
  // L'avertissement de Windows n'est expliqué qu'une fois le téléchargement lancé.
  var win = $('[data-win]');
  win.addEventListener('click', function () { $('.then').hidden = false; });
})();
