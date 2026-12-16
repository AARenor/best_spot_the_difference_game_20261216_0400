// serve.ts — a small static file server for the game itself (Node 22, standard
// library only): `node serve.ts` publishes game/ on http://localhost:8080 and
// `node serve.ts --port 8123` on another port. It answers GET and HEAD for the
// files under game/, hands back the MIME type each one needs to run in a browser,
// and answers nothing else: a request whose path would leave game/ is refused,
// and a file that is not there is a 404. No dependencies, no caching, no listing.
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer, type ServerResponse } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';

const GAME_DIR = resolve(import.meta.dirname, 'game');

const TYPES = new Map<string, string>([
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.txt', 'text/plain; charset=utf-8'],
  ['.map', 'application/json; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.webp', 'image/webp'],
  ['.ico', 'image/x-icon'],
  ['.wav', 'audio/wav'],
  ['.mp3', 'audio/mpeg'],
  ['.ogg', 'audio/ogg'],
  ['.woff2', 'font/woff2'],
  ['.wasm', 'application/wasm'],
]);

// The port comes from --port (or -p), else the first bare number, else 8080.
function chosenPort(): number {
  const argv = process.argv.slice(2);
  const flag = argv.findIndex((a) => a === '--port' || a === '-p');
  const raw = flag >= 0 ? argv[flag + 1] : argv.find((a) => /^\d+$/.test(a));
  const port = Number.parseInt(raw ?? '', 10);
  return Number.isInteger(port) && port > 0 && port < 65536 ? port : 8080;
}

// Turns a URL path into a file inside game/, or null when it points outside.
// The resolved path is compared with the game directory itself, so `..` and
// encoded dots cannot climb out.
function fileFor(urlPath: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch {
    return null;
  }
  const relative = decoded === '/' || decoded === '' ? 'index.html' : decoded.replace(/^\/+/, '');
  const absolute = resolve(join(GAME_DIR, relative));
  const inside = absolute === GAME_DIR || absolute.startsWith(GAME_DIR + sep);
  return inside ? absolute : null;
}

function reply(response: ServerResponse, status: number, text: string): void {
  response.writeHead(status, {
    'content-type': 'text/plain; charset=utf-8',
    'content-length': Buffer.byteLength(text),
    'x-content-type-options': 'nosniff',
  });
  response.end(text);
}

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { allow: 'GET, HEAD', 'content-type': 'text/plain; charset=utf-8' });
    response.end('only GET and HEAD\n');
    return;
  }
  const url = new URL(request.url ?? '/', 'http://localhost');
  const file = fileFor(url.pathname);
  if (!file) {
    reply(response, 403, 'that path is outside game/\n');
    return;
  }
  let info;
  try {
    info = await stat(file);
  } catch {
    reply(response, 404, 'not found\n');
    return;
  }
  if (!info.isFile()) {
    reply(response, 404, 'not found\n');
    return;
  }
  response.writeHead(200, {
    'content-type': TYPES.get(extname(file).toLowerCase()) ?? 'application/octet-stream',
    'content-length': info.size,
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  });
  if (request.method === 'HEAD') {
    response.end();
    return;
  }
  const stream = createReadStream(file);
  stream.on('error', () => response.destroy());
  stream.pipe(response);
});

server.listen(chosenPort(), '127.0.0.1', () => {
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : chosenPort();
  console.log(`game/ is served at http://localhost:${port}`);
});
