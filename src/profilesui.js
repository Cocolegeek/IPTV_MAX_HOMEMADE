// « Qui regarde ? » à l'ouverture (dès qu'il y a deux profils) et fenêtre « Profils » des Réglages.
import { profiles, currentProfile, isMain, nameError, addProfile, renameProfile, useProfile, dropProfile } from './profiles.js';
import { syncStop } from './sync.js';
import { focus, current } from './nav.js';
import { $, h, esc } from './dom.js';
import { app } from './app.js';
import { outsideClose, confirmPop } from './ui.js';

const TINTS = ['#e8590c', '#1c7ed6', '#2f9e44', '#ae3ec9', '#c2255c', '#0c8599'];
const face = (p, i) => `<i class="who-f" style="background:${TINTS[i % TINTS.length]}">${esc(p.name.charAt(0).toUpperCase())}</i>`;
// Choisi une fois par ouverture : ni la page rechargée ni le retour dans l'application ne redemandent.
const asked = { get: () => { try { return sessionStorage.getItem('who'); } catch { return '1'; } }, set: () => { try { sessionStorage.setItem('who', '1'); } catch { /* sans stockage de session */ } } };
export const mustChoose = () => profiles().length > 1 && !asked.get();
const reopen = (p) => { syncStop(); useProfile(p); asked.set(); location.reload(); };

export function whoView(done) {
  const cur = currentProfile();
  const v = h('<div class="view who"><h1>Qui regarde ?</h1><div class="who-l"></div></div>');
  let first = null;
  profiles().forEach((p, i) => {
    const b = h(`<button data-f class="who-p">${face(p, i)}<span>${esc(p.name)}</span></button>`);
    b.onclick = () => { useProfile(p); asked.set(); done(); };
    $('.who-l', v).appendChild(b);
    if (p.id === cur.id) first = b;
  });
  app.innerHTML = '';
  app.appendChild(v);
  focus(first, false);
}

function nameDlg(title, value, self, from, ok) {
  const m = h(`<div class="modal pickopt pop"><div class="cp-in"><div class="cp-head"><h2>${title}</h2><button data-f class="btn d-close" aria-label="Fermer">✕</button></div><input data-f class="cp-q" maxlength="30" placeholder="Prénom" aria-label="Prénom" autocapitalize="words" autocorrect="off" spellcheck="false" autocomplete="off" value="${esc(value)}"><p class="meta cf-t" role="alert"></p><div class="cf-b"><button data-f class="btn cf-ok">Enregistrer</button></div></div></div>`);
  const input = $('input', m);
  m._close = () => { m.remove(); if (from && from.isConnected) focus(from); };
  const save = () => { const e = nameError(input.value, self); if (e) { $('.cf-t', m).textContent = e; return; } m._close(); ok(input.value); };
  $('.cf-ok', m).onclick = save;
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') save(); });
  $('.d-close', m).onclick = m._close;
  app.appendChild(m);
  outsideClose(m);
  focus(input, false);
}

export function profilesView(from) {
  const cur = currentProfile(), last = from || current();
  const m = h('<div class="modal pickopt pop"><div class="cp-in"><div class="cp-head"><h2>Profils</h2><button data-f class="btn d-close" aria-label="Fermer">✕</button></div><div class="cp-list scroll-y"></div></div></div>');
  const list = $('.cp-list', m);
  m._close = () => { m.remove(); if (last && last.isConnected) focus(last); };
  const leave = (fn) => () => { m.remove(); fn(); };
  profiles().forEach((p, i) => {
    const on = p.id === cur.id;
    const b = h(`<button data-f class="opt choice${on ? ' on' : ''}" role="radio" aria-checked="${on}"><span class="who-n">${face(p, i)}${esc(p.name)}</span><i class="tick"></i></button>`);
    b.onclick = () => (on ? m._close() : reopen(p));
    list.appendChild(b);
  });
  const row = (label, fn, cls) => { const b = h(`<button data-f class="opt ${cls || ''}"><span>${label}</span></button>`); b.onclick = leave(fn); list.appendChild(b); };
  row('Ajouter un profil', () => nameDlg('Nouveau profil', '', null, last, (n) => reopen(addProfile(n))));
  row('Renommer « ' + esc(cur.name) + ' »', () => nameDlg('Renommer', cur.name, cur, last, (n) => { renameProfile(cur, n); const b = last && last.querySelector('b'); if (b) b.textContent = currentProfile().name; }));
  if (!isMain(cur)) row('Supprimer « ' + esc(cur.name) + ' »', () => confirmPop('Supprimer ce profil ?', 'Sa reprise et ses favoris seront effacés de cet appareil.', 'Supprimer', () => { syncStop(); dropProfile(); asked.set(); location.reload(); }), 'danger');
  $('.d-close', m).onclick = m._close;
  app.appendChild(m);
  outsideClose(m);
  focus($('.choice.on', list), false);
}
