// Replay des chaînes (« catch-up » Xtream) : /timeshift/identifiant/mot_de_passe/durée_en_minutes/AAAA-MM-JJ:HH-MM/numéro.ts
// L'heure de départ est celle du fuseau du serveur (server_info.timezone). Les mêmes règles sont reprises dans
// android/…/PlayerActivity.java et desktop/mpv.js : à garder identiques.
export function serverStamp(unix, tz) {
  const d = new Date(unix * 1000);
  const two = (n) => String(n).padStart(2, '0');
  try {
    const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d);
    const g = (t) => p.filter((x) => x.type === t)[0].value;
    return g('year') + '-' + g('month') + '-' + g('day') + ':' + (g('hour') === '24' ? '00' : g('hour')) + '-' + g('minute');
  } catch {
    return d.getUTCFullYear() + '-' + two(d.getUTCMonth() + 1) + '-' + two(d.getUTCDate()) + ':' + two(d.getUTCHours()) + '-' + two(d.getUTCMinutes());
  }
}
// Adresse de replay à partir de l'adresse du direct (…/live/identifiant/mot_de_passe/numéro.ext).
export function replayUrl(liveUrl, tz, startUnix, minutes) {
  const m = /^(.*)\/live\/([^/]+)\/([^/]+)\/(\d+)\.[A-Za-z0-9]+(\?.*)?$/.exec(String(liveUrl || ''));
  return m ? m[1] + '/timeshift/' + m[2] + '/' + m[3] + '/' + minutes + '/' + serverStamp(startUnix, tz) + '/' + m[4] + '.ts' : '';
}
