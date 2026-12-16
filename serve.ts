// A static server for playing the game locally, and the door the screenshots come through.
//
//   node serve.ts                    play it at http://localhost:8080
//   node serve.ts --port 8081        another port
//
// It serves only files under game/ and refuses every path that would climb out.
import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';

const root = join(import.meta.dirname, 'game');
const portArg = process.argv.indexOf('--port');
const port = portArg > 0 ? Number(process.argv[portArg + 1]) : Number(process.env.PORT || 8080);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.wav': 'audio/wav',
};

createServer((request, response) => {
  const url = new URL(request.url || '/', 'http://localhost');
  const asked = decodeURIComponent(url.pathname);
  const safe = normalize(asked).replace(/^(\.\.[/\\])+/, '');
  let path = join(root, safe);
  if (!path.startsWith(root)) {
    response.writeHead(403).end('outside the game');
    return;
  }
  try {
    if (statSync(path).isDirectory()) path = join(path, 'index.html');
    const info = statSync(path);
    response.writeHead(200, {
      'content-type': TYPES[extname(path)] || 'application/octet-stream',
      'content-length': info.size,
      'cache-control': 'no-store',
    });
    createReadStream(path).pipe(response);
  } catch {
    response.writeHead(404, { 'content-type': 'text/plain' }).end('not found');
  }
}).listen(port, () => {
  const where = `http://localhost:${port}${sep === '/' ? '/' : ''}`;
  console.log(`serve.ts: The Second Proof at ${where} (serving ${root})`);
});
