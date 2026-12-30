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
  const list = $('.cp-list', m), last = c, row = c.closest('.row'), id = row && ['liked', 'recent', 'top'].find((x) => row.classList.contains(x)), at = row ? [...c.parentNode.children].indexOf(c) : -1;
  // La liste a pu être refaite (favori ajouté ou retiré) : même chaîne dans la même rangée, sinon sa voisine ; la page ne bouge pas.
  m._close = () => {
    m.remove(); let t = last.isConnected ? last : null;
    if (!t && id) { const l = [...document.querySelectorAll('#main .p-live .' + id + ' [data-f]')].filter((x) => x._item); t = l.find((x) => x._item.id === it.id) || l[Math.min(at, l.length - 1)]; }
    t = t || sameCard(last); if (t) focus(t, false, document.documentElement.classList.contains('touch'));
  };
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
      if (!first || (c._p && c._p.start === e.start)) first = b;
    });
    if (!kept || !m.contains(kept) || (c._p && kept.classList.contains('like'))) focus(first); // ouvert depuis un programme du guide : c'est lui qui est choisi
  });
}
