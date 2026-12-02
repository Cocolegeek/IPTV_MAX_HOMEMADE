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
            maxBufferLength: st.buffer, maxMaxBufferLength: st.buffer * 2,
            backBufferLength: 20, enableWorker: true, lowLatencyMode: false,
            capLevelToPlayerSize: true, startFragPrefetch: true,
            liveSyncDurationCount: live ? 4 : undefined,
          });
          hls.on(Hls.Events.MANIFEST_PARSED, (_, d) => {
            api.levels = d.levels.map((l, i) => ({ i, h: l.height, br: l.bitrate }));
            api.setQuality(st.maxQuality);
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
  api.stop = destroy;
  return api;
}
