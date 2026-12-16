// The slips between the two photographs of one bench: six kinds of change, the click box each one
// leaves on both plates, and the pass that hides a seeded handful of them in the second plate.

import { paintsFor } from './props.js';
import { shuffled } from './rng.js';

const SCENE_W = 480;
const SCENE_H = 360;
const PAD = 3;

// The full label for each kind. frame.js's kindOf draws the SHORT form into the ledger's narrow
// cell and reaches these labels only for a kind that has no short form: at 13px a label and a place
// overrun the 102px cell in 12 of the 18 pairs, and three labels (Removed, Repainted, Swapped) do so
// in every place.
export const KINDS = {
  gone: { label: 'Removed', pen: '#b2452c' },
  recolour: { label: 'Repainted', pen: '#2c6e68' },
  moved: { label: 'Shifted', pen: '#7d54b8' },
  resized: { label: 'Grown', pen: '#a8731a' },
  leaned: { label: 'Tilted', pen: '#2b548e' },
  swapped: { label: 'Swapped', pen: '#a02c5a' },
};

/** The one-word form of each kind, for the ledger's narrow cell. */
export const SHORT = { gone: 'gone', recolour: 'paint', moved: 'move', resized: 'grow', leaned: 'tilt', swapped: 'swap' };

const LADDER = Object.keys(KINDS);

/** Where a painter puts the foot, as a share of the box height below the centre: a lean pivots there. */
const FEET = { basket: 0.33, cage: 0.15, lantern: 0.29 };
const footOf = (kind) => FEET[kind] ?? 0.6;

/** A paint of one hue as hex, so the painters' own shading of it still works. */
function paintedHex(hue, sat, light) {
  const h = ((((hue % 360) + 360) % 360) / 60) % 6;
  const c = (1 - Math.abs(2 * light - 1)) * sat;
  const x = c * (1 - Math.abs((h % 2) - 1));
  const m = light - c / 2;
  const [r, g, b] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h)];
  return `#${[r, g, b].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('')}`;
}

/** The repainted copy of a thing: its own paints at a new hue, or a body repaint if the thing's
 *  painter takes no hue into its body (its clay, straw, brass or cloth comes out the same). */
function repainted(prop, hue) {
  const shown = { ...prop, hue, ...paintsFor(prop.kind, hue) };
  if (shown.c1 === prop.c1 && shown.c2 === prop.c2 && shown.c3 === prop.c3) {
    shown.c1 = paintedHex(hue, 0.58, 0.46);
    shown.c2 = paintedHex(hue, 0.58, 0.3);
  }
  return shown;
}

/** The box a thing stands in, in scene pixels. */
export function boxOf(prop) {
  return { x: prop.x - prop.w / 2, y: prop.y - prop.h / 2, w: prop.w, h: prop.h };
}

/** Keeps a click box inside the plate, whatever a change did to the thing it holds. */
function onPlate(box) {
  const x = Math.min(Math.max(0, box.x), SCENE_W - 6);
  const y = Math.min(Math.max(0, box.y), SCENE_H - 6);
  return { x, y, w: Math.max(6, Math.min(SCENE_W, box.x + box.w) - x), h: Math.max(6, Math.min(SCENE_H, box.y + box.h) - y) };
}

const padded = (box, pad = PAD) => onPlate({ x: box.x - pad, y: box.y - pad, w: box.w + pad * 2, h: box.h + pad * 2 });

/** One maker per kind: the copy the second plate paints, and the box the reader must click. */
const MAKERS = {
  gone: (prop) => ({ shown: { ...prop }, box: padded(boxOf(prop)) }),

  recolour: (prop, set, index) => ({ shown: repainted(prop, prop.hue + 145 + index * 19), box: padded(boxOf(prop)) }),

  moved: (prop, set, index) => {
    const want = 24 + (index % 3) * 6;
    const right = SCENE_W - 2 - (prop.x + prop.w / 2);
    const left = prop.x - prop.w / 2 - 2;
    // No room to shift a thing clear of its old place: the sweep draws another kind instead.
    if (right < want && left < want) return null;
    const shown = { ...prop, x: prop.x + (right >= want ? want : -want) };
    // The ring spans the path: from where the thing stood to where it stands now.
    const x = Math.min(prop.x, shown.x) - prop.w / 2 - 2;
    const box = { x, y: prop.y - prop.h / 2 - 2, w: prop.w + want + 4, h: prop.h + 4 };
    return { shown, box };
  },

  resized: (prop, set, index) => {
    const scale = prop.w < 66 ? 1.34 : 1.22;
    // Grown about the foot, so a bigger thing still stands on its bench instead of sinking through it.
    const y = prop.y - prop.h * (scale - 1) * footOf(prop.kind);
    const w = prop.w * scale;
    const h = prop.h * scale;
    return { shown: { ...prop, scale, y }, box: padded({ x: prop.x - w / 2, y: y - h / 2, w, h }) };
  },

  leaned: (prop, set, index) => {
    const angle = (index % 2 === 0 ? 1 : -1) * 0.26;
    // A thing leans about its foot, so its top swings one way and its near corner the other: the box
    // takes in both swings, which is what makes the tilt visible.
    const swing = Math.sin(Math.abs(angle));
    const foot = footOf(prop.kind);
    const up = swing * prop.h * (0.5 + foot);
    const down = swing * prop.h * Math.max(0, foot - 0.5);
    const base = boxOf(prop);
    const box = { x: base.x - (angle > 0 ? down : up), y: base.y, w: base.w + up + down, h: base.h };
    return { shown: { ...prop, angle }, box: padded(box) };
  },

  swapped: (prop, set, index) => {
    const others = set.bench.filter((kind) => kind !== prop.kind);
    const kind = others[index % others.length] ?? prop.kind;
    const hue = prop.hue + 35;
    // The substitute takes the old thing's whole box and keeps its foot line, so a cage in a pot's
    // place still stands on the bench, and the ring covers the change on both plates.
    const y = prop.y + prop.h * (footOf(prop.kind) - footOf(kind));
    return { shown: { ...prop, ...paintsFor(kind, hue), kind, hue, y, angle: 0, scale: 1 }, box: padded({ ...boxOf(prop), y: y - prop.h / 2 }) };
  },
};

/** One change on one thing: its kind, the thing it changed, the plate's copy, the click box, and the
 *  mark the frame sets once the reader has found it. */
function slipFor(type, prop, set, index) {
  const made = MAKERS[type](prop, set, index);
  return made ? { type, prop, shown: made.shown, box: onPlate(made.box), found: false } : null;
}

/** The kinds this sweep may draw for a thing, from the count already set: the sweep mixes the kinds,
 *  and a thing with no room for one change can still take the next in the ladder. No swap on a shelf. */
function kindsFor(ladder, plain, prop, set, start) {
  const list = prop.place === 'shelf' || !set.bench.some((kind) => kind !== prop.kind) ? plain : ladder;
  return list.map((_, i) => list[(start + i) % list.length]);
}

/** How far apart two boxes lie: positive is clear, negative is how much they overlap. */
function clearance(a, b) {
  const dx = Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w));
  const dy = Math.max(b.y - (a.y + a.h), a.y - (b.y + b.h));
  return Math.max(dx, dy);
}

/** The smallest gap a box has against every slip of the sweep but the one it replaces. */
function crowding(box, slips, skip) {
  let room = Infinity;
  for (const slip of slips) if (slip !== skip) room = Math.min(room, clearance(box, slip.box));
  return room;
}

/** One try at the count: a shuffled walk of the props, each slip kept clear of the ones already set. */
function gather(props, ladder, plain, set, rng, count, gap) {
  const slips = [];
  for (const prop of shuffled(rng, props)) {
    if (slips.length >= count) break;
    for (const type of kindsFor(ladder, plain, prop, set, slips.length)) {
      const slip = slipFor(type, prop, set, slips.length);
      if (!slip || slips.some((other) => clearance(other.box, slip.box) < gap)) continue;
      slips.push(slip);
      break;
    }
  }
  return slips;
}

/**
 * The last resort, so the count is always met: a walk of the things still free with the gap opened
 * wide enough to accept every change it meets. Six walks are tried and the one whose new slips stand
 * furthest apart is kept, so even a crowded plate keeps its final marks apart.
 */
function fill(built, ladder, plain, set, rng, want, taken) {
  let best = null;
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const free = built.props.filter((prop) => !taken.some((slip) => slip.prop === prop));
    const slips = taken.concat(gather(free, ladder, plain, set, rng, want - taken.length, -Infinity));
    // Only a slip that is new to this walk tells the walks apart; the taken slips are the same in
    // each, so counting those would flatten every walk to one fixed number.
    let room = Infinity;
    for (const slip of slips.slice(taken.length)) room = Math.min(room, crowding(slip.box, slips, slip));
    if (!best || room > best.room) best = { slips, room };
  }
  // A crowded plate would otherwise take the first kind of the ladder over and over: the kinds the
  // sweep has used least are handed out first, but only where a change keeps its box as clear as the
  // old one was, so the reader still gets several kinds and no two marks crowd each other.
  const used = new Map();
  for (const slip of best.slips) used.set(slip.type, (used.get(slip.type) ?? 0) + 1);
  for (const slip of best.slips) {
    if (used.get(slip.type) < 2) continue;
    for (const type of kindsFor(ladder, plain, slip.prop, set, 0)) {
      if ((used.get(type) ?? 0) >= used.get(slip.type)) continue;
      const swap = slipFor(type, slip.prop, set, 0);
      if (!swap || crowding(swap.box, best.slips, slip) < crowding(slip.box, best.slips, slip)) continue;
      used.set(slip.type, used.get(slip.type) - 1);
      used.set(type, (used.get(type) ?? 0) + 1);
      Object.assign(slip, swap);
      break;
    }
  }
  return best.slips;
}

/**
 * Makes the second plate: `count` things changed, no two of them the same thing, none so close to
 * another that a click could be meant for both. The gap starts wide and narrows only when the
 * bench is too crowded to fill the count at that spacing.
 */
export function makePass(built, set, rng, count) {
  const want = Math.max(0, Math.floor(count));
  const ladder = shuffled(rng, LADDER);
  const plain = ladder.filter((type) => type !== 'swapped');
  let slips = [];
  for (const gap of [26, 18, 12, 7, 3, 0]) {
    slips = gather(built.props, ladder, plain, set, rng, want, gap);
    if (slips.length >= want) break;
  }
  if (slips.length < want) slips = fill(built, ladder, plain, set, rng, want, slips);
  return { byProp: new Map(slips.map((slip) => [slip.prop, slip])), extra: [], slips };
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

/** The unfound slip nearest a point, so a hint always lands somewhere useful. */
export function nearestUnfound(plate, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const slip of plate.slips) {
    if (slip.found) continue;
    const dx = slip.box.x + slip.box.w / 2 - x;
    const dy = slip.box.y + slip.box.h / 2 - y;
    if (dx * dx + dy * dy < bestDist) {
      bestDist = dx * dx + dy * dy;
      best = slip;
    }
  }
  return best;
}
