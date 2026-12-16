// main.ts — assemble the hand-in: the game, its screenshots and the dossier that describes them.
//
// usage: MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
//
// The output directory receives a copy of game/, a copy of screenshots/, and dossier.json written by
// the bounty's own buildDossier, so the file we ship is byte for byte what the scorer would write.

import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const here = import.meta.dirname;
const out = resolve(process.env.MAKEFUN_OUTPUT_DIR || join(here, 'out'));

// The caps the bounty's gate hands buildDossier; passing the same ones means we fail where it would.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1024,
};

mkdirSync(out, { recursive: true });

for (const name of ['game', 'screenshots']) {
  const target = join(out, name);
  rmSync(target, { recursive: true, force: true });
  cpSync(join(here, name), target, { recursive: true });
}

const dossier = buildDossier(out, caps);
writeFileSync(join(out, 'dossier.json'), dossier);

console.log(`wrote ${join(out, 'dossier.json')} (${dossier.byteLength} bytes)`);
