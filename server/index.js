const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json'
};

const ALLOWED_RELEASE_MODELS = new Set([
  '20261209041336_bec04d8c.glb',
  '20261209042329_f710477b.glb',
  'charged-spinning-attack.glb',
  'low-lunging-strike-2.glb',
  'hit-and-thrown-backward.glb',
  '612702c9-0463-44ee-8c5b-8d32ff1f2e65.webp',
  'e5483bc2-527d-4cc7-be52-61ac9b94f181.webp'
]);

function proxyRemoteUrl(targetUrl, res, redirectsLeft = 5) {
  const req = https.get(targetUrl, { headers: { 'User-Agent': 'GuerrerosDeLaLuz/1.0' } }, (upstream) => {
    if (upstream.statusCode >= 300 && upstream.statusCode < 400 && upstream.headers.location && redirectsLeft > 0) {
      upstream.resume();
      proxyRemoteUrl(upstream.headers.location, res, redirectsLeft - 1);
      return;
    }
    if (upstream.statusCode !== 200) {
      upstream.resume();
      res.writeHead(upstream.statusCode || 502, { 'Access-Control-Allow-Origin': '*' });
      res.end('Upstream error');
      return;
    }
    const ext = path.extname(targetUrl.split('?')[0]).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=86400'
    });
    upstream.pipe(res);
  });
  req.on('error', () => {
    if (!res.headersSent) {
      res.writeHead(502, { 'Access-Control-Allow-Origin': '*' });
      res.end('Failed to fetch remote model');
    }
  });
}

const server = http.createServer((req, res) => {
  const safeUrl = req.url.split('?')[0];
  if (safeUrl === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', game: 'Guerreros de la LUZ' }));
    return;
  }

  if (safeUrl.startsWith('/api/release-model/')) {
    const fname = path.basename(safeUrl.slice('/api/release-model/'.length));
    if (!ALLOWED_RELEASE_MODELS.has(fname)) {
      res.writeHead(404);
      res.end('Model not found');
      return;
    }
    const releaseUrl = `https://github.com/daynerpg98-eng/guerreros-de-la-luz/releases/download/modelos-3d/${encodeURIComponent(fname)}`;
    proxyRemoteUrl(releaseUrl, res);
    return;
  }

  let filePath = path.join(PUBLIC_DIR, safeUrl === '/' ? 'index.html' : safeUrl);
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404);
      res.end('Not Found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  });
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Guerreros de la LUZ server listening on http://localhost:${PORT}`);
  });
}

module.exports = server;
