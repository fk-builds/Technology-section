import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), '');
  const mapsApiKey = env.VITE_GOOGLE_MAPS_API_KEY || process.env.VITE_GOOGLE_MAPS_API_KEY || '';
  const gmpConfigJs = `window.__GMP_CONFIG__ = ${JSON.stringify({apiKey: mapsApiKey})};\n`;

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'serve-gmp-config',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            if (req.url && req.url.split('?')[0] === '/gmp-config.js') {
              res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
              res.setHeader('Cache-Control', 'no-store');
              res.end(gmpConfigJs);
              return;
            }
            next();
          });
        },
        configurePreviewServer(server) {
          server.middlewares.use((req, res, next) => {
            if (req.url && req.url.split('?')[0] === '/gmp-config.js') {
              res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
              res.setHeader('Cache-Control', 'no-store');
              res.end(gmpConfigJs);
              return;
            }
            next();
          });
        },
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          if (fs.existsSync(distDir)) {
            fs.writeFileSync(path.join(distDir, 'gmp-config.js'), gmpConfigJs, 'utf-8');
          }
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      {
        name: 'serve-public-clean-routes',
        configureServer(server) {
          server.middlewares.use((req, _res, next) => {
            if (!req.url || (req.method !== 'GET' && req.method !== 'HEAD')) return next();
            const rawUrl = req.url.split('?')[0];
            if (rawUrl === '/admin' || rawUrl === '/admin/') {
              req.url = '/admin.html' + (req.url.includes('?') ? '?' + req.url.split('?').slice(1).join('?') : '');
              return next();
            }
            if (rawUrl === '/' || path.extname(rawUrl)) return next();
            const rel = rawUrl.replace(/^\/+/, '').replace(/\/+$/, '');
            if (!rel) return next();
            const candidate = path.resolve(__dirname, 'public', rel, 'index.html');
            if (candidate.startsWith(path.resolve(__dirname, 'public') + path.sep) && fs.existsSync(candidate)) {
              req.url = '/' + rel + '/index.html' + (req.url.includes('?') ? '?' + req.url.split('?').slice(1).join('?') : '');
            }
            next();
          });
        },
        configurePreviewServer(server) {
          server.middlewares.use((req, _res, next) => {
            if (!req.url || (req.method !== 'GET' && req.method !== 'HEAD')) return next();
            const rawUrl = req.url.split('?')[0];
            if (rawUrl === '/admin' || rawUrl === '/admin/') {
              req.url = '/admin.html' + (req.url.includes('?') ? '?' + req.url.split('?').slice(1).join('?') : '');
              return next();
            }
            if (rawUrl === '/' || path.extname(rawUrl)) return next();
            const rel = rawUrl.replace(/^\/+/, '').replace(/\/+$/, '');
            if (!rel) return next();
            const candidate = path.resolve(__dirname, 'dist', rel, 'index.html');
            if (candidate.startsWith(path.resolve(__dirname, 'dist') + path.sep) && fs.existsSync(candidate)) {
              req.url = '/' + rel + '/index.html' + (req.url.includes('?') ? '?' + req.url.split('?').slice(1).join('?') : '');
            }
            next();
          });
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          admin: path.resolve(__dirname, 'admin.html'),
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
