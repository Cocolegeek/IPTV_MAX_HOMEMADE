// « Qui regarde ? » : choisir, ajouter et modifier un profil. À l'ouverture dès qu'il y a deux profils, et depuis Réglages › Compte › Profils.
import { profiles, currentProfile, isMain, nameError, addProfile, renameProfile, useProfile, dropProfile, tintOf, freeTint } from './profiles.js';
import { syncStart, syncStop } from './sync.js';
import { focus, current } from './nav.js';
import { isTv } from './native.js';
import { S } from './state.js';
import { $, h, esc } from './dom.js';
import { app } from './app.js';
import { outsideClose, confirmPop } from './ui.js';

const TINTS = ['232,89,12', '28,126,214', '47,158,68', '174,62,201', '194,37,92', '12,133,153'];
const glass = (c) => `background-image:linear-gradient(150deg,rgba(${TINTS[c]},.95),rgba(${TINTS[c]},.42))`;
const initial = (n) => esc((n.trim().charAt(0) || '').toUpperCase());
const PEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
// Choisi une fois par ouverture : ni la page rechargée ni le retour dans l'application ne redemandent.
const asked = { get: () => { try { return sessionStorage.getItem('who'); } catch { return '1'; } }, set: () => { try { sessionStorage.setItem('who', '1'); } catch { /* sans stockage de session */ } } };
export const mustChoose = () => profiles().length > 1 && !asked.get();

// `done` : au démarrage, lance l'application avec le profil choisi. Sans lui (Réglages), un autre profil recharge la page.
function whoScreen(done, from) {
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
    going = true; asked.set();
    const go = () => { if (done) { useProfile(p); v.remove(); done(); } else { syncStop(); useProfile(p); location.reload(); } };
    if (!b || document.documentElement.classList.contains('low')) return go();
    // Le portrait choisi vient au centre et grandit, le reste s'efface, puis l'application s'ouvre.
    light(tintOf(p));
    const f = b.querySelector('.who-f'), k = f.getBoundingClientRect();
    b.classList.add('go'); v.classList.add('going');
    f.style.transform = `translate(${Math.round(innerWidth / 2 - k.left - k.width / 2)}px,${Math.round(innerHeight / 2 - k.top - k.height / 2)}px) scale(1.45)`;
    setTimeout(() => v.classList.add('gone'), 420);
    setTimeout(go, 640);
  };
  const close = () => {
    v.remove();
    if (!from || !from.isConnected) return;
    const b = from.querySelector('b'); if (b) b.textContent = currentProfile().name;
    focus(from, false);
  };
  const draw = (id) => {
    $('h1', v).textContent = edit ? 'Gérer les profils' : 'Qui regarde ?';
    manage.textContent = edit ? 'Terminé' : 'Gérer les profils';
    v.classList.toggle('edit', edit);
    list.innerHTML = '';
    let at = null;
    profiles().forEach((p) => {
      const b = h(`<button data-f class="who-p" aria-label="${edit ? 'Modifier ' : ''}${esc(p.name)}"><i class="who-f" style="${glass(tintOf(p))}">${initial(p.name)}<em>${PEN}</em></i><span>${esc(p.name)}</span></button>`);
      b.onclick = () => (edit ? editDlg(p, b, redraw, () => {
        // Le profil ouvert disparaît : depuis les Réglages, l'application repart sur le profil d'origine.
        const open = p.id === currentProfile().id;
        if (open) syncStop();
        dropProfile(p);
        if (open && !done) { asked.set(); location.reload(); } else redraw();
      }) : enter(p, b));
      b._tint = tintOf(p);
      list.appendChild(b);
      if (p.id === (id || currentProfile().id)) at = b;
    });
    const add = h(`<button data-f class="who-p"><i class="who-f add">${PLUS}</i><span>Ajouter</span></button>`);
    add.onclick = () => editDlg(null, add, (p) => { redraw(p); if (!edit) enter(p, list.querySelector('.who-p.focus')); });
    list.appendChild(add);
    return at || list.firstChild;
  };
  // Après un changement : mêmes places, sans rejouer l'apparition.
  const redraw = (p) => {
    list.classList.add('still');
    focus(draw(p && p.id), false);
    if (!done && p && p.id === currentProfile().id) syncStart(S.acct); // le nom fait partie de la clé de synchronisation
  };
  const setEdit = (on) => { edit = on; list.classList.add('still'); draw(); };
  manage.onclick = () => { setEdit(!edit); focus(edit ? list.firstChild : manage, false); };
  v._back = () => { if (going) return; if (edit) { setEdit(false); focus(manage, false); return; } if (done) return 'exit'; close(); };
  const first = draw();
  app.appendChild(v);
  focus(first, false);
}
export const whoView = (done) => { app.innerHTML = ''; whoScreen(done); };
export const profilesView = (from) => whoScreen(null, from && from.nodeType ? from : current());

// Nouveau profil (`p` vide) ou modification : couleur, prénom, suppression.
function editDlg(p, from, ok, drop) {
  let tint = p ? tintOf(p) : freeTint(), name = p ? p.name : '';
  const swatches = TINTS.map((t, i) => `<button data-f type="button" style="background-color:rgb(${t})" aria-label="Couleur ${i + 1}"></button>`).join('');
  const field = isTv ? '<button data-f class="fld act"><span class="ft"></span></button>'
    : `<input data-f class="cp-q" maxlength="30" placeholder="Prénom" aria-label="Prénom" autocapitalize="words" autocorrect="off" spellcheck="false" autocomplete="off" enterkeyhint="done" value="${esc(name)}">`;
  const m = h(`<div class="modal pickopt pop whoed${isTv ? ' tvl' : ''}" role="dialog" aria-label="${p ? 'Modifier le profil' : 'Nouveau profil'}"><div class="cp-in"><button data-f class="btn d-close" aria-label="Fermer">✕</button><div class="lc-form"><i class="who-f"></i><div class="who-c">${swatches}</div>${field}<p class="meta cf-t" role="alert"></p><div class="cf-b"><button data-f class="btn cf-ok">${p ? 'Enregistrer' : 'Ajouter'}</button></div>${p && !isMain(p) ? '<button data-f class="btn ed-del">Supprimer</button>' : ''}</div>${isTv ? '<div class="lc-kb"></div>' : ''}</div></div>`);
  const face = $('.who-f', m), input = $('input', m), fld = $('.fld', m), dots = [...m.querySelectorAll('.who-c button')], save = $('.cf-ok', m);
  const paint = () => {
    face.style.cssText = glass(tint); face.innerHTML = initial(name);
    dots.forEach((b, i) => { b.classList.toggle('on', i === tint); b.setAttribute('aria-pressed', String(i === tint)); });
    if (fld) { $('.ft', fld).textContent = name || 'Prénom'; fld.classList.toggle('ph', !name); }
  };
  const set = (t) => { name = t.slice(0, 30); $('.cf-t', m).textContent = ''; paint(); };
  m._close = () => { m.remove(); if (from.isConnected) focus(from, false); };
  const submit = () => {
    const e = nameError(name, p);
    if (e) { $('.cf-t', m).textContent = e; if (!isTv) focus(input, false); return; }
    m.remove();
    if (p) { renameProfile(p, name, tint); ok(p); } else ok(addProfile(name, tint));
  };
  dots.forEach((b, i) => { b.onclick = () => { tint = i; paint(); }; });
  save.onclick = submit;
  $('.d-close', m).onclick = m._close;
  if (input) {
    input.addEventListener('input', () => set(input.value));
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); submit(); } });
  } else tvKeys(m, fld, save, () => name, set);
  const del = $('.ed-del', m);
  if (del) del.onclick = () => confirmPop(`Supprimer « ${p.name} » ?`, 'Sa reprise et ses favoris seront effacés de cet appareil.', 'Supprimer', () => { m.remove(); drop(); });
  paint();
  app.appendChild(m);
  outsideClose(m);
  // Nouveau : on écrit tout de suite. Modification : pas de clavier ouvert d'office au doigt.
  const touch = document.documentElement.classList.contains('touch');
  focus(isTv ? (p ? fld : $('.key', m)) : p && touch ? save : input, false);
  if (input && !(p && touch)) input.select();
}

// Télévision : clavier intégré (celui d'Android cacherait la fenêtre). Majuscule d'office au début de chaque mot.
function tvKeys(m, fld, save, get, set) {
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
