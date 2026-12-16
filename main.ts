// Hands in Second Light (Node 22, standard library only): the game is this repository's game/
// folder, plain static files a desktop browser opens offline, and this program copies game/ and
// screenshots/ beside it into the output directory and writes the scorer's dossier.json there with
// the kit's own buildDossier, so the dossier the judge reads is the library's byte for byte.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts      (outside the grader)
//   node main.ts                                             (the grader's /output)
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DOSSIER_MAX_IMAGES, DossierError, buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const source = import.meta.dirname;
const output = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The scorer's own caps (reference/gate.json): the text budget shapes the dossier's bytes, the rest
// refuse an entry the scorer would refuse, so a local run speaks in the same words the gate would.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(output, { recursive: true });
for (const directory of ['game', 'screenshots']) {
  cpSync(join(source, directory), join(output, directory), { recursive: true });
}

try {
  const dossier = buildDossier(output, caps);
  writeFileSync(join(output, 'dossier.json'), dossier);
  const bytes = Buffer.byteLength(dossier);
  console.log(`main.ts: wrote ${join(output, 'dossier.json')} (${bytes.toLocaleString('en-US')} bytes, at most ${DOSSIER_MAX_IMAGES} screenshots)`);
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(`main.ts: no dossier.json written: buildDossier refuses this entry: ${error.message}`);
  process.exitCode = 1;
}
