// Lecteur posé dans la fenêtre de l'application : tant que c'est la page qui a le clavier, ses touches sont transmises à mpv, sous leur nom mpv.
const NAMES = { ArrowLeft: 'LEFT', ArrowRight: 'RIGHT', ArrowUp: 'UP', ArrowDown: 'DOWN', Enter: 'ENTER', Escape: 'ESC', Backspace: 'BS', ' ': 'SPACE', PageUp: 'PGUP', PageDown: 'PGDWN', Home: 'HOME', End: 'END', Delete: 'DEL', Tab: 'TAB', ContextMenu: 'MENU', '#': 'SHARP' };
// `input` : touche reçue par Electron (`before-input-event`). '' : rien à transmettre (modificateur seul, raccourci du système).
function mpvKey(input) {
  const k = String(input.key || ''), pad = /^Numpad(\d|Enter)$/.exec(input.code || '');
  if (input.meta) return '';
  let name = pad && /^(\d|Enter)$/.test(k) ? 'KP' + (pad[1] === 'Enter' ? '_ENTER' : pad[1]) : NAMES[k] || ([...k].length === 1 ? k : '');
  if (!name) return '';
  // Majuscule : déjà dans le caractère (Z) ; à dire seulement pour une touche nommée (Maj + flèche).
  if (input.shift && name.length > 1) name = 'Shift+' + name;
  if (input.alt) name = 'Alt+' + name;
  if (input.control) name = 'Ctrl+' + name;
  return name;
}
module.exports = { mpvKey };
