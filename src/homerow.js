// Accueil Google TV / Android TV : rangée « Continuer à regarder » avec les dernières chaînes regardées (Watch Next), un clic relance la chaîne.
import { Capacitor, registerPlugin } from '@capacitor/core';
import { App } from '@capacitor/app';
import { isTv, tvForced } from './native.js';
import { S } from './state.js';
import { capLive } from './channels.js';
import { liveRecent } from './livetv.js';
import { fresh } from './rows.js';
import { open } from './detailui.js';

const on = Capacitor.getPlatform() === 'android' && isTv && !tvForced;
const row = on ? registerPlugin('HomeRow') : null;

// Envoie les 5 dernières chaînes à l'accueil de la télé.
export function publishHome() {
  if (!on || !S.cat) return;
  try {
    const items = liveRecent().slice(0, 5).map((x) => ({ id: String(x.id), title: capLive(x, ''), image: x.icon || '' }));
    row.publish({ items }).catch(() => {});
  } catch { /* la rangée est un plus */ }
}

// Clic sur une chaîne de la rangée : on attend que le catalogue soit chargé, puis on la lance.
function launch(url) {
  const m = /^potimarron:\/\/live\/(.+)$/.exec(url || '');
  if (!m) return;
  const id = decodeURIComponent(m[1]);
  let tries = 0;
  const go = () => {
    if (S.cat && S.cat.live) {
      const it = fresh({ type: 'live', id });
      if (it && S.cat.live.indexOf(it) >= 0) open(it);
      return;
    }
    if (++tries < 120) setTimeout(go, 500);
  };
  go();
}

export function homeRowInit() {
  if (!on) return;
  App.addListener('appUrlOpen', (e) => launch(e && e.url));
  App.getLaunchUrl().then((r) => { if (r && r.url) launch(r.url); }).catch(() => {});
  setTimeout(publishHome, 8000);
}
