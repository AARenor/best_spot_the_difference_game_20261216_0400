// A small static server for game/ (Node 22, standard library only) so the game can be played offline
// without a build step: `node serve.ts` serves game/ at http://localhost:8080, and `--port <n>` picks
// another port. It sends the MIME types a browser game needs, answers 404 for anything missing, and
// refuses any path that resolves outside game/.

import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root: string = resolve(fileURLToPath(new URL('./game', import.meta.url)));

const flag: number = process.argv.indexOf('--port');
const asked: number = flag === -1 ? 8080 : Number(process.argv[flag + 1]);
const port: number = Number.isInteger(asked) && asked > 0 && asked < 65536 ? asked : 8080;

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
};

createServer(async (request, response) => {
  let pathname: string;
  try {
    pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
  } catch {
    response.writeHead(400, { 'cache-control': 'no-store' }).end('bad request');
    return;
  }
  if (pathname.endsWith('/')) pathname += 'index.html';

  const file: string = resolve(join(root, pathname));
  if (file !== root && !file.startsWith(root + sep)) {
    response.writeHead(403, { 'cache-control': 'no-store' }).end('forbidden');
    return;
  }

  let size: number;
  try {
    const stats = await stat(file);
    if (!stats.isFile()) throw new Error('not a file');
    size = stats.size;
  } catch {
    response.writeHead(404, { 'cache-control': 'no-store' }).end('not found');
    return;
  }

  response.writeHead(200, {
    'content-type': TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream',
    'content-length': String(size),
    'cache-control': 'no-store',
  });
  createReadStream(file).pipe(response);
}).listen(port, () => {
  console.log(`The Twin Glasshouse: http://localhost:${port} (serving ${root})`);
});
