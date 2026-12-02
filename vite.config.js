import { defineConfig } from 'vite';
import legacy from '@vitejs/plugin-legacy';

// Proxy de dev uniquement : contourne le CORS du serveur IPTV dans le navigateur.
// Sur TV / Android / iOS il n'est pas utilisé.
const devProxy = () => ({
  name: 'dev-proxy',
  configureServer(server) {
    server.middlewares.use('/__proxy', async (req, res) => {
      try {
        const target = new URL(req.url, 'http://x').searchParams.get('u');
        const headers = {};
        if (req.headers.range) headers.range = req.headers.range;
        const r = await fetch(target, { headers });
        res.statusCode = r.status;
        r.headers.forEach((v, k) => {
          if (!['content-encoding', 'content-length', 'transfer-encoding'].includes(k)) res.setHeader(k, v);
        });
        res.setHeader('access-control-allow-origin', '*');
        const reader = r.body.getReader();
        req.on('close', () => reader.cancel().catch(() => {}));
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          res.write(value);
        }
        res.end();
      } catch (e) {
        res.statusCode = 502;
        res.end(String(e));
      }
    });
  },
});

export default defineConfig({
  base: './',
  plugins: [
    devProxy(),
    // Tizen 5.x ≈ Chromium 69, webOS 4 ≈ Chromium 53 : on transpile en conséquence.
    legacy({ targets: ['chrome >= 53'], modernPolyfills: false }),
  ],
  build: { target: 'es2015', chunkSizeWarningLimit: 1500 },
});
