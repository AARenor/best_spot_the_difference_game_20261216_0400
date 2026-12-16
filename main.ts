// main.ts — hand the entry to the judge.
//
// The judge never reads this repository directly. It reads one file, dossier.json,
// which packs the game's sources and its screenshots into a single canonical JSON
// document. That document is produced by buildDossier from vendor/makefun-game.ts,
// and the file written here is exactly the byte array that function returns. Nothing
// is re-serialized, pretty-printed or trimmed on the way out: what the judge reads
// is the library's own output byte for byte, so a change in the library's format
// reaches the judge without this program being touched.
//
// The library insists on a directory shape — game/ and screenshots/ sitting together
// — so the two folders are copied into the output directory first and buildDossier is
// pointed at that copy. The repository itself stays untouched.

import { cp, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// The repository root: this file sits in it.
const root = import.meta.dirname;

// Where the dossier and the two copied folders end up; the platform mounts /output.
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The bounty's limits. They are deliberately given here rather than imported, so a
// dossier that outgrows this entry's allowance is refused instead of quietly accepted.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

async function main(): Promise<void> {
  await mkdir(outDir, { recursive: true });

  // Build the directory the library expects: <out>/game and <out>/screenshots.
  for (const folder of ['game', 'screenshots']) {
    await cp(join(root, folder), join(outDir, folder), { recursive: true });
  }

  // One call, one result. A DossierError below means the entry is over a cap or its
  // contents do not add up; it is not an accident of this program.
  const dossier = buildDossier(outDir, caps);
  const target = join(outDir, 'dossier.json');
  await writeFile(target, dossier);

  console.log(`dossier written to ${target} (${dossier.byteLength} bytes)`);
}

try {
  await main();
} catch (error) {
  if (error instanceof DossierError) {
    // A refusal is a verdict, not a crash: say what was refused and exit non-zero.
    console.log(`buildDossier refused the entry: ${error.message}`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
