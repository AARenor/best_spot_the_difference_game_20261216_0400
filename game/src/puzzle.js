// puzzle.js — dealing one night: which objects change in each print, and how.

import { PRINTS, KINDS, KIND_WORD } from './content.js';
import { OBJECTS, drawnBox } from './scene.js';
import { makeRng, shuffled } from './rng.js';

/**
 * Deal a night. Each print gets its own slips: at most one per object, at least one of every
 * kind where the object can carry it, and never three slips of the same kind.
 */
export function dealNight(seed) {
  const rng = makeRng(seed);
  const prints = [];
  const used = new Set();
  for (let p = 0; p < PRINTS.length; p += 1) {
    const spec = PRINTS[p];
    const pool = shuffled(OBJECTS.filter((o) => !used.has(o.id)), rng);
    const spare = shuffled(OBJECTS.filter((o) => used.has(o.id)), rng);
    const picked = [];
    for (const object of pool.concat(spare)) {
      if (picked.length >= spec.slips) break;
      if (picked.some((s) => s.id === object.id)) continue;
      const kind = chooseKind(picked, object, rng);
      if (!kind) continue;
      picked.push(slipFor(object, kind));
      used.add(object.id);
    }
    prints.push(picked);
  }
  return { seed, prints };
}

/** Pick a kind for a slip that keeps the per-print spread of kinds honest. */
function chooseKind(picked, object, rng) {
  const tally = countKinds(picked);
  const open = object.kinds.filter((k) => tally[k] < 2);
  if (!open.length) return null;
  const missing = KINDS.filter((k) => open.includes(k) && tally[k] === 0);
  const want = missing.length ? missing : open;
  return want[rng() % want.length];
}

export function countKinds(slips) {
  const tally = { gone: 0, moved: 0, colour: 0, size: 0 };
  for (const slip of slips) tally[slip.kind] = (tally[slip.kind] || 0) + 1;
  return tally;
}

export function slipFor(object, kind) {
  const [story, tag] = object.lines[kind];
  return {
    id: object.id,
    kind,
    kindWord: KIND_WORD[kind],
    story,
    tag,
    home: object.rect.slice(),
    rect: drawnBox(object.rect, kind === 'colour' ? 'colour' : kind, object.id),
  };
}

/** How many of each kind are still unfound. */
export function kindsHiding(slips, found) {
  const tally = { gone: 0, moved: 0, colour: 0, size: 0 };
  for (const slip of slips) {
    if (found.includes(slip.id)) continue;
    tally[slip.kind] += 1;
  }
  return tally;
}
