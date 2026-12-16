// Hands in Workbench No. 2: copies game/ and screenshots/ from beside this file into the output
// directory and writes the scorer's dossier.json there with the kit's own buildDossier, so the dossier
// the judge reads is the library's byte for byte. Run it locally with
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const source = import.meta.dirname;
const output = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const dossierPath = join(output, 'dossier.json');

/** Every file and directory under `root`, relative, so the hand-in can be counted before it ships. */
function walk(root, prefix = '') {
  const found = [];
  for (const entry of readdirSync(join(root, prefix), { withFileTypes: true })) {
    const path = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) found.push(`${path}/`, ...walk(root, path));
    else found.push(path);
  }
  return found;
}

try {
  mkdirSync(output, { recursive: true });
  for (const directory of ['game', 'screenshots']) {
    cpSync(join(source, directory), join(output, directory), { recursive: true });
  }

  // The scorer's own caps: the text budget shapes the dossier's bytes, the rest refuse an entry the
  // scorer would refuse (more than 4 screenshots or one over 256 KiB, more than 993 files or 48 MiB
  // under game/, or a path there over 1000 bytes).
  const dossier = buildDossier(output, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(dossierPath, dossier);

  // A one-line hand-in summary of what the dossier holds and how big the shipped game is. It prints to
  // stdout only, so the program's two runs still write exactly the same bytes.
  const shots = readdirSync(join(output, 'screenshots')).filter((name) => !name.startsWith('.')).sort();
  const gameFiles = walk(join(output, 'game')).filter((path) => !path.endsWith('/'));
  const bytes = gameFiles.reduce((sum, path) => sum + statSync(join(output, 'game', path)).size, 0);
  console.log(`dossier: ${dossier.length} bytes · game: ${gameFiles.length} files, ${bytes} bytes · screenshots: ${shots.join(', ')}`);
} catch (error) {
  if (error instanceof DossierError) {
    console.error(`main.ts: buildDossier refused this entry: ${error.message}`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
