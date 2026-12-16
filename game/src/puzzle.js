// The deal: which objects change in each print, and how. No canvas, no clock.

import { makeRng, shuffled } from './rng.js';
import { PRINTS, KINDS, KIND_WORD } from './content.js';
import { OBJECTS, OBJECT_BY_ID, drawnBox } from './scene.js';

// How many slips of each kind a print of n holds: 5 → 2,1,1,1 · 6 → 2,2,1,1 · 7 → 2,2,2,1.
// Never three of one kind, and every kind present once the print holds four or more.
export function kindQuota(count) {
  const base = Math.floor(count / 4);
  const spare = count % 4;
  const quota = {};
  KINDS.forEach((kind, i) => {
    quota[kind] = base + (i < spare ? 1 : 0);
  });
  return quota;
}

// A moved slip is only worth dealing if the shift actually lands inside the art.
function canMove(object) {
  const shown = drawnBox(object.rect, 'moved', object.id);
  return Math.abs(shown[0] - object.rect[0]) > 10 || Math.abs(shown[1] - object.rect[1]) > 10;
}

function supports(object, kind) {
  if (!object.kinds.includes(kind)) return false;
  if (kind === 'moved') return canMove(object);
  if (kind === 'gone') return true;
  return true;
}

function slipFor(object, kind) {
  const words = object.lines[kind];
  return {
    id: object.id,
    kind,
    kindWord: KIND_WORD[kind],
    story: words[0],
    tag: words[1],
    home: object.rect.slice(),
    rect: drawnBox(object.rect, kind, object.id),
  };
}

// One print's slips: the quota of kinds filled from distinct objects.
function dealPrint(print, rng) {
  const quota = kindQuota(print.slips);
  const order = shuffled(KINDS, rng);
  const bag = [];
  while (bag.length < print.slips) {
    for (const kind of order) {
      if (bag.length >= print.slips) break;
      if (quota[kind] > 0) {
        bag.push(kind);
        quota[kind] -= 1;
      }
    }
  }

  const pool = shuffled(OBJECTS, rng);
  const used = new Set();
  const slips = [];
  for (const kind of bag) {
    let chosen = null;
    for (const object of pool) {
      if (used.has(object.id)) continue;
      if (!supports(object, kind)) continue;
      chosen = object;
      break;
    }
    // Every object takes every kind, so this fallback is only about the moved clamp.
    if (chosen === null) {
      for (const object of pool) {
        if (used.has(object.id)) continue;
        chosen = object;
        break;
      }
    }
    if (chosen === null) break;
    used.add(chosen.id);
    slips.push(slipFor(chosen, chosen.kinds.includes(kind) ? kind : chosen.kinds[0]));
  }
  // Print order runs left to right, top to bottom, so the list reads like the picture.
  slips.sort((a, b) => a.rect[1] - b.rect[1] || a.rect[0] - b.rect[0]);
  return slips;
}

export function dealNight(seed) {
  const rng = makeRng(seed);
  const prints = PRINTS.map((print) => ({
    name: print.name,
    seconds: print.seconds,
    slips: dealPrint(print, rng),
  }));
  return { seed, prints };
}

// What is still hiding, one row per kind.
export function kindsHiding(slips, found) {
  return KINDS.map((kind) => {
    const all = slips.filter((slip) => slip.kind === kind);
    const left = all.filter((slip) => !found.has(slip.id));
    return { kind, word: KIND_WORD[kind], total: all.length, left: left.length };
  });
}

// The unfound slip nearest the middle of the art: where a hint points first.
export function nearestMiddle(slips, found) {
  let best = null;
  let bestD = Infinity;
  for (const slip of slips) {
    if (found.has(slip.id)) continue;
    const cx = slip.rect[0] + slip.rect[2] / 2;
    const cy = slip.rect[1] + slip.rect[3] / 2;
    const d = (cx - 450) ** 2 + (cy - 330) ** 2;
    if (d < bestD) {
      bestD = d;
      best = slip;
    }
  }
  return best;
}

export { OBJECT_BY_ID };
