// The hand-in program: copy game/ and screenshots/ into the output directory and
// write the dossier that describes them. Run it as `node main.ts` with
// MAKEFUN_OUTPUT_DIR pointing at an empty directory (default /output).

import { cpSync, mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const OUT_DIR = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
const HERE = import.meta.dirname;

// The caps the bounty's gate names. Only text_max_bytes shapes the dossier's
// bytes; the rest are here so this program refuses what the scorer would refuse.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyInto(name) {
  const from = join(HERE, name);
  if (!existsSync(from)) throw new Error(`main.ts: ${name}/ is missing from the repository`);
  const to = join(OUT_DIR, name);
  rmSync(to, { recursive: true, force: true });
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

mkdirSync(OUT_DIR, { recursive: true });
copyInto('game');
copyInto('screenshots');

const dossier = buildDossier(OUT_DIR, CAPS);
writeFileSync(join(OUT_DIR, 'dossier.json'), dossier);

if (dossier.length > 1500 * 1024) {
  throw new Error(`main.ts: dossier.json is ${dossier.length} bytes, over the 1.5 MB the hand-in allows`);
}

console.log(
  `Workbench No. 2 handed in: game/ and screenshots/ copied to ${OUT_DIR}, dossier.json ${dossier.length} bytes (caps text ${CAPS.text_max_bytes}, shots ${CAPS.screenshots.max}/${CAPS.screenshots.max_bytes}, game ${CAPS.game_max_files} files/${CAPS.game_max_bytes} bytes).`,
);
process.exit(0);
