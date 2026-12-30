// Sport en direct, les données : matchs (API publique d'ESPN, sans clé ni garantie officielle) reliés aux chaînes du compte.
// Liaison, de la plus sûre à la moins sûre : 1. le guide du fournisseur annonce l'affiche à cette heure ; 2. la chaîne League Pass de l'équipe ;
// 3. le diffuseur américain donné par ESPN ; 4. une chaîne annonce la compétition sans dire l'affiche ; 5. les chaînes du détenteur des droits en France.
// Seuls les cas 1 à 3 sont « sûrs » (`sure`) : eux seuls ouvrent une chaîne sans demander.
import * as api from './api.js';
import { kv } from './store.js';
import { idbGet, idbSet } from './cache.js';
import { tvData, tvProgs } from './tvguide.js';
import { bigEvent } from './bigevents.js';
import { norm } from './search.js';
import { S } from './state.js';

export const ESPN = 'https://site.api.espn.com/apis/site/v2/sports/';
const H = 3600e3, DAY = 24 * H;

// Un sport : ses adresses ESPN. `day` : une requête par jour ; sinon la journée ou la semaine en cours.
export const SPORTS = [
  { id: 'foot', name: 'Football', src: [{ p: 'soccer/all', day: 1 }] },
  { id: 'nba', name: 'Basket', src: [{ p: 'basketball/nba', day: 1, comp: 'NBA' }] },
  { id: 'rugby', name: 'Rugby', src: [{ p: 'rugby/270559', comp: 'Top 14' }, { p: 'rugby/271937', comp: 'Champions Cup' }, { p: 'rugby/272073', comp: 'Challenge Cup' }, { p: 'rugby/180659', comp: 'Six Nations', nat: 1 }, { p: 'rugby/164205', comp: 'Coupe du monde', nat: 1 }, { p: 'rugby/17567', comp: 'Championnat des nations', nat: 1 }, { p: 'rugby/289234', comp: 'Test-match', nat: 1 }, { p: 'rugby/267979', comp: 'Premiership' }] },
  { id: 'tennis', name: 'Tennis', src: [{ p: 'tennis/atp' }, { p: 'tennis/wta' }] },
];

// ---------- compétitions ----------
// Ordre d'importance pour un public français, nom affiché, et chaînes du détenteur des droits (saison 2026-2027, relevé du 29/12/2026).
// `own` ne sert que si le guide ne dit rien : ces chaînes d'événements n'ont pas de guide chez le fournisseur.
const L1 = { label: 'Ligue 1+', re: /^(match \d+|ligue 1 (la chaine|\d+))$/ }, DZ_ES = { label: 'DAZN', re: /^dazn laliga \d+$/ }, DZ_IT = { label: 'DAZN', re: /^dazn \d+ serie a$/ }, CP = { label: 'Canal+', re: /^canal( foot| sport| live \d+)?$/ };
const EDF = { label: 'TF1 / M6', re: /^(tf1|m6)$/ };
const COMPS = [
  [/^(french )?ligue 1\b/, 'Ligue 1', 1, L1], [/uefa champions league(?!.*(women|qualif))/, 'Ligue des champions', 2, CP], [/fifa world cup(?!.*qualif)/, 'Coupe du monde', 0], [/^(uefa )?euro(pean championship)?\b(?!.*(under|u ?\d\d|qualif))/, 'Euro', 0],
  [/trophee des champions|french super ?cup/, 'Trophée des champions', 1], [/uefa super cup/, 'Supercoupe d’Europe', 2], [/^(fifa )?club world cup/, 'Coupe du monde des clubs', 2], [/^(uefa )?women s euro\b(?!.*qualif)/, 'Euro féminin', 3], [/^fifa women s world cup(?!.*qualif)/, 'Coupe du monde féminine', 3], [/^copa america\b/, 'Copa América', 4], [/^spanish supercopa|supercopa de espana/, 'Supercoupe d’Espagne', 5], [/^italian super ?c|supercoppa/, 'Supercoupe d’Italie', 5],
  [/^(ucl|uel|uecl) qualif|^uefa .*qualif/, 'Qualifications européennes', 7], [/^wcq\b/, 'Qualifications Coupe du monde', 7], [/^euro.*qualif/, 'Qualifications Euro', 7],
  [/^(english )?premier league/, 'Premier League', 3, CP], [/coupe de france/, 'Coupe de France', 3], [/la ?liga(?! ?(2|hypermotion))|spanish primera(?! rfef)/, 'Liga', 4, DZ_ES], [/europa league/, 'Ligue Europa', 4, CP], [/^uefa nations league/, 'Ligue des nations', 3],
  [/italian serie a|^serie a$/, 'Serie A', 5, DZ_IT], [/^(german )?bundesliga$/, 'Bundesliga', 5], [/conference league/, 'Ligue Conférence', 6, CP], [/ligue 2/, 'Ligue 2', 7], [/fa cup/, 'FA Cup', 7], [/(carabao|league) cup/, 'League Cup', 7],
  [/copa del rey/, 'Coupe du Roi', 8], [/coppa italia/, 'Coupe d’Italie', 8], [/dfb.pokal|german cup/, 'Coupe d’Allemagne', 8], [/scottish prem/, 'Championnat écossais', 11], [/^(english )?(efl |league )?championship$/, 'Championship', 12], [/^(caf )?africa cup of nations(?!.*qualif)/, 'CAN', 3],
  [/portuguese (primeira|liga)|^primeira liga/, 'Championnat portugais', 10], [/super lig|turkish/, 'Süper Lig', 10], [/eredivisie/, 'Eredivisie', 10], [/friendly/, 'Match amical', 9], [/world cup.*qualif/, 'Qualifications Coupe du monde', 7],
];
const CLUBS = /^(paris saint germain|paris fc|marseille|lyon|as monaco|monaco|lille|(rc )?lens|nice|(stade )?rennes|(rc )?strasbourg|brest|toulouse|nantes)$/;
export function compOf(sport, note) {
  if (sport !== 'foot') return { name: note, rank: { NBA: 2, 'Top 14': 2, 'Champions Cup': 3, 'Six Nations': 1, NFL: 5, NHL: 7, 'Challenge Cup': 8, Premiership: 9, 'Coupe du monde': 1, 'Championnat des nations': 3, 'Test-match': 7 }[note] || 9, own: null };
  const n = norm(note), c = COMPS.find(([re]) => re.test(n));
  // La finale d'une coupe nationale est un grand rendez-vous, pas ses tours précédents.
  return c ? { name: c[1], rank: (c[2] === 7 || c[2] === 8) && /\bfinal$/.test(n) ? 5 : c[2], own: c[3] || null } : { name: String(note || 'Football'), rank: 20, own: null };
}
// Programmes sans affiche (« Basket-ball : NBA », « Football : Ligue 2 ») : la compétition qu'ils annoncent.
const GENERIC = [[/\bnba\b/, 'NBA'], [/\bnfl\b|football americain/, 'NFL'], [/\bnhl\b|hockey sur glace/, 'NHL'], [/top 14/, 'Top 14'], [/champions cup/, 'Champions Cup'], [/challenge cup/, 'Challenge Cup'], [/six nations/, 'Six Nations'],
  [/ligue 2/, 'Ligue 2'], [/ligue 1/, 'Ligue 1'], [/coupe de france/, 'Coupe de France'], [/bundesliga(?! 2)/, 'Bundesliga'], [/super lig/, 'Süper Lig'], [/championnat du portugal|liga portugal/, 'Championnat portugais'], [/ligue des champions/, 'Ligue des champions'],
  [/coupe de la ligue anglaise/, 'League Cup'], [/fa cup/, 'FA Cup'], [/championship/, 'Championship'], [/coupe d allemagne/, 'Coupe d’Allemagne'],
  [/united cup/, 'United Cup'], [/open d australie|australian open/, 'Open d’Australie'], [/roland garros|french open/, 'Roland-Garros'], [/wimbledon/, 'Wimbledon'], [/\bus open\b/, 'US Open'], [/coupe davis|davis cup/, 'Coupe Davis'], [/(atp|wta) finals|masters (atp|wta)/, 'Finales ATP et WTA']];

// ---------- équipes ----------
// Pays : ESPN les donne en anglais, le guide et l'écran les veulent en français.
const PAYS = { germany: 'Allemagne', england: 'Angleterre', argentina: 'Argentine', australia: 'Australie', austria: 'Autriche', belgium: 'Belgique', brazil: 'Brésil', cameroon: 'Cameroun', canada: 'Canada', chile: 'Chili', colombia: 'Colombie', 'south korea': 'Corée du Sud', 'ivory coast': 'Côte d’Ivoire', croatia: 'Croatie', denmark: 'Danemark', egypt: 'Égypte', spain: 'Espagne', 'united states': 'États-Unis', finland: 'Finlande', georgia: 'Géorgie', greece: 'Grèce', hungary: 'Hongrie', ireland: 'Irlande', 'republic of ireland': 'Irlande', 'northern ireland': 'Irlande du Nord', iceland: 'Islande', israel: 'Israël', italy: 'Italie', japan: 'Japon', luxembourg: 'Luxembourg', morocco: 'Maroc', mexico: 'Mexique', norway: 'Norvège', 'new zealand': 'Nouvelle-Zélande', wales: 'Pays de Galles', netherlands: 'Pays-Bas', poland: 'Pologne', 'czech republic': 'Tchéquie', czechia: 'Tchéquie', romania: 'Roumanie', scotland: 'Écosse', senegal: 'Sénégal', serbia: 'Serbie', slovakia: 'Slovaquie', slovenia: 'Slovénie', sweden: 'Suède', switzerland: 'Suisse', tunisia: 'Tunisie', turkey: 'Turquie', turkiye: 'Turquie', ukraine: 'Ukraine', algeria: 'Algérie', 'south africa': 'Afrique du Sud', 'saudi arabia': 'Arabie saoudite', albania: 'Albanie', fiji: 'Fidji', samoa: 'Samoa', tonga: 'Tonga', uruguay: 'Uruguay', ecuador: 'Équateur', peru: 'Pérou', iraq: 'Irak' };
// Écritures courtes utilisées par les guides.
const ALIAS = { 'tottenham hotspur': ['spurs'], 'manchester united': ['man united', 'man utd', 'manchester utd'], 'manchester city': ['man city'], 'wolverhampton wanderers': ['wolves'], 'paris saint germain': ['psg', 'paris sg'], 'sheffield united': ['sheff utd'], 'sheffield wednesday': ['sheff wed'],
  middlesbrough: ['m boro'], 'aston villa': ['a villa'], 'queens park rangers': ['qpr'], 'west bromwich albion': ['west brom'], internazionale: ['inter', 'inter milan'], 'ac milan': ['milan ac'], 'stade toulousain': ['toulouse'], 'stade rochelais': ['la rochelle'], 'bordeaux begles': ['ubb'], 'rc toulonnais': ['toulon'], marseille: ['om'], lyon: ['ol'], 'stade francais paris': ['stade francais'], 'paris fc': ['paris fc'],
  barcelona: ['barcelone', 'fc barcelone', 'barca'], napoli: ['naples'], sevilla: ['seville'], 'as roma': ['rome', 'as rome', 'roma'], 'club brugge': ['bruges'], 'eintracht frankfurt': ['francfort'], 'bayern munich': ['bayern'], 'fc cologne': ['cologne', 'koln'], 'sporting cp': ['sporting portugal', 'sporting lisbonne'], 'red star belgrade': ['etoile rouge'], 'fc copenhagen': ['copenhague'], 'atletico madrid': ['atletico', 'atletico de madrid'], 'real madrid': ['real madrid'], 'borussia monchengladbach': ['gladbach', 'mgladbach'], 'borussia dortmund': ['dortmund'], 'bayer leverkusen': ['leverkusen'], 'rb leipzig': ['leipzig'], genoa: ['genes'], torino: ['turin'], fiorentina: ['florence'], 'fc porto': ['porto'], 'psv eindhoven': ['psv'],
  'olympique lyonnais': ['lyon', 'ol'], 'nottingham forest': ['forest', 'nottm forest'], 'athletic club': ['athletic bilbao', 'bilbao'], 'los angeles lakers': ['la lakers'], 'philadelphia 76ers': ['sixers'], 'real betis': ['betis'], 'dundee united': ['dundee utd'], 'west ham united': ['west ham'], 'leeds united': ['leeds utd'] };
// Mots trop courants pour désigner un club à eux seuls.
const WEAK = new Set('fc cf ac as sc rc afc club city united utd town real athletic atletico county rovers wanderers albion hove de du des la le les los las the and et of st saint san sporting stade union women olympique new north south west east state golden rugby team academy deportivo paris manchester madrid milan bristol sheffield dundee glasgow london istanbul belgrade borussia bayer eintracht real red star'.split(' '));
const TWO = /(trail blazers|red sox|maple leafs|golden knights|blue jackets|red wings)$/;
const has = (text, key) => (' ' + text + ' ').indexOf(' ' + key + ' ') >= 0;
export function teamKeys(name, us) {
  const n = norm(name), out = [n].concat(ALIAS[n] || []);
  // Sports américains : le surnom, jamais la ville (Boston, New York ou Miami ont une équipe dans chaque sport).
  if (us) return out.concat(nick(name));
  if (PAYS[n]) out.push(norm(PAYS[n]));
  n.split(' ').forEach((w) => { if (w.length > 3 && !WEAK.has(w)) out.push(w); });
  return out.filter((x, i, a) => x && a.indexOf(x) === i);
}
export const nick = (name) => { const n = norm(name), t = TWO.exec(n); return t ? t[1] : n.split(' ').pop(); };
// Surnom affiché, avec sa majuscule (« Hawks », « Trail Blazers »).
export const nickName = (name) => nick(name).replace(/(^|\s)\S/g, (c) => c.toUpperCase());
const frName = (n) => PAYS[norm(n)] || n;

// ---------- matchs (ESPN) ----------
const lum = (c) => { const v = parseInt(c, 16); return (0.299 * (v >> 16) + 0.587 * ((v >> 8) & 255) + 0.114 * (v & 255)) / 255; };
// Couleur d'équipe exploitable en fond : ni blanche ni presque noire.
const teamColor = (t) => { const ok = (c) => /^[0-9a-f]{6}$/i.test(c || '') && lum(c) > 0.07 && lum(c) < 0.8; return ok(t.color) ? '#' + t.color : ok(t.alternateColor) ? '#' + t.alternateColor : '#3a4152'; };
export const side = (c) => { const t = c.team || {}; return { n: frName(t.displayName || t.name || ''), en: t.displayName || t.name || '', s: frName(t.shortDisplayName || t.displayName || ''), logo: t.logo || '', c: teamColor(t), score: c.score == null ? '' : String(c.score) }; };
// Tennis : un joueur (drapeau, jeux de chaque set) ; seuls les simples dont les deux joueurs sont connus sont gardés.
const player = (c) => { const a = c.athlete || {}, n = a.displayName || ''; return { n, en: n, s: a.shortName || n, logo: (a.flag && a.flag.href) || '', c: '#3a4152', score: (c.linescores || []).map((x) => +x.value || 0).join(' '), win: c.winner === true }; };
const tennisComp = (n) => { const g = GENERIC.find(([re]) => re.test(norm(n))); return g ? g[1] : String(n || 'Tennis').replace(/ presented by.*$/i, ''); };
function tennisEvents(json) {
  const out = [];
  ((json && json.events) || []).forEach((e) => (e.groupings || []).forEach((g) => { if (/singles/i.test((g.grouping && g.grouping.displayName) || '')) (g.competitions || []).forEach((c) => {
    const ty = (c.status && c.status.type) || {}, t = Date.parse(c.date), p = c.competitors || []; if (!t || p.length !== 2 || /CANCELED|ABANDONED|WALKOVER/.test(ty.name || '')) return;
    const home = player(p.find((x) => x.homeAway === 'home') || p[0]), away = player(p.find((x) => x.homeAway === 'away') || p[1]), comp = tennisComp(e.name);
    if (!home.n || !away.n || home.n === 'TBD' || away.n === 'TBD') return;
    const slam = /Open d’Australie|Roland|Wimbledon|US Open/.test(comp);
    out.push({ id: 'tennis' + c.id, sport: 'tennis', t, home, away, comp, rank: slam ? 3 : 6, own: null, off: /POSTPONED|SUSPENDED|DELAYED/.test(ty.name || ''), state: ty.state === 'in' ? 'in' : ty.state === 'post' ? 'post' : 'pre', clock: ty.state === 'in' && c.status.period ? 'Set ' + c.status.period : '', us: [] });
  }); }));
  return out;
}
function clockOf(sport, st) {
  const k = (st.type && st.type.name) || '', p = +st.period || 0;
  if (/HALF_?TIME/.test(k)) return 'Mi-temps';
  if (sport === 'foot') return String(st.displayClock || '').replace(/'\s*\+/, '+').replace(/'?$/, '’');
  if (sport === 'rugby') return st.displayClock && st.displayClock !== '0:00' ? String(st.displayClock).replace(/:\d+$/, '').replace(/'?$/, '’') : '';
  const num = sport === 'nhl' ? 3 : 4, name = p > num ? 'Prol.' : (sport === 'nhl' ? 'P' : 'QT') + p;
  if (/END_PERIOD/.test(k)) return 'Fin ' + name;
  return p ? name + (st.displayClock && st.displayClock !== '0.0' ? ' · ' + st.displayClock : '') : '';
}
export function parseEvents(sport, src, json) {
  if (sport === 'tennis') return tennisEvents(json);
  const out = [];
  ((json && json.events) || []).forEach((e) => {
    const c = (e.competitions || [])[0], st = (c && c.status) || e.status || {}, ty = st.type || {};
    if (!c || !c.competitors || c.competitors.length !== 2 || !c.competitors[0].team || !c.competitors[1].team) return;
    if (/CANCELED|ABANDONED|FORFEIT/.test(ty.name || '')) return;
    const home = side(c.competitors.find((x) => x.homeAway === 'home') || c.competitors[0]), away = side(c.competitors.find((x) => x.homeAway === 'away') || c.competitors[1]);
    const comp = compOf(sport, src.comp || c.altGameNote || ''), t = Date.parse(e.date);
    if (!t || !home.n || !away.n) return;
    // Équipe de France : toujours montrée, amicaux et qualifications compris, et en tête.
    const bleus = [home.en, away.en].some((n) => /^france( women| w)?$/i.test(n));
    // Club français en tour préliminaire européen : montré aussi.
    if (comp.name === 'Qualifications européennes' && [home.en, away.en].some((n) => CLUBS.test(norm(n)))) comp.rank = 4;
    // ESPN confond parfois un club et un pays (Vannes, affiché avec le drapeau du Vanuatu) : pas de drapeau pour un club.
    if (sport === 'rugby' && !src.nat) [home, away].forEach((x) => { if (/\/countries\//.test(x.logo)) x.logo = ''; });
    out.push({ id: sport + e.id, p: src.p, eid: e.id, sport, t, home, away, comp: comp.name, rank: bleus ? Math.min(comp.rank, 1) : comp.rank, own: comp.own || (bleus && sport === 'foot' ? EDF : null), off: /POSTPONED|DELAYED|SUSPENDED/.test(ty.name || ''), state: ty.state === 'in' ? 'in' : ty.state === 'post' ? 'post' : 'pre', clock: ty.state === 'in' ? clockOf(sport, st) : '',
      us: [].concat(...(c.geoBroadcasts || []).filter((g) => g.market && g.market.type === 'National').map((g) => (g.media && g.media.shortName) || '')).filter(Boolean) });
  });
  return out;
}
// Journée ESPN : date américaine (un match de 1 h du matin à Paris appartient à la veille).
const usDay = (t) => new Date(t - 5 * H).toISOString().slice(0, 10).replace(/-/g, '');
const mem = new Map(); // adresse → { at, v, p }
// Matchs gardés sur l'appareil : la page s'ouvre aussitôt avec les derniers reçus, puis se met à jour.
const KEPT = 'spfeeds';
let ready = null, saveT = 0;
const restore = () => ready || (ready = idbGet(KEPT).then((l) => { (l || []).forEach(([u, e]) => { if (!mem.has(u)) mem.set(u, e); }); }));
const save = () => { if (!saveT) saveT = setTimeout(() => { saveT = 0; const min = Date.now() - DAY; idbSet(KEPT, [...mem].filter(([, e]) => !e.p && e.at > min).map(([u, e]) => [u, { at: e.at, v: e.v }])); }, 4000); };
// Un direct gardé trop longtemps n'est pas montré comme tel : sans score après 90 s, retiré après 10 minutes.
const aged = (e) => { const age = Date.now() - e.at; if (age < 90e3) return e.v; return e.v.filter((m) => m.state !== 'in' || age < 10 * 60e3).map((m) => (m.state === 'in' ? { ...m, clock: '', home: { ...m.home, score: '' }, away: { ...m.away, score: '' } } : m)); };
const urlOf = (src, day) => ESPN + src.p + '/scoreboard' + (day ? '?dates=' + day + '&limit=500' : '');
async function feed(sport, src, day) {
  await restore();
  const u = urlOf(src, day), hit = mem.get(u);
  if (hit && hit.p) return hit.p;
  if (hit && Date.now() - hit.at < (hit.v.some((m) => m.state === 'in' || (m.state === 'pre' && m.t < Date.now() + 5 * 60e3)) ? 40e3 : 10 * 60e3)) return hit.v;
  const p = (async () => {
    try {
      const get = fetch(u).then((r) => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
      const v = parseEvents(sport, src, await Promise.race([get, new Promise((_, no) => setTimeout(() => no(new Error('délai')), 9000))]));
      mem.set(u, { at: Date.now(), v }); save(); return v;
    } catch (e) { if (hit) { const old = aged(hit); mem.set(u, { at: Date.now() - 9 * 60e3, v: old }); return old; } mem.delete(u); throw e; }
  })();
  mem.set(u, { at: hit ? hit.at : 0, v: hit ? hit.v : [], p });
  return p;
}
// Adresses à lire pour un sport (ou tous) sur `days` jours.
function jobsOf(id, days) {
  const now = Date.now(), jobs = [], ds = [usDay(now - 8 * H)]; // au petit matin, les matchs américains en cours datent encore de la veille
  for (let i = 0; i < days; i++) { const d = usDay(now + i * DAY); if (ds.indexOf(d) < 0) ds.push(d); }
  SPORTS.filter((s) => !id || s.id === id).forEach((s) => s.src.forEach((x) => { if (!x.day) jobs.push([s.id, x]); else ds.forEach((d) => jobs.push([s.id, x, d])); }));
  return jobs;
}
function sorted(lists, days) {
  const now = Date.now(), seen = new Set(), pairs = new Map();
  // ESPN annonce parfois deux fois la même affiche (équipes inversées, horaire à quelques minutes près) : une seule est gardée.
  const twice = (m) => { const k = m.sport + [m.home.en, m.away.en].map((n) => norm(n).replace(/ begles$/, '')).sort().join('|'), t = pairs.get(k); pairs.set(k, m.t); return t != null && Math.abs(m.t - t) < 3 * H; };
  return [].concat(...lists).filter((m) => !seen.has(m.id) && seen.add(m.id) && m.t < now + (days + 0.5) * DAY && (m.state === 'in' || m.t > now - 8 * H)).sort((a, b) => a.t - b.t || a.rank - b.rank).filter((m) => !twice(m));
}
// Matchs déjà en mémoire, sans attendre ; null si rien.
export function peekMatches(id, days) {
  const l = sorted(jobsOf(id, days).map(([, x, d]) => mem.get(urlOf(x, d))).filter((e) => e && e.at).map(aged), days);
  return l.length ? l : null;
}
// Matchs d'un sport (ou de tous) sur `days` jours. Échoue seulement si aucune adresse ne répond.
export async function matches(id, days) {
  const res = await Promise.all(jobsOf(id, days).map(([s, x, d]) => feed(s, x, d).catch(() => null)));
  if (res.every((r) => !r)) throw new Error('matchs');
  return sorted(res.filter(Boolean), days);
}
export const loadKept = restore;

// ---------- chaînes du compte ----------
// Chaque version (HD, FHD…) est rangée par pays et par nom : une même chaîne regroupée peut contenir des versions de plusieurs pays.
export function channelIndex(live) {
  const by = new Map();
  live.forEach((x) => (x.vars && x.vars.length ? x.vars : [null]).forEach((v) => {
    const raw = String((v || x).name || ''), m = /^\s*[|[(]\s*([^|\])]{1,24}?)\s*[|\])]\s*/.exec(raw);
    const tag = norm(m ? m[1] : ''), cc = !tag || tag === 'fr' || tag === 'fra' || tag === 'france' || /^ligue 1/.test(tag) ? 'FR' : tag === 'usa' ? 'US' : tag.toUpperCase();
    const base = norm(raw.slice(m ? m[0].length : 0).replace(/[([][^)\]]*[)\]]?/g, ' ')).replace(/\b(uhd|fhd|hd|sd|low|4k|8k|hevc|hdr|bkp|backup|raw|vip|50 ?fps|60 ?fps)\b/g, ' ').replace(/\s+/g, ' ').trim();
    if (!base) return;
    const k = cc + '|' + base; let e = by.get(k);
    if (!e) by.set(k, e = { k, cc, base, src: x, vars: [] });
    if (e.src === x) e.vars.push(v || { id: x.id, name: x.name });
  }));
  const list = [...by.values()];
  // Élément lisible : la chaîne d'origine, limitée aux versions du bon pays.
  list.forEach((e) => { const x = e.src; e.item = x.vars && e.vars.length < x.vars.length ? { ...x, id: e.vars[0].id, name: e.vars[0].name, vars: e.vars.length > 1 ? e.vars : undefined } : x; });
  return list;
}
const ctx = () => { if (!S.spx || S.spx.cat !== S.cat) { const list = channelIndex(S.cat.live); S.spx = { cat: S.cat, list, near: list.filter(linkable) }; } return S.spx; };
const index = () => ctx().list;

// ---------- guide ----------
// Chaînes dont le guide annonce des matchs, dans l'ordre de lecture : les plus utiles d'abord.
const GUIDE = [
  ['FR', /^canal (sport|foot|live \d+|sport 360|premier league)$|^canal$/], ['FR', /^bein sports( max)? \d+$/], ['FR', /^la chaine l equipe$|^l equipe$/], ['FR', /^rmc sport \d$|^eurosport \d$|^ligue 1 la chaine$|^dazn \d$/],
  ['UK', /^sky sports (main events?|football|premier league|action|nfl|mix|tennis|f1|arena)$|^sky sports$|^tnt sports \d$/], ['US', /^nba tv$|^nfl network$|^nhl network$|^nfl red ?zone$/],
  ['FR', /^(tf1|france [23]|m6|w9|tmc)$/],
];
const TTL = 12 * H, EMPTY_TTL = 48 * H;
const sig = () => { let n = 7; const s = (S.acct && S.acct.server + '|' + S.acct.user) || ''; for (let i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) | 0; return n; };
const NOISE = /^\s*(termin[ée]e?|[àa] venir|avant.match|apr[èe]s.match|entre deux)\b|highlights|r[ée]sum[ée]|\breplay\b|rediff|\bextra\b|showtime|\bgold\b|classic/i;
const LIVE_RE = /^\s*(live|en direct|direct)\s*[:\-–]\s*/i;
// Un programme utile : une affiche, une compétition connue ou un direct annoncé.
const useful = (e) => !NOISE.test(e.title) && (/ [/@–-] | vs?\.? | contre /i.test(e.title) || LIVE_RE.test(e.title) || GENERIC.some(([re]) => re.test(norm(e.title))));
let guide = null, scanning = null;
// Guide du fournisseur, complété par le guide libre (Canal+ Live, Ligue 1+…) rattaché aux chaînes du compte.
let extra = { data: null, cat: null, list: [], both: null, own: null };
export function guideState() {
  const own = (guide && guide.flat) || [], d = tvData();
  if (d && S.cat && (extra.data !== d || extra.cat !== S.cat)) extra = { data: d, cat: S.cat, list: tvProgs(d, new Map(index().map((e) => [e.k, e]))), both: null, own: null };
  if (!extra.list.length || extra.cat !== S.cat) return { list: own, busy: !!scanning };
  if (extra.own !== own || extra.n !== own.length) { extra.own = own; extra.n = own.length; extra.both = own.concat(extra.list); }
  return { list: extra.both, busy: !!scanning };
}
function flatten() {
  const ix = new Map(index().map((e) => [e.k, e]));
  guide.flat = [];
  Object.keys(guide.ch).forEach((k) => { const e = ix.get(k); if (e) guide.ch[k].l.forEach((p) => guide.flat.push({ ch: e, s: p[0] * 1000, e: p[1] * 1000, title: p[2], desc: p[3] || '' })); });
}
// Lit le guide des chaînes de sport, les chaînes une par une (file de `quiet`) ; `step` est appelé quand de nouveaux programmes arrivent, `hold` dit d'attendre (lecture en cours).
const RETRY = 30 * 60e3;
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
export function scanGuide(step, hold = () => false) {
  if (scanning && scanning.id === sig()) { if (step && scanning.steps.indexOf(step) < 0) scanning.steps.push(step); return scanning.p; }
  if (!S.acct || S.acct.demo || !S.cat) return Promise.resolve();
  const id = sig(), acct = S.acct;
  if (!guide || guide.sig !== id || guide.cat !== S.cat) {
    const c = kv.get('sportGuide', null), ok = c && c.sig === id;
    guide = { sig: id, cat: S.cat, ch: ok ? c.ch : {}, ko: (ok && c.ko) || 0, flat: [] };
    flatten();
  }
  const now = Date.now(), todo = [], g = guide;
  // Serveur qui refuse le guide : on n'insiste pas avant une demi-heure.
  if (now - g.ko < RETRY) return Promise.resolve();
  // Chaînes déjà décrites par le guide libre : rien à demander au fournisseur.
  guideState(); const free = new Set(extra.cat === S.cat ? extra.list.filter((p) => !p.unsure).map((p) => p.ch.k) : []);
  GUIDE.forEach(([cc, re]) => index().forEach((e) => { if (e.cc !== cc || !re.test(e.base) || free.has(e.k) || todo.indexOf(e) >= 0) return; const c = g.ch[e.k]; if (!c || now - c.at > (c.l.length || c.n ? TTL : EMPTY_TTL)) todo.push(e); }));
  if (!todo.length) return Promise.resolve();
  const steps = step ? [step] : [], tell = () => steps.forEach((f) => { try { f(); } catch { /* vue fermée */ } });
  const mine = () => g === guide && S.acct === acct && sig() === id, save = () => { if (mine()) kv.set('sportGuide', { sig: id, ch: g.ch, ko: g.ko }); };
  let i = 0, bad = 0, done = 0;
  const one = async (e) => {
    // Toutes les versions n'ont pas de guide : la HD d'abord, puis une autre au plus.
    const ids = e.vars.slice().sort((a, b) => /\bHD\b/.test(b.name) - /\bHD\b/.test(a.name)).slice(0, 2);
    let l = null;
    for (let n = 0; n < ids.length && !(l && l.length) && bad < 3 && mine(); n++) { const r = await api.epgDays(acct, ids[n].id); if (r) { l = r; bad = 0; } else bad++; }
    if (!l || !mine()) return; // serveur muet : on réessaiera, sans retenir « pas de guide »
    const t0 = Date.now() / 1000 - 3600, keep = l.filter((p) => p.end > t0 && p.start < t0 + 6 * 86400 && useful(p)).map((p) => [p.start, p.end, String(p.title).slice(0, 90), / [/@-] | v /.test(p.title) ? '' : String(p.desc || '').slice(0, 200)]);
    g.ch[e.k] = { at: Date.now(), n: l.length, l: keep };
    if (++done % 12 === 0) save();
    if (keep.length) { flatten(); tell(); }
  };
  const worker = async () => { while (i < todo.length && bad < 3 && mine()) { if (hold()) { await wait(4000); continue; } await one(todo[i++]); } };
  const me = { id, steps };
  const end = () => { if (scanning === me) scanning = null; if (bad >= 3) g.ko = Date.now(); save(); if (mine()) tell(); };
  scanning = me;
  return (me.p = Promise.all([worker(), worker()]).then(end, end));
}

// ---------- liaison match → chaînes ----------
const US_NET = { 'NBA TV': /^nba tv$/, ESPN: /^espn$/, ESPN2: /^espn 2$/, ESPNU: /^espn u$/, TNT: /^tnt$/, ABC: /^abc( hd)?$/, NBC: /^nbc( \d.*)?$/, FOX: /^fox( hd)?$/, FS1: /^(fs1|fox sports 1)$/, CBS: /^cbs$/, TBS: /^tbs$/, 'NFL Net': /^nfl network$/, 'NFL Network': /^nfl network$/, 'NHL Net': /^nhl network$/, 'NHL Network': /^nhl network$/ };
const CC_RANK = { FR: 0, UK: 1, US: 2 };
// Chaînes qui peuvent être reliées sans le guide : tri fait une fois par catalogue.
const linkable = (e) => /^nba league pass \d+ /.test(e.base) || (e.cc === 'US' && Object.keys(US_NET).some((k) => US_NET[k].test(e.base))) || (e.cc === 'FR' && [L1, DZ_ES, DZ_IT, CP, EDF].some((o) => o.re.test(e.base)));
// Le programme couvre-t-il ce coup d'envoi ? L'antenne ouvre avant (jusqu'à 95 min pour un direct annoncé), une rediffusion tombe à une autre heure.
const covers = (p, m) => p.s <= m.t + 20 * 60e3 && p.s >= m.t - (LIVE_RE.test(p.title) ? 95 : 65) * 60e3 && p.e >= m.t + 40 * 60e3;
const title = (p) => (p.x == null ? (p.x = norm(p.title)) : p.x), full = (p) => (p.y == null ? (p.y = norm(p.title + ' ' + (p.desc || ''))) : p.y);
export const US = /^(nba|nfl|nhl)$/;
const keysOf = (t, sport) => t.k || (t.k = teamKeys(t.en, US.test(sport)));
const named = (z, m) => keysOf(m.home, m.sport).some((k) => has(z, k)) && keysOf(m.away, m.sport).some((k) => has(z, k));
const names = (p, m) => named(title(p), m);
// Sport annoncé par le titre : un programme d'un autre sport ne montre jamais ce match (Paris et Toulouse jouent aussi au rugby).
const KIND = { foot: /\bfootball\b(?! americain)|soccer|ligue [12]\b|premier league|\bpl\b|\befl\b|la ?liga|serie a\b|bundesliga|fa cup|carabao|uefa|europa league|coupe de france|\bmls\b/, nba: /\bnba\b|basket/, nfl: /\bnfl\b|football americain|super bowl/, nhl: /\bnhl\b|hockey/, rugby: /rugby|top 14|champions cup|challenge cup|six nations|pro d2/,
  tennis: /tennis|\batp\b|\bwta\b|united cup|roland garros|wimbledon/,
  autre: /\bdarts?\b|flechettes|handball|\bufc\b|\bmma\b|one championship|boxing|\bboxe\b|snooker|cricket|iihf|cyclisme|biathlon|volley|euroleague|euroligue|\bncaa\b|college|golf|moto ?gp|formul[ae]|futsal|beach/ };
const kinds = (p) => p.kd || (p.kd = Object.keys(KIND).filter((k) => KIND[k].test(title(p))));
// Autre catégorie d'âge ou de sexe que le match, et émissions qui parlent d'un match sans le montrer.
const TEAM2 = /\b(women|womens|feminine?s?|ladies|wsl|girls|u ?(16|17|18|19|20|21|23)|pl2|youth|juniors?|espoirs|reserves?)\b/, TALK = /\b(g league|summer league|playback|shot clock|hlts|hls|magazine|special|preview|review|countdown|goals show|total access|on the fly|show|legends?|retro|best of|news)\b/;
const shows = (p, m) => { const k = kinds(p), z = title(p); return (!k.length || k.indexOf(m.sport) >= 0) && !TALK.test(z) && (!TEAM2.test(z) || TEAM2.test(norm(m.home.en + ' ' + m.comp))); };
// Titre réduit à une compétition (« Football : Ligue 2 ») : '' si rien d'autre n'est dit, 'multiplex' si plusieurs terrains, null si le titre parle d'autre chose.
const bare = (z, re) => { const x = z.replace(re, ' ').replace(/\b(live|en|direct|football|basket|ball|basketball|rugby|hockey|sur|glace|americain|efl|sky|bet|match|saison|reguliere|regular|season|journee|\d+(e|eme|re)?|j\d+|a|determiner)\b/g, ' ').replace(/\s+/g, ' ').trim(); return !x ? '' : /^(multiplex|multi|le multiplex)$/.test(x) ? 'multiplex' : null; };
/** Chaînes d'un match, la meilleure d'abord : { item, cc, sure, why, at } */
export function linkMatch(m, all, ix = ctx().near, progs = guideState().list) {
  if (m.fix) return m.fix;
  const out = [], put = (e, o) => { if (!out.some((x) => x.k === e.k)) out.push({ k: e.k, item: e.item, cc: e.cc, ...o }); };
  const near = progs.filter((p) => covers(p, m) && shows(p, m)), rank = (a, b) => (CC_RANK[a.ch.cc] || 0) - (CC_RANK[b.ch.cc] || 0);
  // L'affiche est dans le titre : c'est ce match, sauf si le même programme en nomme plusieurs.
  near.filter((p) => names(p, m)).sort(rank).forEach((p) => put(p.ch, { sure: !p.unsure && !all.some((o) => o !== m && o.id !== m.id && o.sport === m.sport && covers(p, o) && names(p, o)), why: 'guide', at: p.s }));
  // Elle n'est que dans le résumé : sûre seulement si le titre annonce bien la compétition et que le résumé ne cite qu'un match.
  near.filter((p) => !names(p, m) && p.desc && named(full(p), m)).sort(rank).forEach((p) => { const c = GENERIC.find(([re]) => re.test(title(p))); if (c && c[1] === m.comp) put(p.ch, { sure: bare(title(p), c[0]) === '' && all.filter((o) => o.sport === m.sport && covers(p, o) && named(full(p), o)).length < 2, why: 'guide', at: p.s }); });
  if (m.sport === 'nba') [m.home, m.away].forEach((t) => ix.forEach((e) => { if (/^nba league pass \d+ /.test(e.base) && has(e.base, nick(t.en))) put(e, { sure: true, why: 'equipe', team: t.s }); }));
  // Un diffuseur national partagé entre plusieurs matchs au même moment (dimanche NFL) dépend de la région : pas sûr.
  (m.us || []).forEach((n) => { const re = US_NET[n] || US_NET[String(n).toUpperCase()]; if (re) { const e = ix.find((x) => x.cc === 'US' && re.test(x.base)); if (e) put(e, { sure: !all.some((o) => o.id !== m.id && Math.abs(o.t - m.t) < 2 * H && (o.us || []).indexOf(n) >= 0), why: 'us' }); } });
  // Compétition annoncée sans l'affiche : sûre seulement si un seul match de la compétition commence à cette heure.
  near.forEach((p) => {
    if (names(p, m)) return;
    const c = GENERIC.find(([re]) => re.test(title(p))); if (!c || c[1] !== m.comp) return;
    const b = bare(title(p), c[0]); if (b === null) return;
    put(p.ch, { sure: !b && p.s >= m.t - 25 * 60e3 && all.filter((o) => o.comp === m.comp && covers(p, o)).length === 1, why: 'compet', at: p.s });
  });
  if (m.own && !out.some((x) => x.sure || x.why === 'guide')) ix.forEach((e) => { if (e.cc === 'FR' && m.own.re.test(e.base)) put(e, { sure: false, why: 'droits', label: m.own.label }); });
  // Le sûr d'abord ; à égalité, l'ordre d'ajout (guide français, puis étranger, puis équipe, puis diffuseur américain).
  return out.map((x, i) => [x, i]).sort((a, b) => (b[0].sure - a[0].sure) || a[1] - b[1]).map((x) => x[0]);
}
// Rencontres par pays annoncées en direct par le guide (« LIVE: United Cup Tennis: FRA v GBR ») : l'API des matchs ne les a pas.
const IOC = { cro: 'Croatie', kaz: 'Kazakhstan', sui: 'Suisse', pol: 'Pologne', gbr: 'Grande-Bretagne', fra: 'France', ger: 'Allemagne', usa: 'États-Unis', ned: 'Pays-Bas', cze: 'Tchéquie', gre: 'Grèce', den: 'Danemark', aus: 'Australie', arg: 'Argentine', bel: 'Belgique', can: 'Canada', ita: 'Italie', esp: 'Espagne', nor: 'Norvège', jpn: 'Japon', chn: 'Chine', bra: 'Brésil', chi: 'Chili', bul: 'Bulgarie', srb: 'Serbie', aut: 'Autriche', swe: 'Suède', fin: 'Finlande', ukr: 'Ukraine', rou: 'Roumanie', por: 'Portugal', svk: 'Slovaquie', slo: 'Slovénie', hun: 'Hongrie', tur: 'Turquie', kor: 'Corée du Sud', ind: 'Inde', col: 'Colombie', per: 'Pérou', ecu: 'Équateur', tun: 'Tunisie', irl: 'Irlande', isr: 'Israël', mon: 'Monaco' };
export function tennisTies(progs = guideState().list, now = Date.now()) {
  const out = [], land = (c) => ({ n: IOC[c], en: c, k: [c], s: IOC[c], logo: 'https://a.espncdn.com/i/teamlogos/countries/500/' + c + '.png', c: '#3a4152', score: '' });
  progs.filter((p) => LIVE_RE.test(p.title) && p.e > now && p.s < now + 5 * DAY && KIND.tennis.test(title(p))).sort((a, b) => a.s - b.s).forEach((p) => {
    const r = /\b([a-z]{3}) v (?:s )?([a-z]{3})\b/.exec(title(p)), c = GENERIC.find(([re]) => re.test(title(p))); if (!r || !c || !IOC[r[1]] || !IOC[r[2]]) return;
    // Même rencontre coupée en deux par le guide, ou reprise par une autre chaîne.
    const k = r[1] + r[2], o = out.find((x) => x.k === k && p.s < x.e + 90 * 60e3), l = { k: p.ch.k, item: p.ch.item, cc: p.ch.cc, sure: true, why: 'guide', at: p.s };
    if (o) { o.e = Math.max(o.e, p.e); if (!o.fix.some((x) => x.k === l.k)) o.fix.push(l); return; }
    out.push({ id: 'tie' + k + Math.round(p.s / DAY), k, sport: 'tennis', t: p.s, e: p.e, home: land(r[1]), away: land(r[2]), comp: c[1], rank: 4, own: null, off: false, state: p.s <= now ? 'in' : 'pre', clock: '', us: [], fix: [l] });
  });
  // Chaîne française qui montre la compétition au même moment, sans dire quelle rencontre : proposée, à confirmer.
  out.forEach((m) => progs.forEach((p) => { if (p.ch.cc !== 'FR' || p.s > m.t + 45 * 60e3 || p.e < m.t + 60 * 60e3) return; const c = GENERIC.find(([re]) => re.test(title(p))); if (c && c[1] === m.comp && !m.fix.some((x) => x.k === p.ch.k)) m.fix.push({ k: p.ch.k, item: p.ch.item, cc: 'FR', sure: false, why: 'compet', at: p.s }); }));
  return out;
}
/** Programmes à venir qui nomment un sportif suivi (titre ou résumé) : le cyclisme et la natation n'ont pas de matchs dans l'API. */
export function athleteShows(names, progs = guideState().list, now = Date.now()) {
  const who = names.map((n) => [n, norm(n).split(' ').filter(Boolean)]).filter((x) => x[1].length > 1), seen = {};
  if (!who.length) return [];
  return progs.filter((p) => p.e > now && p.s < now + 8 * DAY && !TALK.test(title(p))).sort((a, b) => a.s - b.s || (b.ch.cc === 'FR') - (a.ch.cc === 'FR')).filter((p) => {
    const z = full(p), w = who.find((x) => x[1].every((t) => has(z, t))), k = norm(p.title) + p.s; if (!w || seen[k]) return false;
    seen[k] = 1; p.name = title(p).indexOf(w[1].join(' ')) >= 0 ? p.title : p.title + ' · ' + w[0]; return true;
  });
}
// Tennis annoncé par une chaîne française sans dire qui joue (« Tennis : United Cup ») ; ni rediffusion d'une édition passée, ni programme déjà couvert par une rencontre.
export function tennisShows(ties, progs = guideState().list, now = Date.now()) {
  const seen = [];
  return progs.filter((p) => p.ch.cc === 'FR' && p.e > now && p.s < now + 5 * DAY && KIND.tennis.test(title(p)) && !TALK.test(title(p))).sort((a, b) => a.s - b.s).filter((p) => {
    const c = GENERIC.find(([re]) => re.test(title(p))), y = /\b(20\d\d)\b/.exec(p.title); if (!c || (y && !LIVE_RE.test(p.title) && +y[1] < new Date(p.s).getFullYear())) return false;
    if (ties.some((m) => m.comp === c[1] && m.fix.some((x) => x.k === p.ch.k) && p.s <= m.t + 45 * 60e3 && p.e >= m.t + 60 * 60e3)) return false;
    if (seen.some((o) => o.name === c[1] && p.s < o.e - 30 * 60e3)) return false;
    p.name = c[1]; seen.push(p); return true;
  });
}
// Les mêmes petites compétitions, quand seul le guide les annonce.
const MINOR = /\befl\b|sky bet|^(football )?championship\b|ligue 2|league (one|two)\b|national league|carabao|fa cup|pro d2|challenge cup|premiership/;
// Séances de Formule 1 et soirées UFC (calendrier ESPN) : le guide français ne distingue pas toujours un direct d'une rediffusion, l'horaire si.
const RUNS = { Qual: 'Qualifications', Race: 'Course', SS: 'Qualifications sprint', SR: 'Sprint' };
let runs = { at: 0, l: [] }, runsP = null;
export function parseRuns(f1, ufc) {
  const out = [], evs = (j) => (j && j.events) || [];
  evs(f1).forEach((e) => (e.competitions || []).forEach((c) => { const k = RUNS[(c.type && c.type.abbreviation) || ''], t = Date.parse(c.date); if (k && t) out.push({ big: 'Formule 1', what: k, t, late: 20 * 60e3 }); }));
  evs(ufc).forEach((e) => { const t = Date.parse(e.date); if (t) out.push({ big: 'UFC', what: String(e.name || ''), t, late: 4 * H }); });
  return out;
}
export function loadRuns() {
  if (runsP || Date.now() - runs.at < 6 * H) return runsP || Promise.resolve();
  const get = (p) => Promise.race([fetch(ESPN + p + '/scoreboard'), new Promise((_, no) => setTimeout(() => no(new Error('délai')), 9000))]).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  return (runsP = Promise.all([get('racing/f1'), get('mma/ufc')]).then(([a, b]) => { runs = { at: a || b ? Date.now() : Date.now() - 5.5 * H, l: a || b ? parseRuns(a, b) : runs.l }; runsP = null; }));
}
const runOf = (p, l) => l.find((r) => r.big === p.big && p.s <= r.t + r.late && p.s >= r.t - 95 * 60e3 && p.e >= r.t + 30 * 60e3);
// Un grand rendez-vous sans mention « LIVE » est-il un direct ? Eurosport, beIN ou RMC repassent les épreuves toute la journée : il faut une preuve.
function sureLive(p, lives, sessions) {
  if (p.big === 'Formule 1' || p.big === 'UFC') return !!runOf(p, sessions);
  const d = new Date(p.s), h = d.getHours();
  if (p.big === 'MotoGP') return (d.getDay() === 0 || d.getDay() === 6) && h >= 5 && h < 17;
  if (/^(tf1|france \d|m6|w9|tmc|canal|la chaine l equipe|l equipe)$/.test(p.ch.base)) return h >= 7;
  return lives.some((o) => o.big === p.big && Math.abs(o.s - p.s) < 50 * 60e3);
}
/** Autres directs du guide : les grands rendez-vous (`p.big` : Formule 1, Tour de France, biathlon…), puis ce qu'une chaîne française annonce « LIVE ». */
export function otherLives(all, progs = guideState().list, now = Date.now(), sessions = runs.l) {
  const kept = [], cc = (p) => CC_RANK[p.ch.cc] || 0;
  const near = progs.filter((p) => p.e > now && p.s < now + 4 * DAY && (p.fresh || LIVE_RE.test(p.title)));
  near.forEach((p) => { p.live = LIVE_RE.test(p.title); if (p.big == null) p.big = bigEvent(p.title.replace(LIVE_RE, ''), p.s); });
  const lives = near.filter((p) => p.live && p.big);
  near.filter((p) => {
    const live = p.live; if (p.ch.cc === 'US' || (!p.big && p.ch.cc !== 'FR')) return false;
    if (p.big && (live || sureLive(p, lives, sessions))) return true;
    return live && p.s < now + 2 * DAY && !TALK.test(title(p)) && !MINOR.test(title(p)) && !KIND.nfl.test(title(p)) && !/\bjt\b|journal|avant.course|apr[eè]s.course|entre deux|conf[ée]rence/i.test(p.title);
  }).sort((a, b) => cc(a) - cc(b) || a.s - b.s).forEach((p) => {
    if (!p.big && all.some((m) => covers(p, m) && names(p, m))) return;
    p.name = p.title.replace(LIVE_RE, '').trim();
    const k = norm(p.name).slice(0, 26);
    // Même épreuve sur plusieurs chaînes : la française d'abord.
    const twin = kept.find((o) => Math.abs(o.s - p.s) < (p.big && o.big === p.big && o.ch !== p.ch ? 50 : 30) * 60e3 && (p.big ? o.big === p.big : norm(o.name).slice(0, 26) === k));
    // Le titre le plus précis des deux (« … · Sprint 10 km messieurs »).
    if (twin) { if (p.big && p.ch.cc === 'FR' && / · /.test(p.name) && !/ · /.test(twin.name)) twin.name = p.name; return; }
    kept.push(p);
  });
  return kept.sort((a, b) => a.s - b.s);
}
export const isLive = (m) => m.state === 'in';
// Seuls les grands rendez-vous sont montrés : ni Championship, ni Ligue 2, ni coupes secondaires, amicaux ou petits championnats.
export const isBig = (m) => m.rank <= 6;
/** Langue du commentaire, d'après le pays de la chaîne. */
export const langOf = (cc) => (cc === 'FR' || !cc ? 'VF' : cc === 'UK' || cc === 'US' ? 'EN · ' + cc : cc);
export const isSoon = (m, now = Date.now()) => m.state === 'pre' && !m.off && m.t - now < 30 * 60e3;
