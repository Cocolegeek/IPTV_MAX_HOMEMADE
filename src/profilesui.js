// « Qui regarde ? » : choisir, ajouter et modifier un profil. À l'ouverture dès qu'il y a deux profils, et depuis Réglages › Compte › Profils.
import { profiles, currentProfile, canDrop, nameError, addProfile, renameProfile, useProfile, dropProfile, moveProfile, tintOf, freeTint } from './profiles.js';
import { AVATARS, GENERIC, avatarUrl, avatarTint, avatarLoad, avatarKeep, logoLoad } from './avatars.js';
import { markUrl } from './pumpkin.js';
import { syncStart, syncStop, syncList, syncActive } from './sync.js';
import { focus, current } from './nav.js';
import { isTv } from './native.js';
import { S } from './state.js';
import { $, h, esc } from './dom.js';
import { app } from './app.js';
import { outsideClose, confirmPop } from './ui.js';

export const TINTS = ['232,89,12', '28,126,214', '47,158,68', '174,62,201', '194,37,92', '12,133,153'];
const glass = (c) => `background-image:linear-gradient(150deg,rgba(${TINTS[c]},.95),rgba(${TINTS[c]},.42))`;
// Portrait : image choisie, sinon le potimarron sur la couleur du profil.
export const look = (c, pic) => (avatarUrl(pic) ? `background-image:url(${avatarUrl(pic)})` : glass(c));
const MARK = `<img src="${markUrl}" alt="">`;
export const mark = (pic) => (avatarUrl(pic) ? '' : MARK);
const keep = () => avatarKeep(profiles().map((p) => p.a));
export const PEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
// Compte ouvert, toujours visible : portrait et prénom dans le menu latéral (télé), portrait près des réglages ailleurs. Ouvre « Qui regarde ? ».
export function meMount() {
  const before = $('.topbar .dl-tab', app) || $('.topbar .tab[data-tab=settings]', app);
  const b = h('<button data-f class="tab me"></button>');
  before.parentNode.insertBefore(b, before);
  [b, $('.ph-me', app)].forEach((x) => { x.onclick = () => profilesView(x); });
  mePaint();
}
export function mePaint() {
  const p = currentProfile();
  app.querySelectorAll('.me,.ph-me,.me-row .ric').forEach((x) => {
    if (x.tagName === 'BUTTON') x.setAttribute('aria-label', 'Profil : ' + p.name);
    x.innerHTML = `<i class="who-f" style="${look(tintOf(p), p.a)}">${mark(p.a)}</i>${x.classList.contains('me') ? `<span>${esc(p.name)}</span>` : ''}`;
  });
  app.querySelectorAll('.me-name').forEach((x) => { x.textContent = p.name; });
  if (p.a && !avatarUrl(p.a)) avatarLoad(p.a).then((u) => { if (u) { keep(); mePaint(); } });
}
// Réglages : modifier le profil ouvert sans passer par la liste.
export const editMe = (from) => editDlg(currentProfile(), from, (p) => { changed(p); focus(from, false); }, () => remove(currentProfile()));
const changed = (p) => { keep(); mePaint(); if (p.id === currentProfile().id) syncStart(S.acct); }; // le nom fait partie de la clé de synchronisation
// Le profil ouvert disparaît : l'application repart sur le profil d'origine.
const remove = (p) => { syncStop(); dropProfile(p); asked.set(); location.reload(); };
// Choisi une fois par ouverture : ni la page rechargée ni le retour dans l'application ne redemandent.
const asked = { get: () => { try { return sessionStorage.getItem('who'); } catch { return '1'; } }, set: () => { try { sessionStorage.setItem('who', '1'); } catch { /* sans stockage de session */ } } };
export const askWho = () => { try { sessionStorage.removeItem('who'); } catch { /* sans stockage de session */ } };
export const mustChoose = () => profiles().length > 1 && !asked.get();

// `done` : au démarrage, lance l'application avec le profil choisi. Sans lui (Réglages), un autre profil recharge la page.
function whoScreen(done, from, fresh) {
  const opened = currentProfile().id;
  let edit = false;
  const v = h(`<div class="modal who scroll-y"><div class="who-g">${TINTS.map((t) => `<i style="background-image:radial-gradient(closest-side,rgba(${t},.5),rgba(${t},.16) 55%,rgba(${t},0))"></i>`).join('')}</div><div class="who-in"><h1></h1><div class="who-l"></div><button data-f class="btn who-m"></button></div></div>`);
  const list = $('.who-l', v), manage = $('.who-m', v);
  // Lumière de la couleur du profil sélectionné, en fondu d'une couleur à l'autre (opacité seule : léger sur une télé).
  const glow = [...v.querySelectorAll('.who-g i')];
  const light = (c) => glow.forEach((g, i) => g.classList.toggle('on', i === c));
  v.addEventListener('focusitem', (e) => { if (e.target._tint != null) light(e.target._tint); });
  let going = false;
  const enter = (p, b) => {
    if (going) return;
    if (!done && p.id === opened && currentProfile().id === opened) return close();
    going = true; asked.set(); v.classList.add('going');
    const go = () => { if (done) { useProfile(p); v.remove(); done(); } else { syncStop(); useProfile(p); location.reload(); } };
    if (!b || document.documentElement.classList.contains('low')) return go();
    // Le portrait choisi vient au centre et grandit, le reste s'efface, puis l'application s'ouvre.
    light(tintOf(p));
    const f = b.querySelector('.who-f'), k = f.getBoundingClientRect();
    b.classList.add('go');
    f.style.transform = `translate(${Math.round(innerWidth / 2 - k.left - k.width / 2)}px,${Math.round(innerHeight / 2 - k.top - k.height / 2)}px) scale(1.45)`;
    setTimeout(() => v.classList.add('gone'), 420);
    setTimeout(go, 640);
  };
  const close = () => {
    v.remove();
    if (!from || !from.isConnected) return;
    focus(from, false);
  };
  // Changer l'ordre : le portrait pris suit les flèches, la souris ou le doigt ; OK (ou relâcher) le pose, Retour le remet à sa place.
  let moving = null, quiet = 0;
  const low = document.documentElement.classList.contains('low');
  const slots = () => [...list.children].filter((x) => x._id);
  const place = (i) => {
    const { b } = moving, l = slots(), n = l.indexOf(b);
    if (i < 0 || i >= l.length || i === n) return;
    const was = l.map((x) => x.getBoundingClientRect());
    list.insertBefore(b, i > n ? l[i].nextSibling : l[i]);
    if (low) return;
    const go = l.map((x, k) => {
      if (x === b && moving.held) return null;
      x.style.transition = 'none'; x.style.transform = '';
      const z = x.getBoundingClientRect(), dx = was[k].left - z.left, dy = was[k].top - z.top;
      if (dx || dy) x.style.transform = `translate(${dx}px,${dy}px)`;
      return x;
    }).filter(Boolean);
    list.getBoundingClientRect();
    go.forEach((x) => { x.style.transition = 'transform .24s cubic-bezier(.2,.8,.2,1)'; x.style.transform = ''; });
  };
  const arrows = (e) => {
    const d = { 37: 'left', 39: 'right', 38: 'up', 40: 'down' }[e.keyCode];
    if (!d && e.keyCode !== 9) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!moving || moving.held || !d || (e.repeat && Date.now() - moving.t < 160)) return;
    moving.t = Date.now();
    const l = slots(), n = l.indexOf(moving.b), me = l[n];
    if (d === 'left' || d === 'right') place(n + (d === 'left' ? -1 : 1));
    else { // ligne voisine, à la place la plus proche
      const s = d === 'up' ? -1 : 1, far = l.filter((x) => (x.offsetTop - me.offsetTop) * s > 4);
      const top = far.length && Math[s < 0 ? 'max' : 'min'](...far.map((x) => x.offsetTop));
      const to = far.filter((x) => x.offsetTop === top).sort((a, z) => Math.abs(a.offsetLeft - me.offsetLeft) - Math.abs(z.offsetLeft - me.offsetLeft))[0];
      if (to) place(l.indexOf(to));
    }
    focus(moving.b);
  };
  const grab = (b) => {
    moving = { b, t: 0 };
    v.classList.add('moving'); b.classList.add('grab');
    b.setAttribute('aria-label', 'Déplacer ' + b.textContent);
    $('h1', v).textContent = 'Changer l’ordre';
    addEventListener('keydown', arrows, true);
    focus(b, false);
  };
  const settle = (keepIt) => {
    const { b } = moving, l = slots(), after = l[l.indexOf(b) + 1];
    moving = null;
    removeEventListener('keydown', arrows, true);
    v.classList.remove('moving', 'held');
    if (keepIt) moveProfile(b._id, after ? after._id : null);
    focus(draw(b._id), false);
  };
  // Glisser un portrait : à la souris tout de suite, au doigt après un appui long (un geste rapide fait défiler la page).
  const dragOn = (b) => {
    let p = null, hold = 0;
    const start = () => {
      const r = b.getBoundingClientRect();
      if (moving && moving.b !== b) return;
      if (!moving) grab(b);
      moving.held = true; v.classList.add('held');
      p.gx = p.x - r.left; p.gy = p.y - r.top;
      b.style.transition = 'none';
      if (navigator.vibrate && p.touch) navigator.vibrate(12);
    };
    const follow = () => {
      if (p.y < 60) v.scrollTop -= 10; else if (p.y > innerHeight - 60) v.scrollTop += 10;
      const put = () => { b.style.transform = ''; const r = b.getBoundingClientRect(); b.style.transform = `translate(${p.x - p.gx - r.left}px,${p.y - p.gy - r.top}px)`; return r; };
      const r = put(), x = p.x - p.gx - r.left + b.offsetLeft, y = p.y - p.gy - r.top + b.offsetTop, l = slots();
      const far = (s) => Math.hypot(s.offsetLeft - x, s.offsetTop - y), to = l.reduce((a, s) => (far(s) < far(a) ? s : a), b);
      if (to !== b) { place(l.indexOf(to)); put(); }
    };
    const move = (x, y) => { p.x = x; p.y = y; if (moving && moving.held) follow(); };
    const end = () => {
      clearTimeout(hold);
      const on = moving && moving.held && moving.b === b;
      p = null;
      if (!on) return false;
      quiet = Date.now() + 400;
      b.style.transition = 'transform .18s ease-out'; b.style.transform = '';
      setTimeout(() => { if (moving && moving.b === b) settle(true); }, low ? 0 : 180);
      return true;
    };
    b.addEventListener('mousedown', (e) => {
      if (!edit || e.button || p || Date.now() < quiet) return;
      const x0 = e.clientX, y0 = e.clientY;
      p = { x: x0, y: y0 };
      const mm = (ev) => { if (!p) return; if (!(moving && moving.held)) { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 7) return; start(); } if (moving && moving.held) move(ev.clientX, ev.clientY); };
      const mu = () => { removeEventListener('mousemove', mm); removeEventListener('mouseup', mu); end(); };
      addEventListener('mousemove', mm); addEventListener('mouseup', mu);
    });
    b.addEventListener('touchstart', (e) => {
      if (!edit || e.touches.length > 1 || Date.now() < quiet) return;
      const t = e.touches[0];
      p = { x: t.clientX, y: t.clientY, touch: true };
      p.x0 = p.x; p.y0 = p.y;
      hold = setTimeout(() => { if (p && edit) start(); }, moving ? 0 : 260);
    }, { passive: true });
    b.addEventListener('touchmove', (e) => {
      if (!p) return;
      const t = e.touches[0];
      if (moving && moving.held) { e.preventDefault(); move(t.clientX, t.clientY); } else if (Math.hypot(t.clientX - p.x0, t.clientY - p.y0) > 9) { clearTimeout(hold); p = null; }
    }, { passive: false });
    b.addEventListener('touchend', (e) => { if (end()) e.preventDefault(); });
    b.addEventListener('touchcancel', end);
  };
  list.addEventListener('contextmenu', (e) => { if (edit) e.preventDefault(); });
  list.addEventListener('dragstart', (e) => e.preventDefault());
  const draw = (id) => {
    $('h1', v).textContent = edit ? 'Gérer les profils' : 'Qui regarde ?';
    manage.textContent = edit ? 'Terminé' : 'Gérer les profils';
    v.classList.toggle('edit', edit);
    list.innerHTML = '';
    let at = null;
    profiles().forEach((p) => {
      const b = h(`<button data-f class="who-p" aria-label="${edit ? 'Modifier ' : ''}${esc(p.name)}"><i class="who-f" style="${look(tintOf(p), p.a)}">${mark(p.a)}<em>${PEN}</em></i><span>${esc(p.name)}</span></button>`);
      b.onclick = () => (Date.now() < quiet ? 0 : moving ? (place(slots().indexOf(b)), settle(true)) : edit ? editDlg(p, b, redraw, () => {
        if (!done && p.id === currentProfile().id) return remove(p);
        dropProfile(p); redraw();
      }, 0, 0, false, () => grab(slots().filter((x) => x._id === p.id)[0])) : enter(p, b));
      dragOn(b);
      b._tint = tintOf(p); b._id = p.id;
      if (p.a && !avatarUrl(p.a)) avatarLoad(p.a).then((u) => { if (u) { const f = b.querySelector('.who-f'); f.style.cssText = look(tintOf(p), p.a); const i = f.querySelector('img'); if (i) i.remove(); keep(); } });
      list.appendChild(b);
      if (p.id === (id || currentProfile().id)) at = b;
    });
    const add = h(`<button data-f class="who-p"><i class="who-f add">${PLUS}</i><span>Ajouter</span></button>`);
    // Nouveau : l'image d'abord (Passer = potimarron), puis le prénom, et on entre.
    add.onclick = () => !moving && pickAvatar(null, freeTint(), add, (a, c) => editDlg(null, add, (p) => { redraw(p); if (!edit) enter(p, list.querySelector('.who-p.focus')); }, null, a, c));
    list.appendChild(add);
    v.classList.toggle('m2', list.children.length > 5);
    return at || list.firstChild;
  };
  // Après un changement : mêmes places, sans rejouer l'apparition.
  const redraw = (p) => {
    list.classList.add('still');
    focus(draw(p && p.id), false);
    if (!done && p) changed(p); else keep();
  };
  const setEdit = (on) => { edit = on; list.classList.add('still'); draw(); };
  manage.onclick = () => { if (moving) return settle(true); setEdit(!edit); focus(edit ? list.firstChild : manage, false); };
  v._back = () => { if (going) return; if (moving) { if (!moving.held) settle(false); return; } if (edit) { setEdit(false); focus(manage, false); return; } if (done) return 'exit'; close(); };
  const first = draw();
  app.appendChild(v);
  focus(first, false);
  if (fresh) { const p = currentProfile(); editDlg(p, first, () => { redraw(currentProfile()); enter(currentProfile(), list.querySelector('.who-p.focus')); }, null, '', 0, true); }
  // Profils ajoutés, modifiés ou supprimés sur un autre appareil : la liste suit, sans gêner un choix ou une fiche en cours.
  v._fresh = () => {
    if (going || moving || document.querySelector('.modal.pickopt')) return;
    const c = current(), at = [...list.children].indexOf(c), id = c && c._id;
    list.classList.add('still');
    const d = draw(id);
    if (at >= 0) focus([...list.children].filter((x) => id && x._id === id)[0] || (c.classList.contains('who-p') && !id ? list.lastChild : d), false);
  };
  return v;
}
export const whoView = (done, fresh) => { app.innerHTML = ''; const v = whoScreen(done, null, fresh); syncList(S.acct, () => v.isConnected && !v.classList.contains('going')); };
// Liste reçue d'un autre appareil. `gone` : le profil ouvert n'existe plus (ou l'abonnement a changé), on repart sur « Qui regarde ? ».
export function profilesFresh(gone) {
  if (gone) { syncStop(); const a = S.acct; return syncList(a, () => true).then(() => { askWho(); location.reload(); }); }
  const w = $('.modal.who', app); if (w) w._fresh();
  keep(); mePaint();
}
export const profilesView = (from) => whoScreen(null, from && from.nodeType ? from : current());

// Nouveau profil (`p` vide) ou modification : couleur, prénom, suppression.
function editDlg(p, from, ok, drop, pic0, tint0, fresh, move) {
  let tint = p ? tintOf(p) : tint0, pic = p ? p.a || '' : pic0, name = p && !fresh ? p.name : ''; // `fresh` : premier profil d'un foyer neuf, sans prénom encore
  const field = isTv ? '<button data-f class="fld act"><span class="ft"></span></button>'
    : `<input data-f class="cp-q" maxlength="30" placeholder="Prénom" aria-label="Prénom" autocapitalize="words" autocorrect="off" spellcheck="false" autocomplete="off" enterkeyhint="done" value="${esc(name)}">`;
  const m = h(`<div class="modal pickopt pop whoed${isTv ? ' tvl' : ''}" role="dialog" aria-label="${p ? 'Modifier le profil' : 'Nouveau profil'}"><div class="cp-in"><button data-f class="btn d-close" aria-label="Fermer">✕</button><div class="lc-form"><button data-f class="who-pick" aria-label="Choisir une image"><i class="who-f"></i><em>${PEN}</em></button>${field}<p class="meta cf-t" role="alert"></p><div class="cf-b"><button data-f class="btn cf-ok">${p ? 'Enregistrer' : 'Ajouter'}</button></div>${move && canDrop() ? '<button data-f class="btn ed-mv">Changer l’ordre</button>' : ''}${p && canDrop() ? '<button data-f class="btn ed-del">Supprimer</button>' : ''}</div>${isTv ? '<div class="lc-kb"></div>' : ''}</div></div>`);
  const face = $('.who-f', m), input = $('input', m), fld = $('.fld', m), save = $('.cf-ok', m);
  const paint = () => {
    face.style.cssText = look(tint, pic); face.innerHTML = mark(pic);
    if (fld) { $('.ft', fld).textContent = name || 'Prénom'; fld.classList.toggle('ph', !name); }
  };
  const set = (t) => { name = t.slice(0, 30); $('.cf-t', m).textContent = ''; paint(); };
  m._close = () => { m.remove(); if (from.isConnected) focus(from, false); };
  const submit = () => {
    const e = nameError(name, p);
    if (e) { $('.cf-t', m).textContent = e; if (!isTv) focus(input, false); return; }
    m.remove();
    if (p) { renameProfile(p, name, tint, pic); ok(p); } else ok(addProfile(name, tint, pic));
  };
  $('.who-pick', m).onclick = () => pickAvatar(pic, tint, $('.who-pick', m), (a, c) => { pic = a; tint = c; paint(); });
  save.onclick = submit;
  $('.d-close', m).onclick = m._close;
  if (input) {
    input.addEventListener('input', () => set(input.value));
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); submit(); } });
  } else tvKeys(m, fld, save, () => name, set);
  const mv = $('.ed-mv', m);
  if (mv) mv.onclick = () => { m.remove(); move(); };
  const del = $('.ed-del', m);
  if (del) del.onclick = () => confirmPop(`Supprimer « ${p.name} » ?`, syncActive(S.acct) ? 'Sa reprise et ses favoris seront effacés sur tous tes appareils.' : 'Sa reprise et ses favoris seront effacés de cet appareil.', 'Supprimer', () => { m.remove(); drop(); });
  paint();
  app.appendChild(m);
  outsideClose(m);
  // Nouveau : on écrit tout de suite. Modification : pas de clavier ouvert d'office au doigt.
  const touch = document.documentElement.classList.contains('touch');
  const write = !p || fresh;
  focus(isTv ? (write ? $('.key', m) : fld) : !write && touch ? save : input, false);
  if (input && (write || !touch)) input.select();
}

// Choix de l'image : plein écran. `now` : image portée, '' = potimarron, null = nouveau profil (bouton Passer). D'abord le potimarron, image de départ, en six couleurs, et les images génériques, puis une rangée par licence.
function pickAvatar(now, tint, from, ok) {
  const m = h(`<div class="modal pickopt avp${isTv ? " avp-tv" : ""} scroll-y"><div class="avp-in"><div class="avp-h"><h1>Choisir une image</h1>${now == null ? '<button data-f class="btn avp-skip">Passer</button>' : ''}<button data-f class="btn d-close" aria-label="Fermer">✕</button></div><div class="rows"></div></div></div>`);
  const rows = $('.rows', m), wait = [], later = new Map();
  let at = null;
  m._close = () => { m.remove(); if (from.isConnected) focus(from, false); };
  // La fenêtre se ferme d'abord : la suite (le prénom) s'ouvre par-dessus l'écran et garde la sélection.
  const done = (a, c) => { m._close(); ok(a, c); };
  // Image impossible à charger (hors ligne) : sa case disparaît, et sa rangée une fois vide.
  const gone = (b) => { const r = b.closest('.row'), had = current() === b; b.remove(); if (!r.querySelector('.av')) { r.remove(); look(); } if (had && m.isConnected) focus($('.av', m), false); };
  const row = (name) => { const r = h(`<div class="row"><h2>${esc(name)}</h2><div class="row-scroll"></div></div>`); rows.appendChild(r); return $('.row-scroll', r); };
  const cell = (line, on, label, css, html, pick) => {
    const b = h(`<button data-f class="av${on ? ' on' : ''}" aria-label="${esc(label)}"><i class="who-f" style="${css}">${html}</i></button>`);
    b.onclick = pick;
    line.appendChild(b);
    if (on) at = b;
    return b.firstChild;
  };
  const first = row('Potimarron');
  TINTS.forEach((t, i) => cell(first, now === '' && i === tint, 'Potimarron ' + (i + 1), glass(i), MARK, () => done('', i)));
  GENERIC.forEach((g) => { const line = row(g.name); g.list.forEach((x) => cell(line, x.id === now, x.name, `background-image:url(${avatarUrl(x.id)})`, '', () => done(x.id, x.c))); });
  AVATARS.forEach((g) => {
    const line = row(g.name), t = line.parentNode.firstChild;
    t.className = 'av-t'; t.setAttribute('aria-label', g.name); t.textContent = '';
    const mine = [];
    later.set(line.parentNode, () => { wait.push(...mine); for (let i = 0; i < 4; i++) next(); logoLoad(g).then((u) => { if (u) t.innerHTML = `<img src="${u}" alt="" style="height:${g.logo[1]}rem">`; else t.textContent = g.name; }); });
    g.list.forEach((x) => {
      const show = (f, u) => { f.style.backgroundImage = `url(${u})`; f.classList.remove('sk'); };
      const f = cell(line, x.id === now, x.name, '', '', () => avatarLoad(x.id).then((u) => { if (!u || !m.isConnected) return; done(x.id, avatarTint(x.id)); }));
      const u = avatarUrl(x.id);
      if (u) show(f, u); else { f.classList.add('sk'); mine.push(() => avatarLoad(x.id).then((v) => { if (v) show(f, v); else gone(f.parentNode); })); }
    });
  });
  // Chaque rangée se charge en approchant de l'écran, quatre images à la fois ; rien de plus une fois la fenêtre fermée.
  let busy = 0;
  const next = () => { const t = busy < 4 && m.isConnected && wait.shift(); if (t) { busy++; t().then(() => { busy--; next(); }); } };
  const look = () => later.forEach((go, r) => { const q = r.getBoundingClientRect(); if (!r.isConnected || (q.top < innerHeight * 1.6 && q.bottom > -innerHeight * 0.6)) { later.delete(r); if (r.isConnected) go(); } });
  m.addEventListener('scroll', look, { passive: true });
  $('.d-close', m).onclick = m._close;
  if (now == null) $('.avp-skip', m).onclick = () => done('', tint);
  app.appendChild(m);
  focus(at || $('.av', m), false);
  look();
}

// Télévision : clavier intégré (celui d'Android cacherait la fenêtre). Majuscule d'office au début de chaque mot.
export function tvKeys(m, fld, save, get, set) {
  const kb = $('.lc-kb', m), caps = [];
  let shift = false;
  const auto = () => { const t = get(); setShift(!t || /[ -]$/.test(t)); };
  const key = (label, cls, fn, w) => { const b = h(`<button data-f class="key ${cls}"${w ? ` style="flex-grow:${w}"` : ''}>${label}</button>`); b.onclick = fn; kb.appendChild(b); return b; };
  const add = (c) => { set(get() + c); auto(); };
  ['azertyuiop', 'qsdfghjklm', 'wxcvbnéèç-', '1234567890'].forEach((row) => [...row].forEach((c) => { caps.push([key(c, '', () => add(shift ? c.toUpperCase() : c)), c]); }));
  const sh = key('Maj', 'fn', () => setShift(!shift), 2);
  const setShift = (on) => { shift = on; sh.classList.toggle('on', on); caps.forEach(([b, c]) => { b.textContent = on ? c.toUpperCase() : c; }); };
  const del = () => { set(get().slice(0, -1)); auto(); };
  key('Espace', 'fn', () => { if (get() && !/ $/.test(get())) add(' '); }, 4);
  key('⌫', 'fn', del, 2);
  key('OK', 'fn', () => focus(save), 2);
  fld.onclick = () => focus($('.key', kb));
  // Clavier physique branché à la télé.
  m.addEventListener('keydown', (e) => {
    if (e.key === 'Backspace' && get()) del();
    else if (e.key && e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey && (e.key !== ' ' || get())) add(e.key);
    else return;
    e.preventDefault(); e.stopPropagation();
  });
  auto();
}
