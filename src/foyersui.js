// Foyers : choisi une fois à la connexion, puis dans Réglages › Compte › Foyer. Même scène que « Qui regarde ? » (classes `who-*`).
import { profiles, currentProfile, tintOf } from './profiles.js';
import { foyers, foyerPick, foyerFresh, foyerJoin, foyerCreate } from './foyers.js';
import { look, mark, askWho, TINTS } from './profilesui.js';
import { avatarUrl, avatarLoad } from './avatars.js';
import { focus, current } from './nav.js';
import { $, h, esc } from './dom.js';
import { S } from './state.js';
import { app } from './app.js';
import { toast } from './ui.js';

const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const face = (p) => {
  const f = h(`<i class="who-f" style="${look(p.c, p.a)}">${mark(p.a)}</i>`);
  if (p.a && !avatarUrl(p.a)) avatarLoad(p.a).then((u) => { if (!u) return; f.style.cssText = look(p.c, p.a); const i = f.querySelector('img'); if (i) i.remove(); });
  return f;
};
const local = () => profiles().map((p) => ({ id: p.id, name: p.name, c: tintOf(p), a: p.a || '' }));
const namesOf = (l) => l.map((p) => p.name).join(', ');

// `found` : foyers de l'abonnement, à la connexion ; `done` : lance la suite. Sans eux (Réglages), l'application repart dans le foyer choisi.
function scene(found, done, from) {
  const login = !!done, v = h(`<div class="modal who foyers scroll-y"><div class="who-g">${TINTS.map((t) => `<i style="background-image:radial-gradient(closest-side,rgba(${t},.5),rgba(${t},.16) 55%,rgba(${t},0))"></i>`).join('')}</div><div class="who-in"><h1></h1><div class="who-l"></div><button data-f class="btn primary who-m"></button></div></div>`);
  const title = $('h1', v), list = $('.who-l', v), ok = $('.who-m', v), glow = [...v.querySelectorAll('.who-g i')];
  const light = (c) => glow.forEach((g, i) => g.classList.toggle('on', i === c));
  v.addEventListener('focusitem', (e) => { if (e.target._tint != null) light(e.target._tint); });
  let all = found || [{ id: null, here: true, people: local() }], step = 'foyers', busy = false, chosen = [];

  const close = () => { v.remove(); if (from && from.isConnected) focus(from, false); };
  // Le foyer choisi vient au centre pendant que l'application s'y installe ; refusé (pas de réseau), tout revient en place.
  const enter = async (b, run) => {
    if (busy) return;
    busy = true; v.classList.add('going', 'still-on');
    if (b) {
      light(b._tint);
      const f = b.querySelector('.who-f'), k = f.getBoundingClientRect();
      b.classList.add('go');
      if (!document.documentElement.classList.contains('low')) f.style.transform = `translate(${Math.round(innerWidth / 2 - k.left - k.width / 2)}px,${Math.round(innerHeight / 2 - k.top - k.height / 2)}px) scale(1.25)`;
    }
    const t = Date.now(), yes = await run().catch(() => false);
    if (yes !== false) { setTimeout(() => { v.classList.add('gone'); setTimeout(() => { if (login) { v.remove(); done(); } else { askWho(); location.reload(); } }, 220); }, Math.max(0, 520 - (Date.now() - t))); return; }
    busy = false; v.classList.remove('going', 'still-on');
    if (b) { b.classList.remove('go'); b.querySelector('.who-f').style.transform = ''; focus(b, false); }
    toast('Connexion impossible, rien n’a changé');
  };
  const tile = (f) => {
    const n = f.people.length, b = h(`<button data-f class="who-p foy${f.here ? ' here' : ''}" aria-label="${f.here ? 'Foyer actuel : ' : 'Foyer : '}${esc(namesOf(f.people))}"><i class="who-f n${Math.min(n, 4)}"></i><span>${esc(namesOf(f.people))}</span></button>`), box = $('.who-f', b);
    f.people.slice(0, n > 4 ? 3 : 4).forEach((p) => box.appendChild(face(p)));
    if (n > 4) box.appendChild(h(`<i class="who-f more">+${n - 3}</i>`));
    if (f.here) box.appendChild(h(`<em class="foy-ok">${CHECK}</em>`));
    b._tint = f.people[0].c; b._id = f.id;
    b.onclick = () => { if (f.here) return close(); enter(b, login ? async () => foyerPick(S.acct, f.id) : () => foyerJoin(S.acct, f.id)); };
    return b;
  };
  const draw = (keep) => {
    const c = current(), at = keep ? [...list.children].indexOf(c) : -1, last = at >= 0 && at === list.children.length - 1;
    v.classList.toggle('pick', step === 'who');
    list.innerHTML = '';
    if (step === 'foyers') {
      title.textContent = login ? 'Ton foyer' : 'Foyer';
      ok.style.display = 'none';
      all.forEach((f) => list.appendChild(tile(f)));
      const add = h(`<button data-f class="who-p foy"><i class="who-f add">${PLUS}</i><span>Nouveau foyer</span></button>`);
      add.onclick = () => (login ? enter(add, async () => { await foyerFresh(S.acct); }) : toWho());
      list.appendChild(add);
      return last ? add : list.children[Math.max(0, at)] || list.firstChild;
    }
    title.textContent = 'Qui en fait partie ?';
    ok.style.display = ''; ok.textContent = 'Créer le foyer';
    local().forEach((p) => {
      const b = h(`<button data-f class="who-p" role="checkbox"><span>${esc(p.name)}</span></button>`), f = face(p);
      f.appendChild(h(`<em class="foy-ok">${CHECK}</em>`));
      b.insertBefore(f, b.firstChild);
      const mark1 = () => { const on = chosen.indexOf(p.id) >= 0; b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); ok.disabled = !chosen.length; };
      b.onclick = () => { chosen = chosen.indexOf(p.id) >= 0 ? chosen.filter((x) => x !== p.id) : chosen.concat(p.id); mark1(); };
      b._tint = p.c; mark1();
      list.appendChild(b);
    });
    return list.firstChild;
  };
  const show = (s) => { step = s; list.classList.remove('still'); focus(draw(), false); };
  const toWho = () => { chosen = [currentProfile().id]; show('who'); };
  ok.onclick = () => { if (!chosen.length || busy) return; ok.textContent = 'Création…'; enter(null, () => foyerCreate(S.acct, chosen)).then(() => { if (!busy) ok.textContent = 'Créer le foyer'; }); };
  v._back = () => { if (busy) return; if (step === 'who') { show('foyers'); focus(list.lastChild, false); return; } if (login) return 'exit'; close(); };
  const first = draw();
  app.appendChild(v);
  focus(first, false);
  if (!login) foyers(S.acct).then((l) => { if (!v.isConnected) return; all = l; if (step === 'foyers' && !busy) { list.classList.add('still'); focus(draw(true), false); } }, () => { if (v.isConnected) toast('Connexion impossible'); });
}
export const foyerLogin = (found) => new Promise((ok) => { app.innerHTML = ''; scene(found, ok); });
export const foyersView = (from) => scene(null, null, from && from.nodeType ? from : current());
