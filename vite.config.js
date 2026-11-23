import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Güvenli TMDB API & Görsel Proxy Eklentisi
 * - API anahtarını (TMDB_READ_TOKEN) sadece sunucu tarafında (.env.local) tutar.
 * - /api/tmdb/* rotasında virgül (,) dahil tüm TMDB query parametrelerine (append_to_response=credits,images,videos vb.) izin verir.
 * - /api/tmdb-image/* üzerinden TMDB logo PNG'lerini aynı origin'den (CORS-safe) sunar.
 */
function tmdbApiProxyPlugin() {
  let token = '';
  return {
    name: 'tmdb-secure-proxy',
    configResolved(config) {
      const env = loadEnv(config.mode, process.cwd(), '');
      token = (env.TMDB_READ_TOKEN || env.VITE_TMDB_READ_TOKEN || '').trim();
    },
    configureServer(server) {
      // 1) TMDB Görsel Proxy (/api/tmdb-image/original/xxx.png)
      server.middlewares.use('/api/tmdb-image', async (req, res) => {
        try {
          const cleanPath = (req.url || '').replace(/^\/+/, '').split('?')[0];
          if (!/^(original|w500|w300|w185)\/[a-zA-Z0-9_\-\.]+\.(png|jpg|jpeg|svg|webp)$/i.test(cleanPath)) {
            res.statusCode = 400;
            res.end('Invalid image path');
            return;
          }
          const imgRes = await fetch(`https://image.tmdb.org/t/p/${cleanPath}`);
          if (!imgRes.ok) {
            res.statusCode = imgRes.status;
            res.end('Image fetch error');
            return;
          }
          const contentType = imgRes.headers.get('content-type') || 'image/png';
          const arrayBuffer = await imgRes.arrayBuffer();
          res.statusCode = 200;
          res.setHeader('Content-Type', contentType);
          res.setHeader('Cache-Control', 'public, max-age=86400');
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.end(Buffer.from(arrayBuffer));
        } catch {
          res.statusCode = 502;
          res.end('Image proxy error');
        }
      });

      // 2) TMDB JSON API Proxy (/api/tmdb/...)
      server.middlewares.use('/api/tmdb', async (req, res) => {
        try {
          if (!token) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Server config error: TMDB_READ_TOKEN is missing.' }));
            return;
          }

          // Virgül (,) ve nokta (.) karakterlerine izin verilir (append_to_response=credits,images,videos için zorunlu!)
          const cleanUrl = (req.url || '').replace(/^\/+/, '');
          if (!/^(movie|collection|search|person)\/[a-zA-Z0-9_\-\/?=&%,.+]+$/.test(cleanUrl)) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: `Invalid API request format: ${cleanUrl}` }));
            return;
          }

          const targetUrl = `https://api.themoviedb.org/3/${cleanUrl}`;
          const response = await fetch(targetUrl, {
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: 'application/json',
            },
          });

          const data = await response.text();
          res.statusCode = response.status;
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Cache-Control', 'public, max-age=3600');
          res.end(data);
        } catch (err) {
          res.statusCode = 502;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'TMDB API connection error.' }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), tmdbApiProxyPlugin()],
});
