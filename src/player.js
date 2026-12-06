// Lecteur : HLS (hls.js), MPEG-TS (mpegts.js), sinon lecture native <video>.
// Sur Tizen / Android / iOS on pourra brancher un lecteur natif derrière la même interface.
import { proxied } from './api.js';

export function createPlayer(video) {
  let hls = null, ts = null;
  const api = { levels: [], onError: () => {}, onState: () => {} };

  function destroy() {
    if (hls) { hls.destroy(); hls = null; }
    if (ts) { ts.destroy(); ts = null; }
    video.removeAttribute('src'); video.load();
    api.levels = [];
  }

  api.load = async (url, st, live) => {
    destroy();
    const src = proxied(url);
    const isTs = /\.ts(\?|$)/i.test(url);
    const isHls = /\.m3u8(\?|$)/i.test(url);
    video.style.objectFit = st.aspect;
    try {
      if (isHls && !(video.canPlayType('application/vnd.apple.mpegurl') && !window.MediaSource)) {
        const { default: Hls } = await import('hls.js');
        if (Hls.isSupported()) {
          hls = new Hls({
            // Direct : on garde jusqu'à 5 min vues et 1 à 2 min d'avance (pause et retour en arrière).
            maxBufferLength: live ? Math.max(st.buffer, 60) : st.buffer, maxMaxBufferLength: live ? 120 : st.buffer * 2,
            backBufferLength: live ? 300 : 20, enableWorker: true, lowLatencyMode: false,
            capLevelToPlayerSize: false, startFragPrefetch: true, // pas de plafond d'après la taille de la fenêtre : 4K possible, le plafond se règle dans les réglages
            liveSyncDurationCount: live ? 4 : undefined,
          });
          hls.on(Hls.Events.MANIFEST_PARSED, (_, d) => {
            api.levels = d.levels.map((l, i) => ({ i, h: l.height, br: l.bitrate }));
            api.setQuality(st.maxQuality || 1080);
            api.onState('levels');
          });
          hls.on(Hls.Events.ERROR, (_, d) => {
            if (!d.fatal) return;
            if (d.type === Hls.ErrorTypes.NETWORK_ERROR) hls.startLoad();
            else if (d.type === Hls.ErrorTypes.MEDIA_ERROR) hls.recoverMediaError();
            else api.onError('Flux indisponible');
          });
          hls.loadSource(src); hls.attachMedia(video);
        } else video.src = src;
      } else if (isTs) {
        const { default: mpegts } = await import('mpegts.js');
        if (mpegts.isSupported()) {
          ts = mpegts.createPlayer({ type: 'mpegts', isLive: !!live, url: src }, {
            enableWorker: true, liveBufferLatencyChasing: !!live,
            liveBufferLatencyMaxLatency: Math.max(6, st.buffer / 3), liveBufferLatencyMinRemain: 1.5,
            lazyLoadMaxDuration: st.buffer,
          });
          ts.on(mpegts.Events.ERROR, () => api.onError('Flux indisponible'));
          ts.attachMediaElement(video); ts.load();
        } else video.src = src;
      } else video.src = src;
      await video.play().catch(() => {});
    } catch (e) { api.onError('Erreur de lecture'); }
  };

  api.setQuality = (maxH) => {
    if (!hls) return;
    if (!maxH) { hls.autoLevelCapping = -1; hls.currentLevel = -1; return; }
    let best = -1;
    api.levels.forEach((l) => { if (l.h && l.h <= maxH && (best < 0 || l.h > api.levels[best].h)) best = l.i; });
    hls.autoLevelCapping = best; hls.currentLevel = -1;
  };
  api.audioTracks = () => (hls ? hls.audioTracks.map((t, i) => ({ i, name: t.name || t.lang || 'Piste ' + (i + 1) })) : []);
  api.setAudio = (i) => { if (hls) hls.audioTrack = i; };
  // Pistes proposées par le flux : { audio: [{ i, name, on }], subs: [...] } (HLS via hls.js, sinon pistes natives du navigateur).
  api.tracks = () => {
    const audio = [], subs = [];
    const nm = (t, i) => t.name || t.label || t.lang || t.language || 'Piste ' + (i + 1);
    if (hls) {
      (hls.audioTracks || []).forEach((t, i) => audio.push({ i, name: nm(t, i), on: i === hls.audioTrack }));
      (hls.subtitleTracks || []).forEach((t, i) => subs.push({ i, name: nm(t, i), on: !!hls.subtitleDisplay && i === hls.subtitleTrack }));
    } else {
      const A = video.audioTracks, T = video.textTracks;
      if (A) for (let i = 0; i < A.length; i++) audio.push({ i, name: nm(A[i], i), on: !!A[i].enabled });
      if (T) for (let i = 0; i < T.length; i++) if (!isExt(T[i]) && (T[i].kind === 'subtitles' || T[i].kind === 'captions')) subs.push({ i, name: nm(T[i], i), on: T[i].mode === 'showing' });
    }
    ext.forEach((x, k) => subs.push({ i: 1000 + k, name: x.el.label, on: x.el.track.mode === 'showing' }));
    return { audio, subs };
  };
  // a : indice de la piste audio (ou null : inchangée) ; s : indice des sous-titres (ou -1 : désactivés).
  api.setTracks = (a, s) => {
    ext.forEach((x, k) => { x.el.track.mode = s === 1000 + k ? 'showing' : 'disabled'; });
    if (s >= 1000) { if (hls) hls.subtitleDisplay = false; s = -1; }
    if (hls) {
      if (a != null && hls.audioTrack !== a) hls.audioTrack = a;
      hls.subtitleDisplay = s >= 0;
      if (s >= 0) hls.subtitleTrack = s;
      return;
    }
    const A = video.audioTracks, T = video.textTracks;
    if (A && a != null) for (let i = 0; i < A.length; i++) A[i].enabled = i === a;
    if (T) for (let i = 0; i < T.length; i++) if (!isExt(T[i]) && (T[i].kind === 'subtitles' || T[i].kind === 'captions')) T[i].mode = i === s ? 'showing' : 'disabled';
  };
  // Sous-titres en ligne (OpenSubtitles) : SRT récupéré puis converti en WebVTT, ajouté comme pistes « (en ligne) ». Silencieux si le serveur refuse l'accès.
  const NAMES = { fr: 'Français', en: 'Anglais', es: 'Espagnol' };
  let ext = [];
  const isExt = (t) => ext.some((x) => x.el.track === t);
  const vtt = (srt) => 'WEBVTT\n\n' + String(srt).replace(/\r/g, '').replace(/^\uFEFF/, '').replace(/(\d\d:\d\d:\d\d),(\d\d\d)/g, '$1.$2');
  api.addSubtitles = async (list, keep) => {
    if (!keep) { ext.forEach((x) => { try { x.el.remove(); URL.revokeObjectURL(x.src); } catch { /* déjà retirée */ } }); ext = []; }
    let added = 0;
    for (const { l, u } of list) {
      try {
        const r = await fetch(u);
        if (!r.ok) continue;
        const src = URL.createObjectURL(new Blob([vtt(await r.text())], { type: 'text/vtt' }));
        const el = document.createElement('track');
        el.kind = 'subtitles'; el.label = (NAMES[l] || l) + ' (en ligne)'; el.srclang = l; el.src = src;
        video.appendChild(el);
        el.track.mode = 'disabled';
        ext.push({ el, src });
        added++;
      } catch { /* hors ligne ou refusé : on continue sans */ }
    }
    return added;
  };
  api.stop = () => { ext.forEach((x) => { try { x.el.remove(); URL.revokeObjectURL(x.src); } catch { /* ok */ } }); ext = []; destroy(); };
  return api;
}
