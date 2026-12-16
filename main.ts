// The hand-in for this entry (Node 22.18+, standard library only). It copies game/ and screenshots/
// beside it into the output directory and writes dossier.json there with the kit's own buildDossier,
// so the file shipped is byte for byte what the scorer would write.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts      (locally; the grader uses /output)

import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// The repository this program sits in, so both the sources and the destination are found from the
// file's own URL rather than from wherever the run happens to start.
const here = fileURLToPath(new URL('.', import.meta.url));

// Where the entry is handed in: the platform's mount, or a scratch directory when one is given.
const out = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

// The caps the bounty's gate hands buildDossier: passing the same ones means we refuse where it would.
/** @type {import('./vendor/makefun-game.ts').DossierCaps} */
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// A directory that is about to hold the hand-in; it may not exist on a first run.
mkdirSync(out, { recursive: true });

// Each folder is removed before it is copied, so a second run leaves the same bytes as the first,
// never a mixture of two builds.
for (const name of ['game', 'screenshots']) {
  const to = join(out, name);
  rmSync(to, { recursive: true, force: true });
  cpSync(join(here, name), to, { recursive: true });
}

// The dossier, built from what was just written rather than from the repository, so it describes
// the hand-in itself.
const dossier = buildDossier(out, caps);
writeFileSync(join(out, 'dossier.json'), dossier);

// One line naming the output directory and the dossier's size, the only thing a run prints.
console.log(`wrote ${out}/game, ${out}/screenshots and ${out}/dossier.json (${dossier.byteLength} bytes)`);
