// Petites fenêtres communes : confirmation, fermeture au clic extérieur, message bref.
import { focus, current } from './nav.js';
import { $, h, esc } from './dom.js';
import { S } from './state.js';
import { app } from './app.js';

// Un clic à côté d'une petite fenêtre (sur le fond assombri) la referme.
// Petite fenêtre de confirmation : « Annuler » est sélectionné d'office (un OK distrait ne déconnecte pas), Retour ou un clic à côté annule.
export function confirmPop(title, text, okLabel, onOk, focusOk, noLabel) {
  const m = h(`<div class="modal confirm pop"><div class="cp-in"><div class="cp-head"><h2>${esc(title)}</h2></div><p class="meta cf-t">${esc(text)}</p><div class="cf-b"><button data-f class="btn cf-no">${noLabel || 'Annuler'}</button><button data-f class="btn cf-ok">${esc(okLabel)}</button></div></div></div>`);
  const last = current();
  app.appendChild(m);
  m._close = () => { m.remove(); if (last && last.isConnected) focus(last); };
  $('.cf-no', m).onclick = m._close;
  $('.cf-ok', m).onclick = () => { m.remove(); if (last && last.isConnected) focus(last, false); onOk(); };
  outsideClose(m);
  focus($(focusOk ? '.cf-ok' : '.cf-no', m), false);
}
export const outsideClose = (m) => m.addEventListener('click', (e) => { if (e.target === m && m._close) m._close(); });
export function toast(msg, ms) {
  let t = $('.toast');
  if (!t) { t = h('<div class="toast" role="status"></div>'); app.appendChild(t); }
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(S.toastT);
  S.toastT = setTimeout(() => t.classList.remove('on'), ms || 1800);
}
