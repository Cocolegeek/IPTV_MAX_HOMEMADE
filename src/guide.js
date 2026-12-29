// Guide des programmes d'une chaîne : le programme en cours et les suivants.
// Ouvert par clic droit, appui long (téléphone) ou touche Menu / Info de la télécommande sur une chaîne ; OK et toucher gardent leur effet (lire la chaîne).
import * as epg from './epg.js';
import { $, h, esc } from './dom.js';
import { focus, current } from './nav.js';
import { hm } from './format.js';
import { outsideClose } from './ui.js';
import { open, sameCard } from './detailui.js';
import { likeButton, titleOf2 } from './rows.js';
import { epgAlts } from './livetv.js';

const minutes = (a, b) => { const m = Math.round((b - a) / 60); return m >= 60 ? Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + String(m % 60).padStart(2, '0') : '') : m + ' min'; };

export async function guideList(it) {
  let list = await epg.get(it.id, 4);
  // Pas de guide pour cette version (4K, HDR…) : celui d'une autre version de la même chaîne.
  if (!list || !list.length) for (const id of epgAlts(it)) { list = await epg.get(id, 4); if (list && list.length) break; }
  return (list || []).slice(0, 8);
}
export function guideMenu(c) {
  const it = c._item;
  const m = h(`<div class="modal pickopt pop guide"><div class="cp-in"><div class="cp-head"><h2>${esc(titleOf2(it))}</h2><button data-f class="btn d-close" aria-label="Fermer">✕</button></div><div class="cp-list scroll-y"><div class="sk-list" aria-label="Chargement du programme"><div class="sk-row"><i class="sk"></i><i class="sk"></i></div><div class="sk-row"><i class="sk"></i><i class="sk"></i></div><div class="sk-row"><i class="sk"></i><i class="sk"></i></div></div></div></div></div>`);
  $('.cp-head', m).insertBefore(likeButton(it), $('.d-close', m));
  const list = $('.cp-list', m), last = c;
  m._close = () => { m.remove(); const t = sameCard(last); if (t) focus(t); }; // la liste a pu être refaite (favori ajouté ou retiré)
  document.querySelector('#app').appendChild(m);
  $('.d-close', m).onclick = m._close;
  outsideClose(m);
  focus($('.like', m));
  guideList(it).then((rows) => {
    if (!m.isConnected) return;
    list.innerHTML = '';
    const kept = current(); // le cœur ou la croix déjà choisis à la télécommande gardent la sélection
    if (!rows.length) { list.appendChild(h('<div class="cap">Aucun programme disponible pour cette chaîne.</div>')); return; }
    const now = Date.now() / 1000;
    let first = null;
    rows.forEach((e) => {
      const live = e.start <= now && e.end > now;
      const sub = (live ? 'En cours · jusqu’à ' + hm(e.end) : hm(e.start) + ' – ' + hm(e.end)) + ' · ' + minutes(e.start, e.end);
      const d = e.desc ? '<small>' + esc(e.desc.length > 140 ? e.desc.slice(0, 137) + '…' : e.desc) + '</small>' : '';
      const b = h(`<button data-f class="opt"><span>${esc(e.title)}<small>${sub}</small>${d}</span></button>`);
      b.onclick = () => { m.remove(); open(it); }; // lire la chaîne (seul le direct est lisible)
      list.appendChild(b);
      if (!first) first = b;
    });
    if (!kept || !m.contains(kept)) focus(first);
  });
}
