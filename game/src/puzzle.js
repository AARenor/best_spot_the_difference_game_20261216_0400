// The slips between the two photographs. Six kinds of change, each with its own name for the ledger:
// a thing taken away, a thing repainted, a thing moved, a thing grown, a thing tilted, and a thing
// swapped for another. A slip keeps the box you click, on either plate, and the box is sized from
// where the thing really stands, so the ring lands on the change and not beside it.

import { NOON } from './palette.js';
import { paintsFor } from './props.js';
import { shuffled } from './rng.js';

export const KINDS = {
  gone: { label: 'Taken away', pen: '#c0492f' },
  recolour: { label: 'Repainted', pen: '#2f6f6a' },
  moved: { label: 'Moved along', pen: '#8a5cc0' },
  resized: { label: 'Grown', pen: '#b07a1e' },
  leaned: { label: 'Tipped over', pen: '#2f5896' },
  swapped: { label: 'Swapped out', pen: '#a83260' },
};

/** The one-word name of a kind, for the ledger where a narrow cell must still read at a glance. */
export const SHORT = {
  gone: 'gone',
  recolour: 'paint',
  moved: 'move',
  resized: 'grow',
  leaned: 'tilt',
  swapped: 'swap',
};

const LADDER = ['gone', 'recolour', 'moved', 'resized', 'leaned', 'swapped', 'recolour', 'moved', 'gone', 'resized', 'leaned', 'swapped'];

/** The share of a box's height below its centre where its foot rests; a lean pivots there. */
const FOOT_SHARE = 0.6;

/** The box a thing occupies, in scene pixels, used to place its ring and to hit-test a click. */
export function boxOf(prop) {
  return {
    x: prop.x - prop.w * 0.5,
    y: prop.y - prop.h * 0.5,
    w: prop.w,
    h: prop.h,
  };
}

function padBox(box, padX, padY) {
  return { x: box.x - padX, y: box.y - padY, w: box.w + padX * 2, h: box.h + padY * 2 };
}

/** A copy of a prop with the change applied, and the box the reader must click. */
function slipFor(type, prop, built, count) {
  const base = boxOf(prop);
  switch (type) {
    case 'gone':
      return { type, prop, shown: prop, box: padBox(base, 3, 3) };
    case 'recolour': {
      const hue = (prop.hue + 150 + count * 17) % 360;
      const shown = { ...prop, c1: `hsl(${hue} 58% 46%)`, c2: `hsl(${hue} 58% 32%)`, c3: prop.c3 === NOON.leafB ? NOON.leafA : prop.c3 };
      return { type, prop, shown, box: padBox(base, 3, 3) };
    }
    case 'moved': {
      const dx = prop.place === 'bench' ? 26 + (count % 3) * 6 : 20;
      const shown = { ...prop, x: prop.x + dx };
      // The ring spans the path, from where the thing stood to where it stands now.
      return { type, prop, shown, box: padBox({ ...boxOf(shown), w: base.w + dx }, 2, 3) };
    }
    case 'resized': {
      const scale = prop.w < 70 ? 1.34 : 1.22;
      // Grows about its foot, so it still stands on the bench rather than sinking through it.
      const footShift = (prop.h * scale - prop.h) * FOOT_SHARE;
      const shown = { ...prop, scale, y: prop.y - footShift };
      return { type, prop, shown, box: padBox({ x: prop.x - prop.w * scale * 0.5, y: prop.y - footShift - prop.h * scale * 0.5, w: prop.w * scale, h: prop.h * scale }, 3, 3) };
    }
    case 'leaned': {
      const angle = (count % 2 === 0 ? 1 : -1) * 0.27;
      const shown = { ...prop, angle };
      // The top of a leaned thing swings out to one side, so its box takes that in.
      const swing = Math.sin(Math.abs(angle)) * prop.h;
      const cx = prop.x + (angle > 0 ? swing * 0.5 : -swing * 0.5);
      return { type, prop, shown, box: padBox({ x: cx - prop.w * 0.5, y: prop.y - prop.h * 0.5, w: prop.w + swing * 0.4, h: prop.h }, 3, 3) };
    }
    case 'swapped': {
      // The thing is not itself any more: another thing of the bench stands in its place, smaller,
      // so the change reads as a substitution rather than as growth.
      const others = built.set.bench.filter((kind) => kind !== prop.kind);
      const kind = others[count % Math.max(1, others.length)] ?? prop.kind;
      const shown = {
        ...prop,
        ...paintsFor(kind, prop.hue + 40),
        kind,
        x: prop.x,
        y: prop.y - 4,
        w: prop.w * 0.66,
        h: prop.h * 0.82,
        hue: (prop.hue + 40) % 360,
        scale: 1,
      };
      return { type, prop, shown, box: padBox({ x: prop.x - prop.w * 0.36, y: prop.y - prop.h * 0.46, w: prop.w * 0.72, h: prop.h * 0.92 }, 2, 2) };
    }
    default:
      return { type: 'recolour', prop, shown: prop, box: base };
  }
}

/**
 * Makes the second plate: the same props with `count` slips applied, no two on the same thing and
 * none so close together that one click could be meant for both. The gap between slips starts wide
 * and tightens only when the bench is too crowded to fill the count at that spacing.
 */
export function makePass(built, set, rng, count) {
  const kinds = shuffled(rng, LADDER);
  for (const gap of [18, 12, 6, 0]) {
    const pool = shuffled(rng, built.props);
    const byProp = new Map();
    const picked = [];
    for (const prop of pool) {
      if (picked.length >= count) break;
      // Nothing is swapped on a crowded shelf, where a substitute would have nowhere to stand.
      let type = null;
      for (let k = 0; k < kinds.length; k += 1) {
        const candidate = kinds[(picked.length + k) % kinds.length];
        if (candidate === 'swapped' && prop.place === 'shelf') continue;
        type = candidate;
        break;
      }
      if (!type) continue;
      const slip = slipFor(type, prop, built, picked.length);
      if (picked.some((other) => overlap(other.box, slip.box, gap))) continue;
      picked.push(slip);
      byProp.set(prop, slip);
    }
    if (picked.length >= count) return { byProp, extra: [], slips: picked };
  }
  // A bench with too few things on it for the count: the last resort still fills the sweep.
  const byProp = new Map();
  const picked = [];
  for (const prop of built.props) {
    if (picked.length >= count) break;
    const candidate = kinds[picked.length % kinds.length];
    const type = candidate === 'swapped' && prop.place === 'shelf' ? 'recolour' : candidate;
    const slip = slipFor(type, prop, built, picked.length);
    picked.push(slip);
    byProp.set(prop, slip);
  }
  return { byProp, extra: [], slips: picked };
}

function overlap(a, b, gap) {
  return !(a.x + a.w + gap < b.x || b.x + b.w + gap < a.x || a.y + a.h + gap < b.y || b.y + b.h + gap < a.y);
}

/** The slip a click in scene pixels lands on, or null. The smallest box wins, so a small thing in
 *  front of a larger one can always be clicked on its own. */
export function slipAt(plate, x, y) {
  let best = null;
  for (const slip of plate.slips) {
    if (slip.found) continue;
    const box = slip.box;
    if (x < box.x || x > box.x + box.w || y < box.y || y > box.y + box.h) continue;
    if (!best || box.w * box.h < best.box.w * best.box.h) best = slip;
  }
  return best;
}

/** A hint is the unfound slip nearest a point, so a nudge always lands somewhere useful. */
export function nearestUnfound(plate, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const slip of plate.slips) {
    if (slip.found) continue;
    const cx = slip.box.x + slip.box.w / 2;
    const cy = slip.box.y + slip.box.h / 2;
    const dist = (cx - x) ** 2 + (cy - y) ** 2;
    if (dist < bestDist) {
      bestDist = dist;
      best = slip;
    }
  }
  return best;
}
