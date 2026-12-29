// Icônes SVG des onglets et des commandes du lecteur tactile.
import { settings } from './store.js';

// Icônes des onglets (visibles sur téléphone, comme la barre du bas de Netflix) : traits fins, pleines quand l'onglet est actif (.f).
const ICONS = {
  home: '<path class="f" d="M3.5 11.2 12 4l8.5 7.2V19a1.5 1.5 0 0 1-1.5 1.5h-4.2v-5.6H9.2v5.6H5A1.5 1.5 0 0 1 3.5 19z"/>',
  live: '<circle class="f" cx="12" cy="12" r="1.7"/><path d="M8 8.2a5.4 5.4 0 0 0 0 7.6M16 8.2a5.4 5.4 0 0 1 0 7.6M5 5.2a9.6 9.6 0 0 0 0 13.6M19 5.2a9.6 9.6 0 0 1 0 13.6"/>',
  movies: '<path class="f" d="M4 10.2h16V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="m3.8 6.6 15.6-2.9.8 3.9L4.6 10.5zM8.6 5.7l2 3.4M13.4 4.8l2 3.4"/>',
  series: '<path d="M8.5 3.5h7M6.5 6.5h11"/><rect class="f" x="4" y="9" width="16" height="11.5" rx="1.8"/><path class="k" d="M10.6 12.2v5.2l4.4-2.6z"/>',
  downloads: '<path d="M12 4v11m-5-4 5 5 5-5"/><path class="f" d="M5 20h14"/>',
  search: '<circle class="f" cx="10.6" cy="10.6" r="6.2"/><path d="m15.4 15.4 5 5"/>',
  settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
};
export const tabIcon = (k) => `<svg class="ti" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k] || ''}</svg>`;
// ---------- lecteur web au toucher : commandes façon Netflix mobile ----------
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const TI = {
  back: svg('<path d="M15.5 4.5 8 12l7.5 7.5"/>'),
  rw: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 9.5a15 15 0 1 1-13.4 8.3"/><path d="m27 3.5-6.5 6 6.5 6"/><text x="24" y="30.5" text-anchor="middle" font-size="15" font-weight="700" stroke="none">10</text></svg>',
  fw: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 9.5a15 15 0 1 0 13.4 8.3"/><path d="m21 3.5 6.5 6-6.5 6"/><text x="24" y="30.5" text-anchor="middle" font-size="15" font-weight="700" stroke="none">10</text></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="fl" d="M7.5 4.6v14.8L19.6 12z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="fl" d="M6.8 4.8h3.6v14.4H6.8zM13.6 4.8h3.6v14.4h-3.6z"/></svg>',
  lock: svg('<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'),
  eps: svg('<rect x="7.5" y="9.5" width="12" height="8.5" rx="1.4"/><path d="M5 7.5V6.6A1.4 1.4 0 0 1 6.4 5.2h9.2M3 5.4"/><path d="M9.5 6.8h8"/>'),
  cc: svg('<path class="fl" d="M4.8 3.6h14.4a2.2 2.2 0 0 1 2.2 2.2v8.4a2.2 2.2 0 0 1-2.2 2.2h-8L6.4 20.6v-4.2H4.8a2.2 2.2 0 0 1-2.2-2.2V5.8a2.2 2.2 0 0 1 2.2-2.2z"/><path stroke="#111" d="M6.2 8h4.2M12.4 8h5.2M6.2 11.6h2.6M10.8 11.6h7"/>'),
  next: svg('<path class="fl" d="M6 5.2v13.6l9.6-6.8z"/><path d="M18 5.2v13.6"/>'),
  gear: svg('<path d="M4 7h8M17 7h3M4 17h3M12 17h8M4 12h3M12 12h8"/><circle cx="14.5" cy="7" r="2.2"/><circle cx="9.5" cy="17" r="2.2"/><circle cx="9.5" cy="12" r="2.2"/>'),
};
// Œil « afficher le mot de passe » (barré par la feuille de style quand il est visible).
export const EYE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/><path class="bar" d="M4 20 20 4"/></svg>';
