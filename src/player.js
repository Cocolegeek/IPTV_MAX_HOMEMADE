// Lecteur : HLS (hls.js), MPEG-TS (mpegts.js), sinon lecture native <video>.
// Sur Tizen / Android / iOS on pourra brancher un lecteur natif derrière la même interface.
import { proxied } from './api.js';
import { log } from './log.js';

export function createPlayer(video) {
  let hls = null, ts = null, offline = null;
  addEventListener('online', () => { if (offline) offline(); });
  const api = { levels: [], onError: () => {}, onState: () => {} };

  function destroy() {
    if (hls) { hls.destroy(); hls = null; }
    if (ts) { ts.destroy(); ts = null; }
    offline = null;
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
            maxBufferLength: st.light ? 8 : live ? Math.max(st.buffer, 60) : st.buffer, maxMaxBufferLength: st.light ? 12 : live ? 120 : st.buffer * 2,
            backBufferLength: st.light ? 0 : live ? 300 : 20, startLevel: st.light ? 0 : undefined, enableWorker: true, lowLatencyMode: false,
            capLevelToPlayerSize: false, startFragPrefetch: true, // pas de plafond d'après la taille de la fenêtre : 4K possible, le plafond se règle dans les réglages
            liveSyncDurationCount: live ? 4 : undefined,
            liveMaxLatencyDurationCount: live ? 12 : undefined, // trop en retard sur le direct : on recolle au direct (par défaut, jamais)
            // Serveurs IPTV capricieux : plus d'essais, avec attente croissante, avant de déclarer une erreur fatale.
            manifestLoadPolicy: { default: { maxTimeToFirstByteMs: 15000, maxLoadTimeMs: 30000, timeoutRetry: { maxNumRetry: 4, retryDelayMs: 1000, maxRetryDelayMs: 8000 }, errorRetry: { maxNumRetry: 4, retryDelayMs: 1000, maxRetryDelayMs: 8000 } } },
            playlistLoadPolicy: { default: { maxTimeToFirstByteMs: 10000, maxLoadTimeMs: 20000, timeoutRetry: { maxNumRetry: 4, retryDelayMs: 500, maxRetryDelayMs: 6000 }, errorRetry: { maxNumRetry: 6, retryDelayMs: 500, maxRetryDelayMs: 6000 } } },
            fragLoadPolicy: { default: { maxTimeToFirstByteMs: 15000, maxLoadTimeMs: 60000, timeoutRetry: { maxNumRetry: 5, retryDelayMs: 500, maxRetryDelayMs: 6000 }, errorRetry: { maxNumRetry: 6, retryDelayMs: 500, maxRetryDelayMs: 6000 } } },
          });
          let netTries = 0, mediaTries = 0, lastMedia = 0;
          hls.on(Hls.Events.MANIFEST_PARSED, (_, d) => {
            api.levels = d.levels.map((l, i) => ({ i, h: l.height, br: l.bitrate }));
            if (st.light) { let lo = 0; d.levels.forEach((l, i) => { if ((l.bitrate || 1e12) < (d.levels[lo].bitrate || 1e12)) lo = i; }); hls.currentLevel = lo; } else api.setQuality(st.maxQuality || 1080);
            api.onState('levels');
          });
          hls.on(Hls.Events.ERROR, (_, d) => {
            if (!d.fatal) return;
            log('lecture ' + d.type, d.details);
            if (d.type === Hls.ErrorTypes.NETWORK_ERROR) {
              // Reprise avec attente croissante (1 s, 2 s… 5 s), au lieu d'une boucle immédiate ; au bout de 6 essais, l'erreur remonte (repli MPEG-TS).
              if (++netTries > 6) return api.onError('Flux indisponible');
              setTimeout(() => { if (hls) hls.startLoad(video.currentTime || -1); }, Math.min(5000, 1000 * netTries));
            } else if (d.type === Hls.ErrorTypes.MEDIA_ERROR) {
              // Méthode conseillée par hls.js : recoverMediaError, puis, si l'erreur revient vite, changement de codec audio, puis abandon.
              const now = Date.now(), quick = now - lastMedia < 5000; lastMedia = now;
              mediaTries = quick ? mediaTries + 1 : 1;
              if (mediaTries > 3) return api.onError('Flux indisponible');
              if (mediaTries === 2) hls.swapAudioCodec();
              hls.recoverMediaError();
            } else api.onError('Flux indisponible');
          });
          hls.on(Hls.Events.FRAG_LOADED, () => { netTries = 0; }); // flux revenu : le compteur repart de zéro
          hls.loadSource(src); hls.attachMedia(video);
          // Retour du réseau (Wi-Fi coupé, veille) : on relance le chargement à la position actuelle.
          offline = () => { if (hls) hls.startLoad(video.currentTime || -1); };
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
          offline = () => { if (ts) { ts.unload(); ts.load(); } };
        } else video.src = src;
      } else video.src = src;
      await video.play().catch(() => {});
    } catch (e) { log('lecture', e); api.onError('Erreur de lecture'); }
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
      if (T) for (let i = 0; i < T.length; i++) if (T[i].kind === 'subtitles' || T[i].kind === 'captions') subs.push({ i, name: nm(T[i], i), on: T[i].mode === 'showing' });
    }
    return { audio, subs };
  };
  // a : indice de la piste audio (ou null : inchangée) ; s : indice des sous-titres (ou -1 : désactivés).
  api.setTracks = (a, s) => {
    if (hls) {
      if (a != null && hls.audioTrack !== a) hls.audioTrack = a;
      hls.subtitleDisplay = s >= 0;
      if (s >= 0) hls.subtitleTrack = s;
      return;
    }
    const A = video.audioTracks, T = video.textTracks;
    if (A && a != null) for (let i = 0; i < A.length; i++) A[i].enabled = i === a;
    if (T) for (let i = 0; i < T.length; i++) if (T[i].kind === 'subtitles' || T[i].kind === 'captions') T[i].mode = i === s ? 'showing' : 'disabled';
  };
  // Décalage des sous-titres en secondes (positif : plus tard). Les répliques arrivent au fil du flux : chacune retient le décalage déjà reçu.
  let delay = 0, shifter = 0;
  const shift = () => {
    const T = video.textTracks || [];
    for (let i = 0; i < T.length; i++) {
      const cues = T[i].cues || [];
      for (let n = 0; n < cues.length; n++) {
        const c = cues[n], d = delay - (c._shift || 0);
        if (d) { c._shift = delay; if (d > 0) { c.endTime += d; c.startTime += d; } else { c.startTime += d; c.endTime += d; } }
      }
    }
  };
  api.subDelay = (d) => {
    if (d == null) return delay;
    delay = Math.round(d * 10) / 10;
    clearInterval(shifter);
    if (delay) shifter = setInterval(shift, 500);
    shift();
    return delay;
  };
  api.stop = () => { api.subDelay(0); destroy(); };
  return api;
}
