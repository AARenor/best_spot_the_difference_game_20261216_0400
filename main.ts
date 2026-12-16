// main.ts — hand Second Light in (Node 22, standard library only).
//
// The entry is this repository's game/ directory: one canvas, plain ES modules,
// no build step and nothing fetched. This program copies game/ and screenshots/
// into the output directory and writes the scorer's dossier.json there with the
// kit's own buildDossier, so the dossier the judge reads is the library's byte
// for byte. Inside the grader the output directory is /output; outside it,
// MAKEFUN_OUTPUT_DIR names one.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts      (a local run)
//   node main.ts                                             (the grader's /output)
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DOSSIER_MAX_IMAGES, DossierError, buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = import.meta.dirname;
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The scorer's caps, repeated here so a local run speaks in the same words the
// gate would when the entry is too big or a screenshot is not a whole image.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outDir, { recursive: true });
for (const folder of ['game', 'screenshots']) {
  cpSync(join(here, folder), join(outDir, folder), { recursive: true });
}

try {
  const dossier = buildDossier(outDir, caps);
  const target = join(outDir, 'dossier.json');
  writeFileSync(target, dossier);
  const bytes = Buffer.byteLength(dossier);
  console.log(`main.ts: wrote ${target} (${bytes.toLocaleString('en-US')} bytes, at most ${DOSSIER_MAX_IMAGES} screenshots)`);
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(`main.ts: no dossier.json written: buildDossier refuses this entry: ${error.message}`);
  process.exitCode = 1;
}
