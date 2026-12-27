// Panneaux du lecteur : langues, épisodes, réglages, qualité, épisode suivant, affichage de l’heure.
import { focus } from './nav.js';
import { $, h, esc } from './dom.js';
import { fmt } from './format.js';
import { skGet } from './skip.js';
import { S } from './state.js';
import { touchUi, tchSync } from './touchui.js';
import { titleOf, rememberQ, chosen, saveProgress, startItem, go } from './playback.js';

// Audio et sous-titres : deux colonnes, le choix ne s'applique qu'avec « Appliquer » (comme sur Netflix mobile).
export function langDialog() {
  if ($('.modal.langs', S.pv)) return;
  const tr = S.P.tracks();
  let a = tr.audio.map((x) => x.on).indexOf(true), s = tr.subs.map((x) => x.on).indexOf(true);
  if (a < 0 && tr.audio.length) a = 0;
  const m = h('<div class="modal langs"><div class="lg-cols"><div class="lg-col"><h3>Audio</h3><div class="lg-list a"></div></div><div class="lg-col"><h3>Sous-titres</h3><div class="lg-list s"></div></div></div><div class="lg-btns"><button class="lg-cancel">Annuler</button><button class="lg-ok">Appliquer</button></div></div>');
  const la = $('.lg-list.a', m), ls = $('.lg-list.s', m);
  const draw = () => {
    la.innerHTML = ''; ls.innerHTML = '';
    if (!tr.audio.length) la.appendChild(h('<p class="lg-none">Une seule piste audio sur ce flux.</p>'));
    tr.audio.forEach((x, i) => { const b = h(`<button class="lg-it${a === i ? ' on' : ''}"><i></i><span>${esc(x.name)}</span></button>`); b.onclick = () => { a = i; draw(); }; la.appendChild(b); });
    const off = h(`<button class="lg-it${s < 0 ? ' on' : ''}"><i></i><span>Désactivé</span></button>`); off.onclick = () => { s = -1; draw(); }; ls.appendChild(off);
    if (!tr.subs.length) ls.appendChild(h('<p class="lg-none">Aucun sous-titre sur ce flux.</p>'));
    tr.subs.forEach((x, i) => { const b = h(`<button class="lg-it${s === i ? ' on' : ''}"><i></i><span>${esc(x.name)}</span></button>`); b.onclick = () => { s = i; draw(); }; ls.appendChild(b); });
  };
  const close = () => { m.remove(); showOsd(); };
  // Rien à choisir : une phrase et un bouton.
  if (tr.audio.length < 2 && !tr.subs.length) {
    $('.lg-cols', m).innerHTML = '<p class="lg-none">Pas d’autre piste audio ni de sous-titres sur ce flux.</p>';
    $('.lg-cancel', m).remove();
    $('.lg-ok', m).textContent = 'Fermer';
    $('.lg-ok', m).onclick = close;
    m.addEventListener('click', (e) => { if (e.target === m) close(); });
    S.pv.appendChild(m);
    return;
  }
  draw();
  $('.lg-cancel', m).onclick = close;
  $('.lg-ok', m).onclick = () => { S.P.setTracks(a >= 0 ? a : null, s); close(); };
  m.addEventListener('click', (e) => { if (e.target === m || (e.target.classList && e.target.classList.contains('lg-cols'))) close(); }); // un clic à côté = annuler
  S.pv.appendChild(m);
}
export function episodesPanel() {
  if ($('.modal.panel', S.pv)) return;
  const p = h('<div class="modal panel"><h2>Épisodes</h2><div class="opts"></div></div>');
  const box = $('.opts', p);
  S.queue.forEach((e, n) => {
    const b = h(`<button data-f class="opt choice${n === S.qi ? ' on' : ''}" role="radio"><span>${esc(e.type === 'ep' ? `${e.num}. ${e.ept || 'Épisode ' + e.num}` : titleOf(e))}</span><i class="tick"></i></button>`);
    b.onclick = () => { p.remove(); S.qi = n; startItem(); };
    box.appendChild(b);
  });
  S.pv.appendChild(p);
  focus($('.choice.on', p) || $('.opt', p), false);
}
// Audio et sous-titres à la télécommande : liste à choisir avec OK, appliquée tout de suite (ni « Appliquer » ni « Annuler »), Retour ferme.
export function avPanel() {
  if (!S.pv || $('.modal.panel', S.pv)) return;
  const p = h('<div class="modal panel"><h2>Audio et sous-titres</h2><div class="opts"></div></div>');
  const box = $('.opts', p);
  const draw = (keep) => {
    const rows0 = [...box.querySelectorAll('.opt')];
    const idx = keep ? rows0.indexOf(box.querySelector('.opt.focus')) : -1;
    const tr = S.P.tracks();
    const aOn = tr.audio.map((x) => x.on).indexOf(true), sOn = tr.subs.map((x) => x.on).indexOf(true);
    box.innerHTML = '';
    const row = (label, on, fn) => { const b = h(`<button data-f class="opt choice${on ? ' on' : ''}" role="radio"><span>${esc(label)}</span><i class="tick"></i></button>`); b.onclick = fn; box.appendChild(b); };
    box.appendChild(h('<h3 class="pn-h">Audio</h3>'));
    if (!tr.audio.length) box.appendChild(h('<p class="pn-none">Une seule piste audio sur ce flux.</p>'));
    tr.audio.forEach((x, i) => row(x.name, i === aOn || (aOn < 0 && i === 0), () => { S.P.setTracks(x.i, sOn < 0 ? -1 : tr.subs[sOn].i); draw(true); }));
    box.appendChild(h('<h3 class="pn-h">Sous-titres</h3>'));
    row('Désactivés', sOn < 0, () => { S.P.setTracks(null, -1); draw(true); });
    if (!tr.subs.length) box.appendChild(h('<p class="pn-none">Aucun sous-titre sur ce flux.</p>'));
    tr.subs.forEach((x, i) => row(x.name, i === sOn, () => { S.P.setTracks(null, x.i); draw(true); }));
    const rows = box.querySelectorAll('.opt');
    focus((idx >= 0 && rows[idx]) || box.querySelector('.choice.on') || rows[0], false);
  };
  S.pv.appendChild(p);
  draw(false);
}
// Réglages (roue) : qualité de l'image + sous-titres activés ou non. Le choix des pistes est dans « Audio et sous-titres ».
export function settingsPanel() {
  const it = S.queue[S.qi];
  if (!it || $('.modal.panel', S.pv)) return;
  const p = h('<div class="modal panel"><h2>Réglages</h2><div class="opts"></div></div>');
  const box = $('.opts', p);
  const close = () => { p.remove(); showOsd(); };
  const cur = chosen(it);
  if (cur && it.vars && it.vars.length > 1) {
    box.appendChild(h(`<h3 class="pn-h">${it.type === 'movie' ? 'Version du film' : 'Qualité de l’image'}</h3>`));
    it.vars.forEach((v) => {
      const b = h(`<button data-f class="opt choice${v.id === cur.id ? ' on' : ''}" role="radio"><span>${esc(v.label)}${it.type === 'movie' ? '' : `<small>${v.h >= 2160 ? '2160p' : v.h + 'p'}</small>`}</span><i class="tick"></i></button>`);
      b.onclick = () => { p.remove(); if (v.id !== cur.id) { const at = it.type === 'movie' ? $('video', S.pv).currentTime : 0; rememberQ(it, v.id); startItem(at); } else showOsd(); };
      box.appendChild(b);
    });
  }
  const tr = S.P.tracks();
  if (tr.subs.length) {
    const on = tr.subs.some((x) => x.on);
    box.appendChild(h('<h3 class="pn-h">Sous-titres</h3>'));
    [[true, 'Activés'], [false, 'Désactivés']].forEach((o) => {
      const b = h(`<button data-f class="opt choice${on === o[0] ? ' on' : ''}" role="radio"><span>${o[1]}</span><i class="tick"></i></button>`);
      b.onclick = () => {
        if (o[0]) { const t = S.P.tracks(); S.P.setTracks(null, t.subs.length ? t.subs[0].i : 0); }
        else S.P.setTracks(null, -1);
        close();
      };
      box.appendChild(b);
    });
  }
  S.pv.appendChild(p);
  focus($('.choice.on', p) || $('.opt', p), false);
}
// Qualités d'une chaîne : changer de qualité = changer de flux, la chaîne reste la même.
export function qualityPanel() {
  const it = S.queue[S.qi], cur = chosen(it);
  if (!cur || $('.modal.panel', S.pv)) return;
  const p = h(`<div class="modal panel"><h2>${it.type === 'movie' ? 'Version du film' : 'Qualité de la chaîne'}</h2><div class="opts"></div></div>`);
  const box = $('.opts', p);
  it.vars.forEach((v) => {
    const b = h(`<button data-f class="opt choice${v.id === cur.id ? ' on' : ''}" role="radio"><span>${esc(v.label)}${it.type === 'movie' ? '' : `<small>${v.h >= 2160 ? '2160p' : v.h + 'p'}</small>`}</span><i class="tick"></i></button>`);
    b.onclick = () => { p.remove(); if (v.id !== cur.id) { const at = it.type === 'movie' ? $('video', S.pv).currentTime : 0; rememberQ(it, v.id); startItem(at); } };
    box.appendChild(b);
  });
  S.pv.appendChild(p);
  focus($('.choice.on', p) || $('.opt', p), false);
}
// Carte « Épisode suivant » dès le générique de fin (appris par série ; sinon 3 % de la durée, entre 25 et 75 s) ; avec l'enchaînement automatique, lecture 8 s plus tard.
function updateNextUp(v, it) {
  const c = $('.nextup', S.pv);
  const left = v.duration - v.currentTime;
  const lead = skGet(it).cr || Math.max(25, Math.min(75, Math.round(v.duration * 0.03)));
  const due = it.type !== 'live' && S.qi < S.queue.length - 1 && v.duration > 120 && left <= lead && S.npHidden !== S.qi;
  if (!due) { S.npAt = -1; if (!c.classList.contains('hidden')) c.classList.add('hidden'); return; }
  if (S.npAt < 0) S.npAt = v.currentTime;
  const wait = Math.max(0, Math.ceil(8 - (v.currentTime - S.npAt)));
  $('b', c).textContent = titleOf(S.queue[S.qi + 1]);
  $('span', c).textContent = S.st.autoNext ? 'Lecture dans ' + wait + ' s' : '';
  if (c.classList.contains('hidden')) { c.classList.remove('hidden'); }
  if (S.st.autoNext && wait === 0 && !v.paused) { S.npAt = -1; go(1); }
}
export function showOsd() {
  const o = $('.osd', S.pv), x = $('.p-close', S.pv), t = $('.tch', S.pv);
  o.classList.add('on'); x.classList.add('on'); t.classList.add('on');
  tchSync();
  clearTimeout(S.osdT);
  S.osdT = setTimeout(() => { const v = $('video', S.pv); if (touchUi() && v && v.paused && !t.classList.contains('locked')) return; o.classList.remove('on'); x.classList.remove('on'); t.classList.remove('on'); }, 4000);
}
export function onTime() {
  const v = $('video', S.pv), it = S.queue[S.qi];
  if (it.type === 'live' || !v.duration) return;
  $('.bar-fill', S.pv).style.width = (v.currentTime / v.duration) * 100 + '%';
  $('.osd-time', S.pv).textContent = `${fmt(v.currentTime)} / ${fmt(v.duration)}`;
  tchSync();
  updateNextUp(v, it);
  const now = Date.now();
  if (now - S.saveT > 10000) {
    S.saveT = now;
    saveProgress(it, v.currentTime, v.duration, S.queue[S.qi + 1], true);
  }
}
