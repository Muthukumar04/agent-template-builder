import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import httpProxy from 'http-proxy';

// Custom plugin for dynamic proxy based on X-Target-Domain header
function dynamicProxyPlugin(): Plugin {
  const proxy = httpProxy.createProxyServer({
    changeOrigin: true,
    secure: false,
  });

  proxy.on('error', (err, req, res) => {
    console.error('[Proxy Error]', err.message);
    if (res && 'writeHead' in res) {
      (res as any).writeHead(502, { 'Content-Type': 'application/json' });
      (res as any).end(JSON.stringify({ error: 'Proxy error', message: err.message }));
    }
  });

  const apiPaths = ['/agent', '/process', '/connector', '/integration', '/metadata', '/user'];

  return {
    name: 'dynamic-proxy',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        // Check if this is an API request
        const isApiRequest = apiPaths.some(path => req.url?.startsWith(path));

        if (!isApiRequest) {
          return next();
        }

        // Get target domain from header
        const targetDomain = req.headers['x-target-domain'] as string | undefined;

        if (!targetDomain) {
          console.warn(`[Proxy] No X-Target-Domain header for ${req.url}`);
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Missing X-Target-Domain header' }));
          return;
        }

        // Build target URL
        let target = targetDomain;
        if (!target.startsWith('http://') && !target.startsWith('https://')) {
          target = `https://${target}`;
        }

        console.log(`[Proxy] ${req.method} ${req.url} -> ${target}`);

        // Proxy the request
        proxy.web(req, res, { target });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), dynamicProxyPlugin()],
  server: {
    port: 5173,
    open: true,
  },
});
