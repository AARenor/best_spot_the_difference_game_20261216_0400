// The hand-in program: copy game/ and screenshots/ into the output directory and write the dossier there.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const HERE = dirname(fileURLToPath(import.meta.url));

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(OUT_DIR, { recursive: true });

for (const name of ['game', 'screenshots']) {
  const from = join(HERE, name);
  if (!existsSync(from)) throw new Error(`entry is missing ${name}/`);
  cpSync(from, join(OUT_DIR, name), { recursive: true });
}

const dossier = buildDossier(HERE, CAPS);
writeFileSync(join(OUT_DIR, 'dossier.json'), dossier);

console.log(
  `Workbench No. 2 handed in: game/ and screenshots/ copied to ${OUT_DIR}, dossier.json ${dossier.length} bytes`,
);
