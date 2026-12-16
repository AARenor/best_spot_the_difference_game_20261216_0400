// serve.ts — a small static server for eyeballing the game locally.
//
// It serves a single root, the repository's game/ directory, and nothing else: no
// source files from the rest of the repository, no directory listings. Requests for a
// folder get that folder's index.html. Anything that is missing, or that would land
// outside game/ once the path is resolved, ends as a plain 404.

import { createServer, type ServerResponse } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';

const gameRoot = join(import.meta.dirname, 'game');

// What each extension is served as. Anything else is sent as an opaque byte stream.
const types: Record<string, string> = {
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

// --port wins, then PORT, then 8080.
function portFromArgs(argv: string[]): number {
  let raw = process.env.PORT ?? '';
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--port') raw = argv[i + 1] ?? '';
    else if (arg.startsWith('--port=')) raw = arg.slice('--port='.length);
  }
  if (raw === '') return 8080;
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    console.log(`not a usable port: ${raw}`);
    process.exit(1);
  }
  return port;
}

function notFound(res: ServerResponse): void {
  res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
  res.end('Not found\n');
}

const server = createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { allow: 'GET, HEAD', 'content-type': 'text/plain; charset=utf-8' });
    res.end('Method not allowed\n');
    return;
  }

  // Take the path from the request URL, undecoded, so encoded traversal cannot slip by.
  let pathname: string;
  try {
    pathname = decodeURIComponent((req.url ?? '/').split('?')[0].split('#')[0]);
  } catch {
    notFound(res);
    return;
  }
  if (pathname.includes('\0')) {
    notFound(res);
    return;
  }

  // Resolve against the root and check where it actually landed.
  let file = resolve(gameRoot, '.' + (pathname.startsWith('/') ? pathname : `/${pathname}`));
  if (file !== gameRoot && !file.startsWith(gameRoot + sep)) {
    notFound(res);
    return;
  }

  let info;
  try {
    info = await stat(file);
  } catch {
    notFound(res);
    return;
  }

  // A directory request is really a request for its index.html.
  if (info.isDirectory()) {
    file = join(file, 'index.html');
    if (!file.startsWith(gameRoot + sep)) {
      notFound(res);
      return;
    }
    try {
      info = await stat(file);
    } catch {
      notFound(res);
      return;
    }
  }
  if (!info.isFile()) {
    notFound(res);
    return;
  }

  res.writeHead(200, {
    'content-type': types[extname(file).toLowerCase()] ?? 'application/octet-stream',
    'content-length': info.size,
  });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  createReadStream(file).on('error', () => res.destroy()).pipe(res);
});

const port = portFromArgs(process.argv.slice(2));
server.listen(port, () => {
  const address = server.address();
  const shown = typeof address === 'object' && address !== null ? address.port : port;
  console.log(`serving game/ at http://localhost:${shown}/`);
});
