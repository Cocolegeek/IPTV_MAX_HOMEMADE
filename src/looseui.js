// Titres laissés par un profil sans nom : proposés une fois à chaque profil ouvert, jusqu'à ce que l'un d'eux les prenne.
import { kv } from './store.js';
import { currentProfile } from './profiles.js';
import { looseCount, looseTake } from './loose.js';
import { confirmPop } from './ui.js';
import { $ } from './dom.js';

export const looseAsk = () => new Promise((ok) => {
  const n = looseCount(), p = currentProfile();
  if (!n) return ok();
  confirmPop('Ajouter à ' + p.name + ' ?', (n > 1 ? n + ' titres commencés ou en favori' : '1 titre commencé ou en favori') + ' sur cet appareil, sans profil.', 'Ajouter', () => { looseTake(); ok(); }, true, 'Non');
  const m = [...document.querySelectorAll('.modal.confirm')].pop();
  m._close = () => { m.remove(); kv.set('looseNo', kv.get('looseNo', []).concat(p.id)); ok(); };
  $('.cf-no', m).onclick = m._close;
});
