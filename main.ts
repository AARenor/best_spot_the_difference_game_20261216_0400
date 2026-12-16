// The hand-in for Second Sweep (Node 22.18+, standard library only). It copies game/ and screenshots/
// from this repository to the output directory and writes dossier.json with the kit's own
// buildDossier, so the file we ship is byte for byte what the scorer would write.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts      (locally; the grader uses /output)

import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = resolve(process.env.MAKEFUN_OUTPUT_DIR || join(here, 'out'));

// The caps the bounty's gate hands buildDossier: passing the same ones means we refuse where it would.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });

for (const name of ['game', 'screenshots']) {
  const target = join(out, name);
  rmSync(target, { recursive: true, force: true });
  cpSync(join(here, name), target, { recursive: true });
}

const dossier = buildDossier(out, caps);
writeFileSync(join(out, 'dossier.json'), dossier);

console.log(`Second Sweep: wrote ${join(out, 'dossier.json')} (${dossier.byteLength} bytes)`);
