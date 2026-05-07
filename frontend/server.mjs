import http from 'node:http';
import { createReadStream, existsSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, 'dist');
const backendHost = '127.0.0.1';
const backendPort = Number(process.env.PORT || '4000');
const frontendPort = Number(process.env.FRONTEND_PORT || '3000');

const contentTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'application/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.ico', 'image/x-icon'],
]);

const sendFile = async (res, filePath) => {
  const fileStat = await stat(filePath);
  res.writeHead(200, {
    'Content-Length': fileStat.size,
    'Content-Type': contentTypes.get(path.extname(filePath)) || 'application/octet-stream',
  });
  createReadStream(filePath).pipe(res);
};

const proxyApi = (req, res) => {
  const proxyReq = http.request(
    {
      hostname: backendHost,
      port: backendPort,
      path: req.url,
      method: req.method,
      headers: req.headers,
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res);
    }
  );

  proxyReq.on('error', () => {
    res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'API upstream unavailable' }));
  });

  req.pipe(proxyReq);
};

const resolveStaticPath = (urlPath) => {
  const cleanPath = decodeURIComponent((urlPath || '/').split('?')[0]);
  const requested = cleanPath === '/' ? '/index.html' : cleanPath;
  const normalized = path.normalize(requested).replace(/^(\.\.[/\\])+/, '');
  return path.join(distDir, normalized);
};

http
  .createServer(async (req, res) => {
    if (!req.url) {
      res.writeHead(400).end('Bad Request');
      return;
    }

    if (req.url.startsWith('/api/')) {
      proxyApi(req, res);
      return;
    }

    try {
      const filePath = resolveStaticPath(req.url);
      if (existsSync(filePath) && (await stat(filePath)).isFile()) {
        await sendFile(res, filePath);
        return;
      }
      await sendFile(res, path.join(distDir, 'index.html'));
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
    }
  })
  .listen(frontendPort, '0.0.0.0', () => {
    console.log(`Frontend server listening on port ${frontendPort}`);
  });
