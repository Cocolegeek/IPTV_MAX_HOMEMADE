// Grands rendez-vous sans affiche « équipe contre équipe » (Formule 1, Tour de France, biathlon, handball…) reconnus au titre du programme.
// Partagé par l'appli et par `tools/sportepg`. Les mois écartent les rediffusions hors saison (un « Tour de France » en décembre).
const plain = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9/]+/g, ' ').trim();
const WORLD = '(coupe du monde|world cup|mondial|mondiaux|championnats? du monde|world champ\\w*)', EURO = '(\\beuro\\b|championnats? d europe|european champ\\w*)';
const re = (s) => new RegExp(s);
// [titre, nom, premier mois, dernier mois] ; une saison peut passer l'année (11 → 3).
const EVENTS = [
  [/(formule 1|formula (1|one)|\bf1\b).*(grand prix|\bgp\b|course|qualif|sprint|\brace\b)/, 'Formule 1', 3, 12],
  [/moto ?gp.*(grand prix|\bgp\b|course|qualif|sprint|\brace\b)/, 'MotoGP', 2, 11],
  [/24 (h|heures) (du|of le) mans/, '24 Heures du Mans', 6, 6], [/\bdakar\b/, 'Dakar', 1, 1], [/rallye.*monte carlo/, 'Rallye Monte-Carlo', 1, 1],
  [/tour de france femmes|tour de france women/, 'Tour de France Femmes', 7, 8], [/tour de france(?! (a la voile|auto))/, 'Tour de France', 7, 7],
  [/tour d italie|\bgiro\b(?!.*lombardia)/, 'Tour d’Italie', 5, 6], [/tour d espagne|\bvuelta\b/, 'Tour d’Espagne', 8, 9], [/paris roubaix/, 'Paris-Roubaix', 4, 4], [/tour des flandres|tour of flanders/, 'Tour des Flandres', 3, 4],
  [/milan san ?remo/, 'Milan-San Remo', 3, 3], [/liege bastogne/, 'Liège-Bastogne-Liège', 4, 4], [/paris nice/, 'Paris-Nice', 3, 3], [/tour de lombardie|il lombardia/, 'Tour de Lombardie', 10, 10], [re('(cyclisme|cycling).*' + WORLD), 'Mondiaux de cyclisme', 8, 10],
  [re('biathlon.*' + WORLD), 'Biathlon', 11, 3], [re('(ski alpin|alpine ski\\w*).*' + WORLD), 'Ski alpin', 10, 3],
  [re('handball.*(' + WORLD + '|' + EURO + '|ligue des champions|champions league)'), 'Handball'], [re('basket.*(' + WORLD + '|' + EURO + '|eurobasket)'), 'Basket'], [/euroligue|euroleague/, 'Euroligue'],
  [re('volley.*(' + WORLD + '|' + EURO + '|ligue des nations)'), 'Volley'], [re('athletisme.*(' + WORLD + '|' + EURO + '|ligue de diamant|diamond league)|diamond league|ligue de diamant'), 'Athlétisme'], [re('natation.*(' + WORLD + '|' + EURO + ')'), 'Natation', 6, 9],
  [/judo.*(tournoi de paris|grand (slam|chelem) (de|a) paris)/, 'Judo', 1, 2], [re('patinage artistique.*(' + WORLD + '|' + EURO + ')'), 'Patinage', 1, 3], [/jeux (olympiques|paralympiques)|(olympic|paralympic) (winter )?games/, 'Jeux olympiques', 2, 3], [/jeux (olympiques|paralympiques)|(olympic|paralympic) games/, 'Jeux olympiques', 7, 9],
  [re('boxe.*' + WORLD), 'Boxe'], [/mma ufc|\bufc \d+/, 'UFC'], [/ryder cup/, 'Ryder Cup', 9, 10], [/vendee globe|route du rhum/, 'Voile', 11, 2],
  [/^(live |en direct |direct )?(handball|basket ball|volley ball|water polo|hockey sur glace)\b.*(\bfrance \/|\/ france\b)/, 'Équipe de France'],
];
// Émissions, films et rétrospectives qui citent l'événement sans le montrer.
const TALKS = /vintage|\bl annee\b|saison|season|retour sur|retro|legend|histoire|history|best of|rewind|classi[cq]|highlights|\bhlts\b|resume|temps forts|magazine|\bshow\b|breakdown|reloaded|flashback|ultimate fighter|on board|tours d honneur|fabrique|debrief|(avant|apres|entre deux) (match|course|combat|courses)|fractionne|home of|preview|review|race to|esports?|documentaire|coulisses|zap|\breplay\b|rediff|les tetes d affiche|termine/;
/** Nom du grand rendez-vous annoncé par ce titre à cette date (ms), ou '' */
export function bigEvent(title, at) {
  const z = plain(title); if (TALKS.test(z)) return '';
  const mo = new Date(at).getMonth() + 1, e = EVENTS.find(([r, , a, b]) => r.test(z) && (!a || (a <= b ? mo >= a && mo <= b : mo >= a || mo <= b)));
  return e ? e[1] : '';
}
