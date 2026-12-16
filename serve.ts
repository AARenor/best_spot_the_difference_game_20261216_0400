// A small static server for the game as it is handed in, so it can be played locally in a desktop
// browser. Node 22 runs this file as it is: `node serve.ts` (or `node serve.ts --port 8099`). Only the
// standard library is used and only game/ is ever served.
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('./game', import.meta.url)));

/** `--port N` or `--port=N`; anything unusable falls back to 8080. */
function readPort() {
  const argv = process.argv.slice(2);
  const at = argv.indexOf('--port');
  const raw = at >= 0 ? argv[at + 1] : (argv.find((arg) => arg.startsWith('--port='))?.slice(7) ?? '8080');
  const port = Number.parseInt(raw ?? '', 10);
  return Number.isInteger(port) && port > 0 && port <= 65535 ? port : 8080;
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.wav': 'audio/wav',
};

const server = createServer(async (req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent((req.url ?? '/').split('?')[0]);
  } catch {
    res.writeHead(400, { 'cache-control': 'no-store' }).end('Bad request');
    return;
  }
  if (pathname.endsWith('/')) pathname += 'index.html';

  const file = resolve(join(root, normalize('./' + pathname)));
  if (file !== root && !file.startsWith(root + sep)) {
    res.writeHead(403, { 'cache-control': 'no-store' }).end('Forbidden');
    return;
  }
  try {
    const info = await stat(file);
    if (!info.isFile()) throw new Error('not a file');
    res.writeHead(200, {
      'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
      'content-length': info.size,
      'cache-control': 'no-store',
    });
    createReadStream(file).pipe(res);
  } catch {
    res.writeHead(404, { 'cache-control': 'no-store' }).end('Not found');
  }
});

const port = readPort();
server.listen(port, () => {
  console.log(`Workbench No. 2 is served at http://localhost:${port} — open it in a desktop browser.`);
});
