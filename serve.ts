// serve.ts — publish game/ on a free port for a browser and the screenshots.
// `node serve.ts` listens on 8080; `node serve.ts --port 8123` on another. Only
// GET and HEAD are answered, only files under game/ are reachable, and every
// reply names the MIME type the file needs to run in a browser.

import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer, type ServerResponse } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';

const GAME = resolve(import.meta.dirname, 'game');

const TYPES = new Map<string, string>([
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.svg', 'image/svg+xml'],
  ['.ico', 'image/x-icon'],
  ['.wav', 'audio/wav'],
  ['.txt', 'text/plain; charset=utf-8'],
]);

function port(): number {
  const argv = process.argv.slice(2);
  const at = argv.findIndex((a) => a === '--port' || a === '-p');
  const raw = at >= 0 ? argv[at + 1] : argv.find((a) => /^\d+$/.test(a));
  const value = Number.parseInt(raw ?? '', 10);
  return Number.isInteger(value) && value > 0 && value < 65536 ? value : 8080;
}

function insideGame(pathname: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const relative = decoded === '/' || decoded === '' ? 'index.html' : decoded.replace(/^\/+/, '');
  const file = resolve(join(GAME, relative));
  return file === GAME || file.startsWith(GAME + sep) ? file : null;
}

function text(response: ServerResponse, status: number, body: string): void {
  response.writeHead(status, {
    'content-type': 'text/plain; charset=utf-8',
    'content-length': Buffer.byteLength(body),
    'x-content-type-options': 'nosniff',
  });
  response.end(body);
}

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    text(response, 405, 'only GET and HEAD\n');
    return;
  }
  const url = new URL(request.url ?? '/', 'http://localhost');
  const file = insideGame(url.pathname);
  if (!file) {
    text(response, 403, 'outside game/\n');
    return;
  }
  let info;
  try {
    info = await stat(file);
  } catch {
    text(response, 404, 'not found\n');
    return;
  }
  if (!info.isFile()) {
    text(response, 404, 'not found\n');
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

server.listen(port(), '127.0.0.1', () => {
  const address = server.address();
  console.log(`game/ is served at http://localhost:${typeof address === 'object' && address ? address.port : port()}`);
});
