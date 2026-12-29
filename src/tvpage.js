// Onglet TV : bannière d'ambiance (affiche du match ou programme de la chaîne sélectionnée) et matchs reliés aux chaînes du compte.
import { $, h, esc } from './dom.js';
import { S } from './state.js';
import { app } from './app.js';
import { current, focus } from './nav.js';
import { isTv } from './native.js';
import { capLive, eventInfo, passTeam } from './channels.js';
import { epgNow, pushRecent } from './livetv.js';
import { programArt } from './tmdb.js';
import { hm } from './format.js';
import { getImage } from './rows.js';
import { hash } from './heroui.js';
import { open, rowHints } from './detailui.js';
import { play, playerOpen } from './playback.js';
import { outsideClose, toast } from './ui.js';
import { loadTv } from './tvguide.js';
import { SPORTS, matches, peekMatches, loadKept, loadRuns, scanGuide, guideState, linkMatch, otherLives, tennisTies, tennisShows, isLive, isSoon, isBig, langOf, nick, nickName, US } from './sportdata.js';

import { teams, isTeam, isFav, favSports, toggleTeam, leagueTeams, LEAGUES } from './teams.js';
import { HEART } from './library.js';
import { matchInfo } from './matchinfo.js';

const two = (n) => ('0' + n).slice(-2);
// Une rencontre annoncée par le guide seul n'a pas de score ; au tennis, on compte les sets.
const scored = (m) => m.home.score !== '' || m.away.score !== '';
const total = (a, b) => (/ /.test(a.score) || / /.test(b.score) ? a.score.split(' ').filter((x, i) => +x > +(b.score.split(' ')[i] || 0) && +x > 5).length : a.score || '0');
const clock = (t) => { const d = new Date(t); return two(d.getHours()) + ':' + two(d.getMinutes()); };
const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'], MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
// Journée de télévision : un match de 1 h du matin appartient à la soirée de la veille.
const tvDay = (t) => { const d = new Date(t - 6 * 3600e3); d.setHours(0, 0, 0, 0); return d.getTime(); };
const dayName = (t) => { const k = tvDay(t), n = Math.round((k - tvDay(Date.now())) / 864e5), d = new Date(k); return n === 0 ? 'Aujourd’hui' : n === -1 ? 'Hier' : n === 1 ? 'Demain' : DAYS[d.getDay()].replace(/^./, (c) => c.toUpperCase()) + ' ' + (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MONTHS[d.getMonth()]; };
const shortDay = (t) => { const n = dayName(t); return n === 'Demain' || n === 'Hier' ? n : n === 'Aujourd’hui' ? 'Auj.' : n.slice(0, 3) + '.'; };
const night = (t) => new Date(t).getHours() < 6;
const whenOf = (m) => { const n = dayName(m.t); return night(m.t) ? (n === 'Aujourd’hui' ? 'Cette nuit' : n === 'Demain' ? 'Demain dans la nuit' : n + ', dans la nuit') : n; };
// Titre d'une partie de la liste : la nuit est nommée par ses deux jours, jamais « demain 01:00 ».
const partOf = (t) => { const n = dayName(t); if (!night(t)) return n; if (n === 'Aujourd’hui') return 'Cette nuit'; const d = new Date(tvDay(t)).getDay(); return 'Nuit de ' + DAYS[d] + ' à ' + DAYS[(d + 1) % 7]; };
const rgba = (c, a) => { const v = parseInt(c.slice(1), 16); return `rgba(${v >> 16},${(v >> 8) & 255},${v & 255},${a})`; };
// Couleurs d'équipe parfois criardes (bleu ou jaune purs) : assombries pour rester un fond.
const deep = (c, k) => { const v = parseInt(c.slice(1), 16), f = (x) => Math.round(x * k + 11 * (1 - k)); return '#' + ((1 << 24) + (f(v >> 16) << 16) + (f((v >> 8) & 255) << 8) + f(v & 255)).toString(16).slice(1); };
const url = (u) => `url("${String(u).replace(/"/g, '%22')}")`;
const busyPlaying = () => playerOpen() || S.playing || document.hidden;
// Écusson d'équipe : version pour fond sombre, sinon la normale, sinon les initiales. `px` : petite taille demandée au serveur d'images.
const sized = (u, px) => (px && u.indexOf('https://a.espncdn.com/i/') === 0 ? u.replace('https://a.espncdn.com/i/', 'https://a.espncdn.com/combiner/i?img=/i/') + '&w=' + px + '&h=' + px : u);
// Adresses des écussons d'un match, aux tailles des cartes (pour les demander d'avance).
export const crestUrls = (m) => [].concat(...[m.home, m.away].map((x) => (x.logo ? [100, 260].map((px) => sized(x.logo.replace('/500/', '/500-dark/'), px)) : [])));
function crest(el, x, px) {
  const ini = () => { el.classList.add('ini'); el.textContent = String(x.s || x.n).split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase(); };
  if (!x.logo) return ini();
  const ok = (u) => { el.style.backgroundImage = url(u); }, dark = x.logo.replace('/500/', '/500-dark/');
  getImage(sized(dark, px), ok, () => (dark === x.logo ? ini() : getImage(sized(x.logo, px), ok, ini)));
}
const inMin = (m) => { const n = Math.round((m.t - Date.now()) / 60e3); return n > 0 ? 'Dans ' + n + ' min' : 'Imminent'; };

// ---------- chaîne d'un match ----------
const chanName = (l) => { const n = l.item.name || ''; if (/league pass/i.test(n)) return 'League Pass ' + nickName(passTeam(l.item)); return capLive(l.item, ''); };
const langTag = (cc) => `<em class="lang">${esc(langOf(cc))}</em>`;
const why = (l) => (l.why === 'guide' ? 'Au programme à ' + clock(l.at) : l.why === 'equipe' ? 'Chaîne de l’équipe' : l.why === 'us' ? 'Diffuseur américain' : l.why === 'compet' ? (l.sure ? 'Au programme' : 'Affiche non précisée') : 'Détient les droits');
/** Chaîne ouverte sans demander : match en cours ou bientôt, et liaison sûre. */
const direct = (m) => ((isLive(m) || isSoon(m)) && m.links && m.links[0] && m.links[0].sure ? m.links[0] : null);
function watch(l, m) {
  const c = current(); S.retMt = c && c.classList.contains('mt') ? c : null;
  pushRecent(l.item);
  // Haut / bas dans le lecteur passe d'une chaîne du match à l'autre.
  const q = m ? m.links.filter((x) => x.sure || x === l).map((x) => x.item) : [l.item];
  play(l.item, q, Math.max(0, q.indexOf(l.item)));
}
export function openMatch(m, ask, find) {
  const d = !ask && direct(m);
  if (d) return watch(d, m);
  const ls = m.links || [], last = current(), on = isLive(m), post = m.state === 'post';
  // Équipe : grand écusson, nom, et un cœur pour la suivre (pas au tennis : ce sont des joueurs).
  const club = (x) => `<div class="mp-t"><i class="mt-tl"></i><b>${esc(x.s)}</b>${m.sport === 'tennis' ? '' : `<button data-f class="mp-h">${HEART}</button>`}</div>`;
  const mid = (on || post) && scored(m) ? `${esc(total(m.home, m.away))} – ${esc(total(m.away, m.home))}` : on ? 'Direct' : clock(m.t);
  const under = on ? '<i class="dot"></i>' + esc(m.clock || 'En direct') : post ? 'Terminé' : isSoon(m) ? inMin(m) : whenOf(m);
  const box = h(`<div class="modal pickopt pop mtpick mp"><div class="cp-in" role="dialog" aria-label="${esc(label(m))}"><button data-f class="btn d-close" aria-label="Fermer">✕</button>
    <p class="mp-c">${esc(m.comp)}</p><div class="mp-vs">${club(m.home)}<div class="mp-m"><b>${mid}</b><span>${under}</span></div>${club(m.away)}</div><div class="cp-list scroll-y"></div></div></div>`);
  const pan = $('.cp-in', box), list = $('.cp-list', box), tl = box.querySelectorAll('.mt-tl');
  pan.style.backgroundImage = tint(m); crest(tl[0], m.home, 260); crest(tl[1], m.away, 260);
  box.querySelectorAll('.mp-h').forEach((b, i) => {
    const x = i ? m.away : m.home, draw = () => { const f = isTeam(m.sport, x); b.classList.toggle('on', f); b.setAttribute('aria-pressed', f ? 'true' : 'false'); b.setAttribute('aria-label', (f ? 'Ne plus suivre ' : 'Suivre ') + x.n); };
    draw(); b.onclick = () => { toast(toggleTeam(m.sport, x) ? x.s + ' : ajouté à tes équipes' : x.s + ' : retiré de tes équipes'); draw(); };
  });
  const back = (sc) => { const x = last && last.isConnected ? last : document.querySelector('.p-live .mrow [data-f], .p-live .card'); if (x) focus(x, sc); };
  box._close = () => { box.remove(); back(); };
  const add = (html, fn, cls) => { const b = h(`<button data-f class="opt${cls || ''}">${html}</button>`); b.onclick = fn; list.appendChild(b); return b; };
  const part = (title, l) => { if (l.length && title) list.appendChild(h(`<h3 class="mtp-h">${title}</h3>`)); l.forEach((x) => { const b = add(`<i class="mt-logo"></i><span>${esc(chanName(x))}<small>${esc(why(x))}</small></span>${langTag(x.cc)}`, () => { box.remove(); back(false); watch(x, m); }); logo($('.mt-logo', b), x.item); }); };
  const shown = post ? [] : ls.slice(0, 12);
  part('', shown.filter((x) => x.sure));
  part('À confirmer', shown.filter((x) => !x.sure));
  if (find && !post) add('<span>Chercher une autre chaîne</span><b class="ml-go">›</b>', () => { box.remove(); S.findRet = last; find(US.test(m.sport) ? nick(m.home.en) : m.home.s); }, ' mp-find');
  // Infos du match, sous les chaînes : elles arrivent après, sans rien déplacer.
  matchInfo(m).then((v) => { if (v && box.isConnected) { const x = infoHtml(v); if (x) list.appendChild(h(x)); } });
  app.appendChild(box);
  $('.d-close', box).onclick = box._close; outsideClose(box);
  focus($('.opt', box) || $('.mp-h', box) || $('.d-close', box));
}
function infoHtml(v) {
  const line = (t, a, b) => `<div class="mi"><span>${a}</span><em>${t}</em><span>${b}</span></div>`, d = v.last && new Date(v.last.t);
  const dots = (l) => l.map((r) => `<i class="mi-${r}">${r}</i>`).join('');
  const rows = (v.goals ? line('Buteurs', ...v.goals.map((l) => l.map(esc).join('<br>'))) : '') + v.rows.map(([t, a, b]) => line(t, esc(a), esc(b))).join('') + (v.form ? line('Forme', dots(v.form[0]), dots(v.form[1])) : '')
    + (d ? line('Dernier face-à-face', esc(v.last.a), esc(v.last.b)).replace('</em>', `<small>${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}</small></em>`) : '');
  return rows || v.place ? `<div class="mi-in">${rows}${v.place ? `<p>${esc(v.place)}</p>` : ''}</div>` : '';
}
function logo(el, it) { if (!el) return; if (!it.icon) { el.classList.add('none'); return; } getImage(it.icon, (u) => { el.style.backgroundImage = url(u); }, () => el.classList.add('none')); }

// ---------- bannière ----------
const PIC = () => (Math.max(innerWidth, innerHeight) * (window.devicePixelRatio || 1) > 2000 ? 'original' : 'w1280');
export function tvHero(pane) {
  const amb = h('<div class="tamb" aria-hidden="true"><div class="tamb-in"></div></div>'), box = $('.tamb-in', amb);
  const el = h('<section class="lh"><div class="lh-in"></div></section>'), inn = $('.lh-in', el);
  let key = '', act = null, t = 0, n = 0, mouse = 0;
  const layer = (css, k) => {
    const d = h('<div class="tamb-l"></div>'); d.innerHTML = css.html || ''; if (css.bg) d.style.background = css.bg; else d.classList.add('base'); d._k = k;
    box.appendChild(d); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('on')));
    setTimeout(() => { while (box.firstChild && box.firstChild !== d && box.contains(d)) box.removeChild(box.firstChild); }, 650);
    return d;
  };
  const put = (html) => { inn.innerHTML = html; inn.classList.remove('in'); void inn.offsetWidth; inn.classList.add('in'); };
  const matchHtml = (m) => {
    const l = m.links && m.links[0], d = direct(m), mid = (isLive(m) || m.state === 'post') && scored(m) ? `<b class="lh-sc">${esc(total(m.home, m.away))}<i>–</i>${esc(total(m.away, m.home))}</b>` : `<b class="lh-sc">${clock(m.t)}</b>`;
    const st = m.off ? 'Reporté' : isLive(m) ? '<i class="dot"></i>En direct' + (m.clock ? ' · ' + esc(m.clock) : '') : m.state === 'post' ? 'Terminé' : isSoon(m) ? inMin(m) : esc(whenOf(m));
    const tm = (x) => `<div class="lh-t"><i class="lh-logo"></i><b>${esc(x.s)}</b></div>`;
    return `<div class="lh-k">${esc(m.comp)}</div><div class="lh-vs">${tm(m.home)}<div class="lh-mid">${mid}<span>${st}</span></div>${tm(m.away)}</div>`
      + `<div class="lh-a">${isTv || !l ? '' : `<button data-f class="btn lh-go">${d ? '▶ Regarder' : 'Voir les chaînes'}</button>`}${l ? `<span class="lh-ch"><i class="mt-logo"></i><b>${esc(chanName(l))}</b>${langTag(l.cc)}${l.sure ? '' : '<em>à confirmer</em>'}</span>` : ''}</div>`;
  };
  const api = {
    amb, el, find: null,
    match(m, soft) {
      const k = 'm' + m.id, sig = k + matchHtml(m); act = () => openMatch(m, false, api.find);
      if (key === k && soft && api.sig === sig) return;
      if (key !== k) {
        const d = layer({ bg: `radial-gradient(75% 130% at 0% 25%,${rgba(deep(m.home.c, 0.5), 0.6)},${rgba(deep(m.home.c, 0.5), 0)} 72%),radial-gradient(75% 130% at 100% 25%,${rgba(deep(m.away.c, 0.5), 0.6)},${rgba(deep(m.away.c, 0.5), 0)} 72%)`, html: '<i class="tamb-g l"></i><i class="tamb-g r"></i>' }, k), g = d.querySelectorAll('.tamb-g');
        if (m.home.logo) crest(g[0], m.home); if (m.away.logo) crest(g[1], m.away);
      }
      const same = key === k; key = k; api.sig = sig; n++;
      el.className = 'lh lh-m'; if (same) inn.innerHTML = matchHtml(m); else put(matchHtml(m));
      const lo = inn.querySelectorAll('.lh-logo'); crest(lo[0], m.home); crest(lo[1], m.away);
      api.m = m;
      const l = m.links && m.links[0]; if (l) logo($('.mt-logo', inn), l.item);
    },
    // Rien à montrer : un titre et une phrase, sur un fond neutre.
    plain(title, sub) {
      const k = 'p' + title + sub; if (key === k) return; key = k; api.m = null; n++; act = null;
      layer({}, k);
      el.className = 'lh lh-c'; put(`<h1>${esc(title)}</h1><div class="lh-k lh-s">${esc(sub)}</div>`);
    },
    channel(it) {
      const k = 'c' + it.id; if (key === k) return; api.m = null; key = k; api.sig = ''; const my = ++n, hue = hash(capLive(it, '').split(' ')[0]) % 360;
      act = () => open(it);
      const d = layer({ bg: `radial-gradient(80% 130% at 85% 20%,hsla(${hue},40%,28%,.7),hsla(${hue},55%,20%,0) 75%)`, html: '<i class="tamb-g r solo"></i>' }, k), g = $('.tamb-g', d);
      if (it.icon) getImage(it.icon, (u) => { g.style.backgroundImage = url(u); }, null, true);
      const ev = eventInfo(it), show = (title, e) => {
        const pct = e && e.end > e.start ? Math.max(2, Math.min(100, Math.round(((Date.now() / 1000 - e.start) / (e.end - e.start)) * 100))) : 0;
        put(`<div class="lh-k"><i class="mt-logo"></i>${title ? esc(capLive(it, '')) : 'En direct'}</div><h1>${esc(title || capLive(it, ''))}</h1>${pct ? `<div class="lh-p"><span>${hm(e.start)}</span><div><i style="width:${pct}%"></i></div><span>${hm(e.end)}</span></div>` : ''}${isTv ? '' : '<div class="lh-a"><button data-f class="btn lh-go">▶ Regarder</button></div>'}`);
        logo($('.mt-logo', inn), it);
      };
      el.className = 'lh lh-c'; show(ev);
      if (ev) return;
      epgNow(it).then((e) => {
        if (my !== n || !e || !e.title) return;
        show(e.title, e);
        programArt(e.title).then((p) => { if (my !== n || !p || !p.backdrop) return; getImage(p.backdrop.replace(/\/w780\//, '/' + PIC() + '/'), (u) => { if (my === n) layer({ bg: `linear-gradient(90deg,rgba(11,12,17,.82),rgba(11,12,17,.15) 70%),${url(u)} center 25%/cover no-repeat #0b0c11` }, k); }, null, true); }, () => {});
      });
    },
    // Télécommande : la bannière attend que la sélection se pose. Souris : que le curseur s'arrête sur la carte, sinon le trajet vers « Regarder » changerait de match.
    later(fn, card) {
      clearTimeout(t); const byMouse = Date.now() - mouse < 400;
      const run = () => { if (!el.isConnected || playerOpen()) return; if (byMouse) { if (Date.now() - mouse < 320) { t = setTimeout(run, 100); return; } if (card && !card.matches(':hover')) return; } fn(); };
      t = setTimeout(run, byMouse ? 320 : 180);
    },
    empty: () => !key,
  };
  el.addEventListener('click', () => { if (act) act(); });
  // En descendant, la bannière s'efface en entier au lieu de laisser un titre coupé.
  const away = () => { const m = $('#main'); if (m && el.isConnected) pane.classList.toggle('away', m.scrollTop > el.offsetHeight * 0.45); };
  const main = $('#main'); if (main) main.addEventListener('scroll', away, { passive: true });
  pane.addEventListener('mousemove', () => { mouse = Date.now(); }, { passive: true });
  api.stop = () => { clearTimeout(t); if (main) main.removeEventListener('scroll', away); };
  pane.insertBefore(amb, pane.firstChild);
  return api;
}

// ---------- équipes favorites ----------
const heartOf = (m, x) => (isTeam(m.sport, x) ? `<b class="fv">${HEART}</b>` : '');
const sure1 = (m) => (m.links && m.links[0] && m.links[0].sure ? 1 : 0);
// Bouton d'une équipe : écusson, nom, cœur plein si elle est suivie.
function teamOpt(sport, x) {
  const b = h(`<button data-f class="opt tm"><i class="mt-tl"></i><span>${esc(x.n)}</span>${HEART}</button>`);
  const draw = () => { const on = isTeam(sport, x); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); };
  crest($('.mt-tl', b), x, 100); draw();
  b.onclick = () => { toggleTeam(sport, x); draw(); };
  return b;
}
/** Choix des équipes : celles déjà suivies, puis un championnat à ouvrir. */
export function pickTeams() {
  const last = current(), box = h('<div class="modal pickopt pop mtpick mp mp-teams"><div class="cp-in"><div class="cp-head"><h2></h2><button data-f class="btn d-close" aria-label="Fermer">✕</button></div><p class="mtp-s"></p><div class="cp-list scroll-y"></div></div></div>');
  const list = $('.cp-list', box), close = () => { box.remove(); if (last && last.isConnected) focus(last); };
  let turn = 0;
  const page = (title, sub) => { turn++; $('h2', box).textContent = title; $('.mtp-s', box).textContent = sub; list.innerHTML = ''; list.scrollTop = 0; };
  const home = (from) => {
    page('Mes équipes', 'Leurs matchs passent en premier, sur tous tes appareils.'); box._close = close;
    const mine = Object.values(teams()).sort((a, b) => a.n.localeCompare(b.n, 'fr'));
    if (mine.length) { list.appendChild(h('<h3 class="mtp-h">Suivies</h3>')); mine.forEach((t) => list.appendChild(teamOpt(t.sport, t))); }
    list.appendChild(h('<h3 class="mtp-h">Ajouter</h3>'));
    let to = null;
    LEAGUES.forEach((lg) => { const b = h(`<button data-f class="opt"><span>${esc(lg.name)}</span><b class="ml-go">›</b></button>`); b.onclick = () => league(lg); list.appendChild(b); if (from === lg) to = b; });
    focus(to || $('.opt', list));
  };
  const league = async (lg) => {
    page(lg.name, 'Touche une équipe pour la suivre ou la retirer.'); box._close = () => home(lg);
    const me = turn; list.appendChild(h('<p class="mtp-s">Chargement…</p>')); focus($('.d-close', box));
    let l = null; try { l = await leagueTeams(lg); } catch { /* dit plus bas */ }
    if (me !== turn || !box.isConnected) return;
    list.innerHTML = '';
    if (!l) { const b = h('<button data-f class="opt"><span>Liste indisponible<small>Réessayer</small></span></button>'); b.onclick = () => league(lg); list.appendChild(b); } else l.forEach((x) => list.appendChild(teamOpt(lg.sport, x)));
    focus($('.opt', list));
  };
  app.appendChild(box); $('.d-close', box).onclick = () => box._close(); outsideClose(box); home();
}

// ---------- cartes de match ----------
function cardHtml(m, mixed) {
  const l = m.links && m.links[0], d = direct(m), on = isLive(m), post = m.state === 'post', sc = (on || post) && scored(m);
  const st = m.off ? '<b>Reporté</b>' : on ? `<b class="mt-on"><i class="dot"></i>${esc(m.clock || 'Direct')}</b>` : post ? '<b>Terminé</b>' : isSoon(m) ? `<b class="mt-sn">${inMin(m)}</b>` : `<b>${mixed && tvDay(m.t) !== tvDay(Date.now()) ? '<small>' + (night(m.t) ? 'Nuit ' : '') + shortDay(m.t) + '</small> ' : ''}${night(m.t) && !(mixed && tvDay(m.t) !== tvDay(Date.now())) ? '<small>Cette nuit</small> ' : ''}${clock(m.t)}</b>`;
  const lose = (a, b) => (post && (b.win || +a.score < +b.score) ? ' lo' : '');
  const t = (x, o) => `<div class="mt-t${lose(x, o)}"><i class="mt-tl"></i>${heartOf(m, x)}<span>${esc(x.s)}</span>${sc ? `<em>${esc(x.score || '0')}</em>` : ''}</div>`;
  return `<div class="mt-h"><span>${esc(m.comp)}</span>${st}</div>${t(m.home, m.away)}${t(m.away, m.home)}`
    + (post ? '' : `<div class="mt-c">${l ? `<i class="mt-logo"></i><span>${esc(l.why === 'droits' ? l.label : chanName(l))}${l.sure || l.why === 'droits' ? '' : ' ?'}</span>${langTag(l.cc)}${d ? '<b class="mt-pl">▶</b>' : ''}` : '<span class="no">Chaîne non trouvée</span>'}</div>`);
}
// Espace Sport : une ligne par match, toujours dans le même ordre (quand, qui, où). Le logo ne s'affiche que si la chaîne est sûre.
const whereHtml = (name, sure, go, cc) => `<div class="ml-c${sure ? '' : ' un'}">${sure ? '<i class="mt-logo"></i>' : ''}<div class="ml-n"><span>${esc(name)}</span><small>${langTag(cc)}${sure ? '' : 'à confirmer'}</small></div></div><b class="ml-go${go ? ' on' : ''}">${go ? '▶' : '›'}</b>`;
const place1 = (l) => (l.why === 'droits' ? l.label : /league pass/i.test(l.item.name || '') ? 'League Pass' : chanName(l));
function lineHtml(m, comp) {
  const l = m.links && m.links[0], on = isLive(m), post = m.state === 'post', sc = (on || post) && scored(m), ck = String(m.clock || '').split(' · ');
  const when = m.off ? '<small>Reporté</small>' : on ? `<b>${esc(ck.pop() || 'Direct')}</b><small><i class="dot"></i>${esc(ck[0] || 'Direct')}</small>` : post ? `<b>Fini</b><small>${shortDay(m.t)}</small>` : `<b>${clock(m.t)}</b>${isSoon(m) ? `<small>${inMin(m)}</small>` : ''}`;
  const t = (x, o) => `<div class="mt-t${post && (o.win || +x.score < +o.score) ? ' lo' : ''}"><i class="mt-tl"></i>${heartOf(m, x)}<span>${esc(x.s)}</span>${sc ? `<em>${esc(x.score || '0')}</em>` : ''}</div>`;
  return `<div class="ml-w">${when}</div><div class="ml-t">${comp ? `<p>${esc(m.comp)}</p>` : ''}${t(m.home, m.away)}${t(m.away, m.home)}</div>${l ? whereHtml(place1(l), l.sure, direct(m), l.cc) : ''}`;
}
// Match du moment, en grand, en tête de la liste.
function bigHtml(m) {
  const l = m.links[0], on = isLive(m), d = direct(m), n = whenOf(m), day = n === 'Aujourd’hui' && new Date(m.t).getHours() >= 18 ? 'Ce soir' : n;
  const t = (x) => `<div class="mb-t"><i class="mt-tl"></i><b>${heartOf(m, x)}${esc(x.s)}</b></div>`;
  return `<i class="mt-g" style="background:linear-gradient(100deg,${rgba(deep(m.home.c, 0.45), 0.6)},${rgba(deep(m.home.c, 0.45), 0)} 42%),linear-gradient(260deg,${rgba(deep(m.away.c, 0.45), 0.6)},${rgba(deep(m.away.c, 0.45), 0)} 42%)"></i><p>${esc(m.comp)}</p>`
    + `<div class="mb-vs">${t(m.home)}<div class="mb-m"><b>${on && scored(m) ? `${esc(total(m.home, m.away))} – ${esc(total(m.away, m.home))}` : clock(m.t)}</b><span>${on ? '<i class="dot"></i>Direct' + (m.clock ? ' · ' + esc(m.clock) : '') : isSoon(m) ? inMin(m) : day}</span></div>${t(m.away)}</div>`
    + `<div class="mb-c">${l.sure ? '<i class="mt-logo"></i>' : ''}<span>${d ? '▶ Regarder sur ' : l.sure ? 'Sur ' : ''}${esc(place1(l))}${l.sure ? '' : ' <small>à confirmer</small>'}</span>${langTag(l.cc)}</div>`;
}
// Teinte d'une tuile : la couleur de chaque équipe (celle de son écusson) part de son bord et s'éteint vers le centre. Un simple dégradé fixe, sans image ni calcul ;
// aucune teinte sans couleur connue (joueurs de tennis), et plus discrète une fois le match fini.
// Une couleur claire (argent, jaune) est assombrie davantage, pour ne pas ressembler à une tuile sélectionnée.
const light = (c) => { const v = parseInt(c.slice(1), 16); return (0.299 * (v >> 16) + 0.587 * ((v >> 8) & 255) + 0.114 * (v & 255)) / 255; };
const tint = (m) => { const k = m.state === 'post' ? 0.5 : 1, side = (deg, t, a) => { if (t.c === '#3a4152') return ''; const v = parseInt(t.c.slice(1), 16), c = deep(t.c, Math.min(0.7, 0.26 / light(t.c), 135 / Math.max(v >> 16, (v >> 8) & 255, v & 255))); return `linear-gradient(${deg}deg,${rgba(c, a * k)},${rgba(c, 0)} 52%)`; }; return [side(100, m.home, 0.42), side(260, m.away, 0.34)].filter(Boolean).join(','); };
const label = (m) => `${m.comp}, ${m.home.n} contre ${m.away.n}, ${isLive(m) ? 'en direct' + (scored(m) ? ' ' + m.home.score + ' à ' + m.away.score : '') : m.state === 'post' ? 'terminé' : whenOf(m) + ' à ' + clock(m.t)}${m.links && m.links[0] ? ', sur ' + chanName(m.links[0]) : ''}`;

const touch = () => document.documentElement.classList.contains('touch');
const IC = { fav: '<path d="M12 20l-1.100-1C6 14.700 3.500 12.300 3.500 9.200 3.500 6.800 5.300 5 7.700 5c1.700 0 3.300.900 4.300 2.400C13 5.900 14.600 5 16.300 5c2.400 0 4.200 1.800 4.200 4.200 0 3.100-2.500 5.500-7.400 9.800z"/>', all: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.1 1.2 6L12 16.4 6.6 19.4l1.2-6L3.300 9.300l6.100-.700z"/>', foot: '<circle cx="12" cy="12" r="9"/><path d="M12 7.500l4.200 3-1.600 5h-5.200l-1.600-5zM12 3v4.500M3.500 10l4.300.500M20.500 10l-4.300.500M6.800 19.300l2.600-3.800M17.200 19.300l-2.600-3.800"/>', nba: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.600 5.600c3.600 3.600 3.600 9.200 0 12.800M18.400 5.600c-3.600 3.600-3.600 9.200 0 12.800"/>', rugby: '<ellipse cx="12" cy="12" rx="10" ry="6" transform="rotate(-40 12 12)"/><path d="M8.500 15l7-6M10 11.500l2.500 3M12 10l2.500 3"/>', tennis: '<circle cx="12" cy="12" r="9"/><path d="M5 6c4 2.500 4 9.500 0 12M19 6c-4 2.500-4 9.500 0 12"/>', autres: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 5H4.500c0 3 1.200 4.500 3.700 5M16 5h3.500c0 3-1.200 4.500-3.700 5M12 13v4M8.500 20h7M10 17h4"/>' };
const TABS = [{ id: '', name: 'Tous', ic: 'all' }, { id: 'fav', name: 'Mes équipes', ic: 'fav' }].concat(SPORTS.map((s) => ({ id: s.id, name: s.name, ic: s.id })), [{ id: 'autres', name: 'Autres', ic: 'autres' }]);

/**
 * Matchs dans une page : `full` = espace Sport (sélecteur, tous les jours) ; sinon une seule rangée sur « À la une ».
 * Les rangées sont posées dans `host`, avant les chaînes ; chaque carte est gardée d'une mise à jour à l'autre (sélection et défilement intacts).
 */
export function sportRows(host, hero, { full, find, onTab }) {
  let tab = '', auto = null, list = null, dead = false, timer = 0, first = true, failed = false, since = Date.now();
  const cards = new Map(), rows = new Map(), others = new Map(), opened = {};
  let bigId = null;
  hero.find = find;
  const end = document.createComment('sport'); host.insertBefore(end, host.firstChild);
  const sep = full ? h('<div class="spsep"><h2>Tes chaînes de sport</h2></div>') : null;
  if (sep) host.insertBefore(sep, end.nextSibling);
  const alive = () => !dead && end.parentNode === host;
  let tabs = null;
  if (full) {
    tabs = h(`<section class="row sptabs"><div class="row-scroll" role="tablist">${TABS.map((x, i) => `<button data-f class="spt${i ? '' : ' sel'}" role="tab" aria-selected="${!i}" data-t="${x.id}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[x.ic]}</svg>${esc(x.name)}</button>`).join('')}</div></section>`);
    rowHints($('.row-scroll', tabs), tabs);
    host.insertBefore(tabs, end);
    tabs.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('.spt'); if (!b || b.dataset.t === tab) return; tab = b.dataset.t; const bar = b.parentNode, bl = b.offsetLeft; if (bl < bar.scrollLeft || bl + b.offsetWidth > bar.scrollLeft + bar.clientWidth) bar.scrollLeft = bl - 40; tabs.querySelectorAll('.spt').forEach((x) => { const on = x === b; x.classList.toggle('sel', on); x.setAttribute('aria-selected', on); }); { const known = (list || []).filter((m) => (tab === 'fav' ? isFav(m) : m.sport === tab)); list = tab && known.length ? known : null; } first = true; failed = false; hero.m = null; bigId = null; Object.keys(opened).forEach((k) => delete opened[k]); since = Date.now(); draw(); load(); if (onTab) onTab(tab); });
  }
  const row = (id, title) => { let r = rows.get(id); if (!r) { r = h(`<section class="row mrow${full ? ' grid' : ''}"><h2></h2><div class="row-scroll"></div></section>`); if (!full) rowHints($('.row-scroll', r), r); rows.set(id, r); } const t = $('h2', r); if (t.textContent !== title) t.textContent = title; return r; };
  // `kind` : '' carte de « À la une », 'ml' ligne de la liste, 'mb' match du moment.
  const card = (m, kind, comp) => {
    const id = kind + m.id, base = 'mt' + (kind ? ' ' + kind : ''); let c = cards.get(id);
    if (!c) { c = h(`<div class="${base}" data-f role="button"></div>`); c._hold = true; c._long = () => openMatch(c._m, true, find); c.addEventListener('contextmenu', (e) => { e.preventDefault(); c._lp = Date.now(); c._long(); }); cards.set(id, c); }
    c._m = m; const html = kind === 'mb' ? bigHtml(m) : kind ? lineHtml(m, comp) : cardHtml(m, true);
    if (c._html !== html) {
      c._html = html; c.className = base + (isLive(m) ? ' on' : '') + (m.state === 'post' ? ' post' : '') + (c === current() && c.classList.contains('focus') ? ' focus' : ''); c.innerHTML = html; c.setAttribute('aria-label', label(m)); if (kind !== 'mb') c.style.backgroundImage = tint(m);
      const lo = c.querySelectorAll('.mt-tl'), px = kind === 'mb' ? 260 : 100; crest(lo[0], m.home, px); crest(lo[1], m.away, px);
      if (m.links && m.links[0]) logo($('.mt-logo', c), m.links[0].item);
    }
    return c;
  };
  const line = (comp) => (m) => card(m, 'ml', comp);
  // Longue partie : l'essentiel d'abord (grandes compétitions), dans l'ordre des heures, puis un bouton pour tout voir.
  const part = (id, title, l, max, comp) => {
    // Une seule compétition dans la partie : dite une fois dans le titre, pas à chaque ligne.
    if (comp && l.length > 1 && l.every((m) => m.comp === l[0].comp)) { title += ' · ' + l[0].comp; comp = false; }
    const r = row(id, title), all = opened[id] || l.length <= max + 1, keep = all ? l : l.slice().sort((a, b) => a.rank - b.rank || sure1(b) - sure1(a) || a.t - b.t).slice(0, max), els = l.filter((m) => keep.indexOf(m) >= 0).map(line(comp));
    if (!all) { let b = r._more; if (!b) { b = r._more = h('<button data-f class="mt-more"></button>'); b._part = id; } const t = `Voir les ${l.length - max} autres matchs`; if (b.textContent !== t) b.textContent = t; els.push(b); }
    fill(r, els); return r;
  };
  const other = (p, dated) => {
    const on = p.s <= Date.now(), k = p.ch.k + p.s + on; let c = others.get(k);
    if (!c) {
      const l = { item: p.ch.item, cc: p.ch.cc };
      c = h(`<div class="mt ml ot${on ? ' on' : ''}" data-f role="button" aria-label="${esc(p.name + ', sur ' + chanName(l))}"><div class="ml-w">${on ? '<b>Direct</b><small><i class="dot"></i>En cours</small>' : `<b>${clock(p.s)}</b><small>${dated === true || tvDay(p.s) === tvDay(Date.now()) ? '' : shortDay(p.s)}</small>`}</div><div class="ml-t"><div class="mt-n">${esc(p.name)}</div></div>${whereHtml(chanName(l), true, on, l.cc)}</div>`);
      logo($('.mt-logo', c), l.item); c._o = p; others.set(k, c);
    }
    return c;
  };
  const fill = (r, els) => { const sc = $('.row-scroll', r); els.forEach((e, i) => { if (sc.children[i] !== e) sc.insertBefore(e, sc.children[i] || null); }); while (sc.children.length > els.length) sc.removeChild(sc.lastChild); };
  const skeleton = () => { const r = row('sk', 'Matchs en direct et à venir'); if (!r.querySelector('.sk')) fill(r, Array.from({ length: 6 }, () => h(`<div class="mt sk${full ? ' ml' : ''}" data-f aria-label="Chargement des matchs"></div>`))); return r; };
  // Suite de rangées voulue : posée dans l'ordre, sans toucher à celles qui sont déjà à leur place.
  const place = (want) => {
    // Rien n'a encore été choisi : la sélection reste sur la première carte quand d'autres matchs arrivent devant.
    const first0 = want[0] && $('.row-scroll', want[0]).firstChild;
    const was = current() && current() === auto && first0 && first0 !== auto && first0._m ? (focus(auto = first0, false, touch()), first0) : current(), inside = was && was.closest && was.closest('.mrow') && host.contains(was);
    rows.forEach((r) => { if (want.indexOf(r) < 0 && r.parentNode) r.parentNode.removeChild(r); });
    let at = tabs ? tabs.nextSibling : host.firstChild;
    want.forEach((r) => { if (at === r) at = r.nextSibling; else host.insertBefore(r, at); });
    host.querySelectorAll('.mrow .row-scroll').forEach((s) => s._hints && s.dispatchEvent(new Event('scroll')));
    if (inside && was.isConnected && !touch() && host.offsetParent) {
      // La carte choisie a pu changer de rang (match qui passe en direct) : elle reste visible.
      const sc = was.parentNode, l = was.offsetLeft, m = innerWidth * 0.04;
      if (l - m < sc.scrollLeft) sc.scrollLeft = Math.max(0, l - m); else if (l + was.offsetWidth + m > sc.scrollLeft + sc.clientWidth) sc.scrollLeft = l + was.offsetWidth + m - sc.clientWidth;
    }
  };
  const big = (m) => (m.rank <= 3 ? 0 : 1);
  const starOf = (on, next) => on[0] || next.filter(sure1).sort((a, b) => tvDay(a.t) - tvDay(b.t) || isFav(b) - isFav(a) || big(a) - big(b) || a.t - b.t || a.rank - b.rank)[0] || next.find((m) => m.links.length);
  // La sélection survit à chaque mise à jour : même match à la même hauteur ; s'il a disparu, son voisin prend la suite.
  function draw() {
    if (!alive()) return;
    const c0 = current(), mine = c0 && host.contains(c0), mn = $('#main'), top0 = mine ? c0.getBoundingClientRect().top : 0, all0 = mine ? [...host.querySelectorAll('.mrow [data-f]')] : [], at = all0.indexOf(c0), sk = mine && c0.classList.contains('sk'), wasBig = mine && c0.classList.contains('mb');
    paint();
    if (!mine) return;
    if (c0.isConnected) { const d = c0.getBoundingClientRect().top - top0; if (mn && Math.abs(d) > 1 && (mn.scrollTop > 0 || d < 0)) mn.scrollTop += d; return; }
    const near = (l) => l.find((x) => x.isConnected && host.contains(x));
    const to = ((wasBig || sk || at < 0) && host.querySelector('.mrow [data-f]')) || near(all0.slice(at + 1)) || near(all0.slice(0, at).reverse()) || (tabs && $('.spt.sel', tabs)) || host.querySelector('[data-f]');
    if (to) { focus(to, !touch() && !sk, touch()); if (sk || wasBig) auto = to; }
  }
  function paint() {
    if (!alive()) return;
    let lead = null; const want = [], g = guideState(), msg = (id, t) => { const r = row(id, ''); if (r.dataset.m !== t) { r.dataset.m = t; r.className = 'row mrow msg'; $('.row-scroll', r).innerHTML = `<p>${esc(t)}</p>`; } return r; };
    if (!list) { if (failed) { if (full) want.push(msg('ko', 'Les matchs ne répondent pas pour le moment. Tes chaînes de sport sont juste en dessous.')); } else want.push(skeleton()); return place(want); }
    const ties = !tab || tab === 'tennis' ? tennisTies() : [], all = (list || []).concat(ties);
    all.forEach((m) => { m.links = m.state === 'post' ? [] : linkMatch(m, all); });
    // Seulement ce que le compte peut montrer ; sur « À la une », les petites compétitions doivent être annoncées par le guide.
    // Une équipe favorite est toujours montrée, même dans une petite compétition ; dans « Mes équipes », même sans chaîne trouvée.
    const mt = teams(), fav = (m) => isFav(m, mt), seen = (m) => (tab === 'fav' ? fav(m) : isBig(m) || fav(m));
    const ok = all.filter((m) => m.state !== 'post' && seen(m) && (m.links.length || tab === 'fav')), on = ok.filter(isLive).sort((a, b) => fav(b) - fav(a) || a.rank - b.rank || sure1(b) - sure1(a) || a.t - b.t), next = ok.filter((m) => !isLive(m));
    if (!full) { const l = on.concat(next.slice().sort((a, b) => (isSoon(b) - isSoon(a)) || tvDay(a.t) - tvDay(b.t) || fav(b) - fav(a) || a.t - b.t)).slice(0, 16); lead = l[0]; if (l.length) { const r = row('une', 'Matchs en direct et à venir'); fill(r, l.map((m) => card(m, ''))); want.push(r); } }
    else if (tab !== 'autres') {
      // Match du moment : gardé tant qu'il est valable, pour ne pas changer sous les doigts.
      const keep = !first && ok.find((m) => m.id === bigId), top = keep || starOf(on.filter((m) => m.links.length), next); bigId = top ? top.id : null;
      const rest = (l) => l.filter((m) => m !== top), comp = !tab || ok.some((m) => m.comp !== ok[0].comp), max = tab ? 12 : 6;
      if (top) { const r = row('big', ''); r.classList.add('bigrow'); fill(r, [card(top, 'mb')]); want.push(r); }
      // « Tous » : les autres matchs de tes équipes juste après, en une seule partie.
      const mine = tab ? [] : rest(on.concat(next)).filter(fav).slice(0, 6), others1 = (l) => rest(l).filter((m) => mine.indexOf(m) < 0);
      if (mine.length) { const r = row('mine', 'Mes équipes'); fill(r, mine.map((m) => card(m, 'ml', true))); want.push(r); }
      if (others1(on).length) want.push(part('live', 'En direct', others1(on), max, comp));
      const days = []; others1(next).forEach((m) => { const k = tvDay(m.t) + (night(m.t) ? 1 : 0); let d = days.find((x) => x.k === k); if (!d) days.push(d = { k, t: m.t, l: [] }); d.l.push(m); });
      days.sort((a, b) => a.k - b.k).slice(0, tab ? 10 : 4).forEach((d) => want.push(part('d' + d.k, partOf(d.t), d.l.sort((a, b) => a.t - b.t || a.rank - b.rank), max, comp)));
      const past = tab ? all.filter((m) => m.state === 'post' && seen(m)).sort((a, b) => b.t - a.t || a.rank - b.rank).slice(0, 12) : [];
      if (past.length) { const r = row('post', 'Résultats'); fill(r, past.map(line(comp))); want.push(r); }
    }
    if (full && (!tab || tab === 'autres')) { const o = otherLives(all).filter((p) => tab || p.big).slice(0, tab ? 40 : 6); if (o.length) { const r = row('autres', tab ? 'En direct sur tes chaînes' : 'Grands rendez-vous'); fill(r, o.map((p) => other(p))); want.push(r); } }
    if (full && tab === 'tennis') { const more = want.length ? ' · à la télé' : '', by = [];
      tennisShows(ties).slice(0, 14).forEach((p) => { const k = tvDay(p.s) + (night(p.s) ? 1 : 0); let d = by.find((x) => x.k === k); if (!d) by.push(d = { k, t: p.s, l: [] }); d.l.push(p); });
      by.forEach((d) => { const r = row('t' + d.k, partOf(d.t) + more); fill(r, d.l.map((p) => other(p, true))); want.push(r); }); }
    const wait = g.busy && Date.now() - since < 45e3 && (all.length || tab === 'autres' || tab === 'tennis');
    const none = wait ? 'Recherche dans le guide de tes chaînes…' : tab === 'autres' ? 'Aucun autre direct annoncé par tes chaînes.' : all.length ? 'Aucun match annoncé sur tes chaînes dans les prochains jours.' : 'Aucun match prévu dans les prochains jours.', empty = full && !want.length;
    if (empty) want.push(msg('rien', tab === 'fav' ? (Object.keys(mt).length ? 'Aucun match de tes équipes dans les prochains jours.' : 'Choisis tes équipes : leurs matchs seront réunis ici et passeront en premier partout.') : none));
    if (tab === 'fav') { const r = row('gest', ''); if (!r._b) { r._b = h('<button data-f class="mt-more"></button>'); r._b._fn = pickTeams; } const t = Object.keys(mt).length ? 'Gérer mes équipes' : 'Choisir mes équipes'; if (r._b.textContent !== t) r._b.textContent = t; fill(r, [r._b]); want.push(r); }
    place(want);
    if (full) return;
    const star = lead; // la première carte : la bannière et la sélection montrent le même match
    // Match affiché : tenu à jour (score, minute) ; tant que rien n'est choisi, la bannière suit l'affiche du moment.
    const shown = hero.m && all.find((m) => m.id === hero.m.id);
    if (star && first) { hero.star = star.id; hero.match(star, true); }
    else if (shown && shown.links.length) hero.match(shown, true);
    
  }
  let dt = 0; const soonDraw = () => { if (!dt) dt = setTimeout(() => { dt = 0; draw(); }, 900); };
  async function load() {
    const my = tab;
    // Les derniers matchs connus tout de suite, la mise à jour ensuite.
    const ids = my === 'fav' ? favSports() : [my === 'autres' ? '' : my], span = my === 'fav' ? 8 : my && my !== 'autres' ? 5 : 2;
    const join = (r) => [].concat(...r.filter(Boolean)).sort((a, b) => a.t - b.t);
    if (!list) { await loadKept(); if (my !== tab || !alive()) return; if (!list && my !== 'autres') { const kept = join(ids.map((s) => peekMatches(s, my ? span : 2))); list = kept.length || !ids.length ? kept : null; if (list) draw(); } }
    try { const got = await Promise.all(ids.map((s) => matches(s, span).catch(() => null))); if (ids.length && got.every((r) => !r)) throw new Error('matchs'); const l = join(got); if (my !== tab || !alive()) return; list = l; failed = false; } catch { if (my !== tab || !alive()) return; if (my === 'autres') list = list || []; else failed = !list; }
    draw();
    Promise.all([loadTv(), loadRuns()]).then(() => { if (alive()) soonDraw(); });
    scanGuide(soonDraw, busyPlaying).then(() => { if (alive()) { draw(); if (hero.m || full) first = false; } });
  }
  const tick = () => { if (dead) return; if (end.parentNode === host && document.contains(host) && !busyPlaying()) load(); timer = setTimeout(tick, 45e3); };
  host.addEventListener('focusitem', (e) => { if (!alive()) return; const c = e.target; if (c !== auto) first = false; if (full) return; if (c._m) hero.later(() => hero.match(c._m), c); else if (c._o) hero.later(() => hero.channel(c._o.ch.item), c); });
  host.addEventListener('click', (e) => {
    const mo = alive() && e.target.closest ? e.target.closest('.mt-more') : null;
    if (mo && mo._fn) { mo._fn(); return; }
    if (mo) { const r = rows.get(mo._part), had = [...$('.row-scroll', r).children]; opened[mo._part] = true; first = false; draw(); const f = [...$('.row-scroll', r).children].find((x) => had.indexOf(x) < 0); if (f) focus(f, false, touch()); return; }
    const c = alive() && e.target.closest ? e.target.closest('.mt') : null; if (!c || Date.now() - (c._lp || 0) < 900) return;
    if (c._m) { first = false; openMatch(c._m, false, find); } else if (c._o) { if (c._o.s - Date.now() > 30 * 60e3) { if (!full) hero.channel(c._o.ch.item); toast(`${c._o.name} : ${whenOf({ t: c._o.s }).toLowerCase()} à ${clock(c._o.s)}`); } else watch({ item: c._o.ch.item }, null); }
  });
  // Équipe ajoutée ou retirée (ici, dans une fenêtre, ou reçue d'un autre appareil).
  const onTeams = () => { if (!alive()) return; draw(); if (tab === 'fav') load(); };
  document.addEventListener('teams', onTeams);
  draw(); load(); timer = setTimeout(tick, 45e3);
  return { stop() { dead = true; document.removeEventListener('teams', onTeams); clearTimeout(timer); clearTimeout(dt); if (end.parentNode) end.parentNode.removeChild(end); if (sep && sep.parentNode) sep.parentNode.removeChild(sep); }, first: () => host.querySelector('.mrow [data-f]') };
}
