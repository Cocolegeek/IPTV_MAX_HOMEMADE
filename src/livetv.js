// Direct : groupes de chaînes, chaînes récentes, recherche par programme, guide du moment.
import * as epg from './epg.js';
import * as api from './api.js';
import { kv } from './store.js';
import { programArt } from './tmdb.js';
import { norm } from './search.js';
import { cleanCat, LIVE_GROUPS, PRIO, chName, chBase, isHome, isSportCh, eventInfo } from './channels.js';
import { baseName } from './quality.js';
import { hm } from './format.js';
import { S } from './state.js';
import { src, go } from './playback.js';
import { panes, catSel } from './app.js';
import { fresh, seen, getImage, setPic } from './rows.js';
import { snapsReady, applySnap } from './preview.js';
import { publishHome } from './homerow.js';

export function liveGroups() {
  if (S.lg && S.lg.cat === S.cat) return S.lg.list;
  const list = [];
  LIVE_GROUPS.forEach(([name, re]) => {
    const byCatName = new Map();
    S.cat.live.forEach((x) => { if (/^(Séries|Enfants|Musique)$/.test(name) && isSportCh(x)) return; if (typeof re === 'function' ? re(x) : (re.test(x.catName || '') || re.test(x.name || ''))) { const k = cleanCat(x.catName); if (!byCatName.has(k)) byCatName.set(k, []); byCatName.get(k).push(x); } });
    const n = [...byCatName.values()].reduce((a, v) => a + v.length, 0);
    if (n) list.push({ name, n, cats: [...byCatName] });
  });
  S.lg = { cat: S.cat, list };
  return list;
}
export function liveFlat() {
  if (S.lf && S.lf.cat === S.cat) return S.lf.list;
  // Nom sans pays, bouquet ni qualité (« |FR| CANAL+ FHD » → « canal ») ; une homonyme étrangère ne passe pas devant.
  const prio = PRIO.map(norm);
  const rank = (x) => { if (!isHome(x)) return 1e6; const n = norm(baseName(chBase(x.name))), i = prio.indexOf(n); return i >= 0 ? i : /^france 3 /.test(n) ? 900 : 1e5; };
  const list = S.cat.live.map((x, i) => ({ x, i, r: rank(x) })).sort((a, b) => a.r - b.r || a.i - b.i).map((e) => e.x);
  S.lf = { cat: S.cat, list };
  return list;
}
const liveById = () => (S.lbi && S.lbi.cat === S.cat ? S.lbi.m : (S.lbi = { cat: S.cat, m: new Map(S.cat.live.map((x) => [x.id, x])) }).m);
export function liveCand(max = 220) {
  const out = [], seen = new Set();
  const push = (x) => { if (x && !seen.has(x)) { seen.add(x); out.push(x); } };
  liveRecent().forEach(push);
  if (!S.lcd || S.lcd.cat !== S.cat) {
    const l = [];
    liveFlat().slice(0, 60).forEach((x) => l.push(x));
    liveGroups().forEach((g) => g.cats.forEach(([, v]) => v.forEach((x) => l.push(x))));
    liveFlat().slice(0, 600).forEach((x) => l.push(x));
    S.lcd = { cat: S.cat, list: l };
  }
  S.lcd.list.forEach(push);
  return out.slice(0, max);
}
function progHits(q, any) {
  const n = ' ' + norm(q), byId = liveById(), out = [];
  const now = Date.now() / 1000;
  epgMem.forEach((v, id) => {
    const it = byId.get(id);
    if (it && v.end > now && v.title && (' ' + norm(v.title)).indexOf(n) >= 0 && (any || !catSel.live || cleanCat(it.catName) === catSel.live)) out.push(it);
  });
  return out;
}
function startScan(q, refresh, any, alive) {
  const id = ++S.scanId;
  S.scanning = false;
  if (q.length < 3) return;
  const list = liveCand().filter((x) => epgPeek(x) === undefined);
  if (!list.length) return;
  S.scanning = true;
  let i = 0, done = 0, last = progHits(q, any).length;
  const worker = async () => {
    while (id === S.scanId && i < list.length && (!alive || alive())) {
      await epgNow(list[i++]);
      done++;
      if (id !== S.scanId) return;
      if (done % 8 === 0) { const c = progHits(q, any).length; if (c !== last) { last = c; refresh(); } }
    }
  };
  Promise.all([worker(), worker()]).then(() => { if (id === S.scanId) { S.scanning = false; refresh(); } });
  return id;
}
// Onglet Recherche : aux résultats s'ajoutent les chaînes dont le programme en cours porte ce nom (match, émission…).
// Économe : seulement dès 3 lettres, après une pause de frappe, sur les chaînes probables (220 au plus, 2 requêtes à la fois, résultats gardés 10 min),
// et arrêtée dès que la requête change ou que la page est quittée.
export function progSearch(isAlive, onMore) {
  let timer = 0, busy = false;
  return {
    busy: () => busy,
    hits: (q, have) => { if (q.length < 3 || !S.cat.live.length) return []; const h0 = new Set(have); return progHits(q, true).filter((x) => !h0.has(x)).slice(0, 60); },
    start(q) {
      clearTimeout(timer); S.scanId++; S.scanning = false; busy = false;
      if (q.length < 3 || !S.cat.live.length) return;
      busy = true;
      timer = setTimeout(() => {
        if (!isAlive(q)) { busy = false; return; }
        const id = startScan(q, () => { busy = S.scanning; if (isAlive(q)) onMore(); }, true, () => isAlive(q));
        if (!id) { busy = false; onMore(); }
      }, 600);
    },
  };
}
// Dernières chaînes regardées.
export const liveRecent = () => kv.get('liveRecent', []).map((x) => fresh(x)).filter((x, i, a) => a.indexOf(x) === i);
export const slimLive = (x) => ({ type: 'live', id: x.id, name: x.name, icon: x.icon, cat: x.cat, catName: x.catName });
export function pushRecent(it) {
  const l = kv.get('liveRecent', []).filter((x) => fresh(x).id !== it.id);
  l.unshift(slimLive(it));
  kv.set('liveRecent', l.slice(0, 16));
  const pn = panes.live; if (pn && pn.el && pn.el._pin) pn.el._pin();
  publishHome();
}
// Sans image du serveur (ou image cassée), on prend l'affiche TMDB si une clé est disponible.
// Programme en cours d'une chaîne : titre sous le nom, et affiche du film ou de la série si elle est trouvée.
const epgMem = new Map();
const sibKey = (n) => norm(chName({ name: n }).replace(/\s*[(\[][^)\]]*[)\]]?/g, ' ')).replace(/\b(4k|uhd|fhd|hd|sd|hdr|hevc|raw|vip|exclus|\+)\b/g, ' ').replace(/\s+/g, ' ').trim();
// Identifiants des autres versions de la même chaîne (qualités regroupées, ou même nom sans 4K / HDR / FHD…).
const HD = /\bHD\b/;
export function epgAlts(it) {
  const out = (it.vars || []).map((v) => v.id).filter((i) => i !== it.id);
  if (!S.sib || S.sib.cat !== S.cat) { const m = new Map(), hd = new Set(); S.cat.live.forEach((x) => { const k = sibKey(x.name); if (k) { if (!m.has(k)) m.set(k, []); m.get(k).push(x.id); (x.vars || []).forEach((v) => { if (m.get(k).indexOf(v.id) < 0) m.get(k).push(v.id); }); if (HD.test(x.name)) hd.add(x.id); (x.vars || []).forEach((v) => { if (HD.test(v.name || '')) hd.add(v.id); }); } }); S.sib = { cat: S.cat, m, hd }; }
  (S.sib.m.get(sibKey(it.name)) || []).forEach((i) => { if (i !== it.id && out.indexOf(i) < 0) out.push(i); });
  // La version HD d'abord (c'est elle qui porte le guide), et une seule : chaque essai est un appel de plus au serveur.
  return out.sort((a, b) => S.sib.hd.has(b) - S.sib.hd.has(a)).slice(0, 1);
}
// Demandes en attente, par lots (une page affichée = un lot) : le dernier lot d'abord, dans l'ordre de l'écran.
const epgWait = [];
let lot = 0, lotAt = 0;
const lotNow = () => { const n = Date.now(); if (n - lotAt > 300) lot++; lotAt = n; return lot; };
const nextWait = () => { let b = 0; epgWait.forEach((x, i) => { if (x.lot > epgWait[b].lot) b = i; }); return epgWait.splice(b, 1)[0]; };
const epgLive = new Map();
let epgOf = null; // compte des programmes en mémoire
// Programme en cours déjà connu (mémoire ou disque), sans appel ; undefined s'il faut demander. Pas de programme pour cette version
// (TF1 4K, M6 HDR…) : celui d'une autre version de la même chaîne.
export function epgPeek(it) {
  if (epgOf !== S.acct) { epgOf = S.acct; epgMem.clear(); epgLive.clear(); }
  let l = epg.peek(it.id);
  if (l && !l.length) for (const id of epgAlts(it)) { l = epg.peek(id); if (l === undefined || l.length) break; }
  if (l === undefined) return undefined;
  const v = epg.current(l);
  if (v) epgMem.set(it.id, v); else epgMem.delete(it.id);
  return v;
}
// Une page quittée n'a plus besoin de ses programmes : ses demandes encore en attente sont abandonnées (`tag` : page qui demande).
export function epgDrop(tag) { for (let i = epgWait.length - 1; i >= 0; i--) if (epgWait[i].tag === tag) epgWait.splice(i, 1)[0].drop(); }
export function epgNow(it, tag) {
  const hit = epgPeek(it);
  if (hit !== undefined) return Promise.resolve(hit);
  if (epgLive.has(it.id)) { const w = epgWait.findIndex((x) => x.id === it.id); if (w >= 0) { const x = epgWait.splice(w, 1)[0]; x.lot = lotNow(); if (x.tag !== tag) x.tag = undefined; epgWait.push(x); } return epgLive.get(it.id); } // déjà demandé (écran de chargement, puis préparation d'arrière-plan) : jamais deux appels pour la même chaîne
  const p = new Promise((resolve) => {
    const go = async () => {
      S.epgBusy++;
      let v = null;
      try {
        let l = await epg.get(it.id);
        if (l && !l.length) for (const id of epgAlts(it)) { l = await epg.get(id); if (!l || l.length) break; }
        v = epg.current(l);
        if (v) epgMem.set(it.id, v);
      } finally { S.epgBusy--; resolve(v); if (epgWait.length) nextWait().go(); }
    };
    if (S.epgBusy < 2) go(); else epgWait.push({ id: it.id, go, lot: lotNow(), tag, drop: () => { epgLive.delete(it.id); resolve(null); } });
  });
  epgLive.set(it.id, p); p.then(() => { if (epgLive.get(it.id) === p) epgLive.delete(it.id); });
  return p;
}
export async function liveNow(c, it) {
  await snapsReady(); applySnap(c, it); // dernière image vue de la chaîne, si on en a une
  const ev = eventInfo(it);
  if (ev && c.isConnected && it.type === 'live') { // chaîne événement : le match écrit dans le nom passe avant le guide (souvent absent ou générique)
    const m = document.createElement('div');
    m.className = 'cap now ev';
    m.textContent = ev;
    (c._txt || c).appendChild(m);
    return;
  }
  const e = await epgNow(it, c.closest('.p-live') ? 'tv' : undefined);
  if (!e || !c.isConnected) return;
  const now = document.createElement('div');
  now.className = 'cap now';
  now.textContent = e.title;
  (c._txt || c).appendChild(now);
  // Horaires et avancement du programme en cours.
  if (e.start && e.end && e.end > e.start) {
    const when = document.createElement('div');
    when.className = 'cap when';
    when.textContent = hm(e.start) + ' – ' + hm(e.end);
    (c._txt || c).appendChild(when);
    const pct = Math.max(2, Math.min(100, Math.round(((Date.now() / 1000 - e.start) / (e.end - e.start)) * 100)));
    const b = document.createElement('div'); b.className = 'pbar';
    const i = document.createElement('i'); i.style.width = pct + '%'; b.appendChild(i);
    c._art.appendChild(b);
  }
  // Vignette du programme (visuel large TMDB, sinon affiche) ; le logo de la chaîne passe en pastille.
  const p = await programArt(e.title);
  const src = p && (p.backdrop || p.poster);
  if (src && c.isConnected && !c._snap) getImage(src, (u) => {
    if (c._snap) return;
    const art = c._art; art._prog = true;
    art.classList.add(p.backdrop ? 'prog' : 'poster');
    setPic(art, u);
    if (it.icon && !art.querySelector('.clogo')) { const l = document.createElement('div'); l.className = 'clogo'; art.appendChild(l); getImage(it.icon, (lu) => { l.style.backgroundImage = `url("${lu.replace(/"/g, '%22')}")`; }, () => l.remove()); }
  });
}
