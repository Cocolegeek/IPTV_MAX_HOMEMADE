// Panneaux du lecteur : langues, épisodes, réglages, qualité, épisode suivant, affichage de l’heure.
import { focus } from './nav.js';
import { $, h, esc } from './dom.js';
import { fmt } from './format.js';
import { skGet, learnSkip, introDue, INTRO, exactDue } from './skip.js';
import { marksOf, usable } from './introdb.js';
import { S } from './state.js';
import { epPct, epResume } from './library.js';
import { epBar } from './rows.js';
import { episodeStills, episodePlots } from './tmdb.js';
import { touchUi, tchSync } from './touchui.js';
import { titleOf, channelTitle, rememberQ, chosen, saveProgress, startItem, go, goTo } from './playback.js';

// « +0,5 s », « −1 s » : décalage des sous-titres.
export const delayLabel = (d) => (d ? (d > 0 ? '+' : '−') + String(Math.abs(d)).replace('.', ',') + ' s' : '0 s');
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
    if (tr.subs.length && s >= 0) {
      const d = h(`<div class="lg-delay"><span>Décalage</span><button aria-label="Sous-titres plus tôt">−</button><b>${delayLabel(S.P.subDelay())}</b><button aria-label="Sous-titres plus tard">+</button></div>`);
      d.querySelectorAll('button').forEach((b, i) => { b.onclick = () => { $('b', d).textContent = delayLabel(S.P.subDelay(S.P.subDelay() + (i ? 0.5 : -0.5))); }; });
      ls.appendChild(d);
    }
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
  const live = S.queue[S.qi].type === 'live';
  const p = h(`<div class="modal panel"><h2>${live ? 'Chaînes' : 'Épisodes'}</h2><div class="opts"></div></div>`);
  const box = $('.opts', p);
  // Chaînes : cent de chaque côté de celle qui est ouverte suffisent (une liste complète en compte des milliers).
  const pics = [], bare = [], vid = $('video', S.pv);
  S.queue.forEach((e, n) => {
    if (live && Math.abs(n - S.qi) > 100) return;
    if (e.type === 'ep') {
      // Épisode : grande vignette (fondu à l'apparition), titre et résumé court.
      const b = h(`<button data-f class="opt choice epr${n === S.qi ? ' on' : ''}" role="radio"><span class="eth2"><i class="shade"></i><em>${esc(e.num)}</em>${epBar(n === S.qi && vid && vid.duration ? Math.round((vid.currentTime / vid.duration) * 100) : epPct(e.parent, e.season, e.num))}</span><span class="ept"><b>${esc(e.ept || 'Épisode ' + e.num)}</b><small>${n === S.qi ? 'En cours · ' : ''}Saison ${esc(e.season)} · Épisode ${esc(e.num)}</small>${e.plot ? `<span class="epp">${esc(String(e.plot).slice(0, 180))}</span>` : ''}</span><i class="tick"></i></button>`);
      const th = $('.eth2', b);
      const set = (u) => { const im = new Image(); im.onload = () => { th.style.backgroundImage = `url("${u.replace(/"/g, '%22')}")`; th.classList.add('on'); }; im.src = u; };
      if (e.img) set(e.img); else pics.push([e, set]);
      b.onclick = () => { p.remove(); if (n !== S.qi) goTo(n, epResume(e.parent, e.season, e.num)); };
      box.appendChild(b);
      if (!e.plot) bare.push([e, $('.ept', b)]);
      return;
    }
    const b = h(`<button data-f class="opt choice${n === S.qi ? ' on' : ''}" role="radio"><span>${esc(live ? channelTitle(S.queue, n) : titleOf(e))}</span><i class="tick"></i></button>`);
    b.onclick = () => { p.remove(); if (n !== S.qi || !live) goTo(n); };
    box.appendChild(b);
  });
  if (S.queue[S.qi].type === 'ep') p.classList.add('eps');
  if (pics.length) {
    const cur = S.queue[S.qi];
    episodeStills(cur.parent, cur.season).then((st) => { if (st) pics.forEach(([e, set]) => { if (e.season === cur.season && st[e.num]) set(st[e.num]); }); }).catch(() => {});
  }
  // Résumé absent chez le fournisseur : celui de TMDB / TVmaze (déjà chargé pour la fiche, sinon une seule demande par saison).
  if (bare.length) {
    const cur = S.queue[S.qi];
    episodePlots(cur.parent, cur.season).then((pl) => { if (pl) bare.forEach(([e, box2]) => { const t = e.season === cur.season && pl[e.num]; if (!t || !box2.isConnected) return; e.plot = t; const d = document.createElement('span'); d.className = 'epp'; d.textContent = String(t).slice(0, 180); box2.appendChild(d); }); }).catch(() => {});
  }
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
    if (sOn >= 0) {
      box.appendChild(h(`<h3 class="pn-h">Décalage des sous-titres : ${delayLabel(S.P.subDelay())}</h3>`));
      [['Plus tôt', -0.5], ['Plus tard', 0.5]].forEach(([label, d]) => {
        const b = h(`<button data-f class="opt"><span>${label}</span></button>`);
        b.onclick = () => { S.P.subDelay(S.P.subDelay() + d); draw(true); };
        box.appendChild(b);
      });
    }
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
// Carte « Épisode suivant » dès le générique de fin (appris par série ; sinon 3 % de la durée, entre 25 et 75 s) ; la suite automatique n'a lieu qu'à la fin réelle de l'épisode.
function updateNextUp(v, it) {
  const c = $('.nextup', S.pv);
  const left = v.duration - v.currentTime;
  const mk = usable(marksOf(it), v.duration);
  const lead = mk && mk.cs ? v.duration - mk.cs : skGet(it).cr || Math.max(20, Math.min(50, Math.round(v.duration * 0.02)));
  const due = it.type !== 'live' && S.qi < S.queue.length - 1 && v.duration > 120 && left <= lead;
  if (!due) { S.npAt = -1; if (!c.classList.contains('hidden')) c.classList.add('hidden'); return; }
  // Deux pastilles discrètes (comme Netflix) : « Épisode suivant » se remplit jusqu'à la vraie fin de l'épisode ; « Voir le générique » refuse l'enchaînement.
  const manual = S.npManual === S.qi;
  c.style.setProperty('--f', manual || !S.st.autoNext ? '100%' : (Math.max(0, Math.min(1, 1 - left / lead)) * 100).toFixed(2) + '%');
  if (!manual && S.st.autoNext && !S.npRaf) { // remplissage continu, image par image (timeupdate ne tombe que 4 fois par seconde)
    const step = () => { const d = !c.classList.contains('hidden') && S.npManual !== S.qi && !v.paused; if (!d) { S.npRaf = 0; return; } c.style.setProperty('--f', (Math.max(0, Math.min(1, 1 - (v.duration - v.currentTime) / lead)) * 100).toFixed(2) + '%'); S.npRaf = requestAnimationFrame(step); };
    S.npRaf = requestAnimationFrame(step);
  }
  $('.np-skip', c).style.display = manual ? 'none' : '';
  c.classList.toggle('lift', $('.osd', S.pv).classList.contains('on'));
  c.classList.toggle('subs', [...(v.textTracks || [])].some((t) => t.mode === 'showing')); // au-dessus des sous-titres
  if (c.classList.contains('hidden')) { c.classList.remove('hidden'); }
}
// « Passer l'intro » : saute la durée connue de la série (85 s au départ). Les déplacements faits à la main juste après corrigent la durée apprise.
let intro = null; // { it, il, pos, at, own } : dernier saut (durée retenue, position suivie, heure)
export function skipIntro() {
  const v = $('video', S.pv), it = S.queue[S.qi], from = v.currentTime;
  const ex = exactDue(usable(marksOf(it), v.duration), from);
  if (ex) { $('.sk-intro', S.pv).classList.add('hidden'); v.currentTime = ex.to; return; }
  const il = skGet(it).il || INTRO, to = Math.min(from + il, v.duration - 30);
  intro = { it, il, pos: to, at: Date.now(), own: true };
  learnSkip(it, { is: from });
  $('.sk-intro', S.pv).classList.add('hidden');
  v.currentTime = to;
}
export const introReset = () => { intro = null; };
export function introSeeked() {
  const v = $('video', S.pv);
  if (!intro || intro.it !== S.queue[S.qi]) return;
  const d = v.currentTime - intro.pos;
  intro.pos = v.currentTime;
  if (intro.own) { intro.own = false; return; }
  if (Date.now() - intro.at > 12000) return;
  intro.at = Date.now(); intro.il += d; // plusieurs appuis de suite : chacun prolonge l'ajustement
  learnSkip(intro.it, { il: intro.il });
}
export function updateIntro() {
  const v = $('video', S.pv), it = S.queue[S.qi];
  if (intro && !v.seeking) intro.pos = v.currentTime;
  const ex = exactDue(usable(marksOf(it), v.duration), v.currentTime);
  if (ex) { const b = $('.sk-intro', S.pv); if (b.textContent !== ex.label) b.textContent = ex.label; b.classList.remove('hidden'); return; }
  $('.sk-intro', S.pv).textContent = 'Passer l’intro';
  const due = it.type === 'ep' && !(intro && intro.it === it) && introDue(v.currentTime, v.duration, skGet(it).is, $('.osd', S.pv).classList.contains('on'));
  const b = $('.sk-intro', S.pv); b.classList.toggle('hidden', !due); if (!due) b.classList.remove('focus');
}
export function showOsd() {
  const o = $('.osd', S.pv), x = $('.p-close', S.pv), t = $('.tch', S.pv);
  o.classList.add('on'); x.classList.add('on'); t.classList.add('on');
  { const n = $('.nextup', S.pv); if (n) n.classList.add('lift'); }
  tchSync();
  clearTimeout(S.osdT);
  S.osdT = setTimeout(() => { const v = $('video', S.pv); if (v && v.paused && !v.ended && !t.classList.contains('locked')) return; /* en pause : les commandes restent */ o.classList.remove('on'); x.classList.remove('on'); t.classList.remove('on'); const n = $('.nextup', S.pv); if (n) n.classList.remove('lift'); }, 4000);
}
export function onTime() {
  const v = $('video', S.pv), it = S.queue[S.qi];
  if (it.type === 'live' || !v.duration) return;
  $('.bar-fill', S.pv).style.width = (v.currentTime / v.duration) * 100 + '%';
  $('.osd-time', S.pv).textContent = `${fmt(v.currentTime)} / ${fmt(v.duration)}`;
  tchSync();
  updateNextUp(v, it);
  updateIntro();
  const now = Date.now();
  if (now - S.saveT > 10000) {
    S.saveT = now;
    saveProgress(it, v.currentTime, v.duration, S.queue[S.qi + 1], true);
  }
}
