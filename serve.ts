// A static file server for game/, so the hunt can be played in a desktop browser exactly as it is handed in:
// node serve.ts [--port 1234]. Node 22.18+ runs this file as it is; the standard library is all it uses.

import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// The repository's own game/ directory: the only thing this server will ever serve, resolved from this file
// rather than from the shell's working directory, so `node serve.ts` works from anywhere.
const ROOT = fileURLToPath(new URL('./game/', import.meta.url));
// The boundary every request must stay inside: ROOT itself, with its trailing separator guaranteed.
const PREFIX = ROOT.endsWith(sep) ? ROOT : ROOT + sep;

// The extensions the game ships, each with the type a browser needs to run or show it.
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};

// The port: --port wins, then PORT from the environment, then 8080, so a bare run always listens somewhere.
function portFrom(argv) {
  const at = argv.indexOf('--port');
  const raw = at >= 0 ? argv[at + 1] : process.env.PORT;
  const port = Number.parseInt(raw ?? '', 10);
  return Number.isInteger(port) && port > 0 && port < 65536 ? port : 8080;
}

// The file a URL path names inside game/, or null when it climbs out: traversal is refused, never clamped.
function pathFor(urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath.split('?')[0]);
  } catch {
    return null; // a malformed escape is not a path at all
  }
  const full = resolve(ROOT, decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, ''));
  return full.startsWith(PREFIX) ? full : null;
}

// One response: 404 for anything missing, outside game/, or not a plain file; otherwise the file itself.
async function handle(req, res) {
  const target = pathFor(req.url ?? '/');
  const info = target === null ? null : await stat(target).catch(() => null);
  if (target === null || info === null || !info.isFile()) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' });
    res.end('not found\n');
    return;
  }
  // No caching: a reload must show the file as it is on disk, not as the browser remembers it.
  res.writeHead(200, {
    'content-type': TYPES[extname(target).toLowerCase()] ?? 'application/octet-stream',
    'content-length': info.size,
    'cache-control': 'no-store',
  });
  createReadStream(target).pipe(res);
}

// The listening socket, printed once so the address to open is never a guess.
const port = portFrom(process.argv.slice(2));
createServer((req, res) => {
  handle(req, res).catch(() => {
    if (!res.headersSent) res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('server error\n');
  });
}).listen(port, () => {
  console.log(`serving ${join(ROOT, 'index.html')} at http://localhost:${port}/`);
});
