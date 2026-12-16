// The three workshop recipes, the six kinds of difference, and the seeded
// generator that builds a pair of prop lists from one recipe.
//
// A scene is a wall/floor light plus a list of props in 560x560 panel
// coordinates. buildPair returns the original list, the altered list, and the
// change records (with the box each change occupies, for the found ring).

import { PALETTE, PROP_HUES } from './theme.js';
import { PROP_BOX } from './props.js';
import { makeRng, hashSeed } from './rng.js';

function lumOf(name) {
  const hex = PALETTE[name] || '#ffffff';
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return (r * 299 + g * 587 + b * 114) / 1000;
}

export const KINDS = ['vanish', 'hue', 'count', 'shift', 'flip', 'size'];

export const KIND_LABEL = {
  vanish: 'missing',
  hue: 'recoloured',
  count: 'count changed',
  shift: 'moved',
  flip: 'mirrored',
  size: 'larger',
};

// Props whose `count` field the count kind may touch.
const COUNTABLE = new Set(['wheel', 'spanners', 'jar', 'rags']);

// Props with no left-right symmetry in their art: only these may be mirrored,
// otherwise a flip would be invisible and unfair. The hanging lamp is left out on
// purpose: its shade and glow are symmetric, so a mirrored lamp would be a
// difference the player could never honestly find.
const FLIPPABLE = new Set(['wheel', 'tyre', 'spanners', 'mug', 'kettle', 'plant', 'cat', 'clock', 'poster', 'stand', 'rags', 'pump', 'toolbox']);

const PANEL = 560;

function p(kind, x, y, extra = {}) {
  return { kind, x, y, hue: 'cream', count: undefined, scale: 1, flip: false, shift: 0, rot: 0, hidden: false, ...extra };
}

// The shared furniture of every bench: pegboard, shelf line, floor line.
export const FURNITURE = {
  peg: { x: 26, y: 52, w: 232, h: 206 },
  shelf: { x: 262, y: 334, w: 282, h: 14 },
  floorY: 404,
};

const benchMain = [
  p('clock', 100, 138, { hue: 'cream' }),
  p('poster', 468, 186, { hue: 'rust' }),
  p('lamp', 300, 250, { hue: 'teal' }),
  p('spanners', 116, 256, { hue: 'sky', count: 3 }),
  p('jar', 300, 334, { hue: 'sky', count: 6 }),
  p('mug', 352, 334, { hue: 'amber' }),
  p('kettle', 424, 334, { hue: 'rose' }),
  p('wheel', 112, 470, { hue: 'sand', count: 10 }),
  p('stand', 412, 472, { hue: 'slate' }),
  p('plant', 516, 482, { hue: 'rust' }),
  p('toolbox', 78, 548, { hue: 'moss' }),
  p('tyre', 226, 522, { hue: 'slate' }),
  p('stool', 318, 550, { hue: 'creamDeep' }),
  p('cat', 430, 552, { hue: 'amber' }),
  p('rags', 176, 552, { hue: 'sand', count: 3 }),
  p('pump', 508, 552, { hue: 'rust' }),
];

const benchRain = [
  p('clock', 96, 132, { hue: 'sky' }),
  p('poster', 468, 176, { hue: 'plum' }),
  p('lamp', 296, 246, { hue: 'sand' }),
  p('spanners', 112, 252, { hue: 'amber', count: 3 }),
  p('jar', 296, 334, { hue: 'moss', count: 5 }),
  p('mug', 348, 334, { hue: 'teal' }),
  p('kettle', 420, 334, { hue: 'cream' }),
  p('wheel', 108, 466, { hue: 'rose', count: 10 }),
  p('tyre', 196, 506, { hue: 'plum' }),
  p('stand', 400, 468, { hue: 'rust' }),
  p('plant', 512, 478, { hue: 'teal' }),
  p('toolbox', 70, 546, { hue: 'sky' }),
  p('stool', 300, 548, { hue: 'moss' }),
  p('cat', 424, 550, { hue: 'cream' }),
  p('rags', 168, 550, { hue: 'plum', count: 3 }),
  p('pump', 500, 548, { hue: 'slate' }),
];

const benchLamp = [
  p('clock', 104, 140, { hue: 'amber' }),
  p('poster', 472, 188, { hue: 'teal' }),
  p('lamp', 288, 252, { hue: 'amber' }),
  p('spanners', 120, 258, { hue: 'cream', count: 3 }),
  p('jar', 298, 334, { hue: 'rose', count: 6 }),
  p('mug', 350, 334, { hue: 'moss' }),
  p('kettle', 424, 334, { hue: 'sky' }),
  p('wheel', 110, 468, { hue: 'teal', count: 10 }),
  p('stand', 404, 470, { hue: 'cream' }),
  p('plant', 514, 480, { hue: 'plum' }),
  p('toolbox', 76, 548, { hue: 'rust' }),
  p('tyre', 220, 510, { hue: 'moss' }),
  p('stool', 310, 548, { hue: 'sky' }),
  p('cat', 428, 550, { hue: 'slate' }),
  p('rags', 172, 550, { hue: 'teal', count: 4 }),
  p('pump', 504, 546, { hue: 'amber' }),
];

export const SCENES = [
  {
    id: 'bench-seven',
    name: 'Bench at Seven',
    count: 6,
    wall: '#2f5f6e',
    wallLow: '#3d7281',
    peg: '#8c6a44',
    pegHole: '#5d4527',
    floor: '#e7d2a8',
    floorLine: '#cdb389',
    shelf: '#cba07a',
    frame: '#f6ecdb',
    props: benchMain,
  },
  {
    id: 'tyres-rain',
    name: 'Tyres and Rain',
    count: 7,
    wall: '#c6d9e4',
    wallLow: '#b3cbd9',
    peg: '#9b7d5a',
    pegHole: '#6d5236',
    floor: '#39474f',
    floorLine: '#4a5b64',
    shelf: '#c99f74',
    frame: '#f6ecdb',
    props: benchRain,
  },
  {
    id: 'lamplight',
    name: 'Lamplight Service',
    count: 8,
    wall: '#57362e',
    wallLow: '#66423a',
    peg: '#9c7648',
    pegHole: '#6a4c28',
    floor: '#efdcbe',
    floorLine: '#d5bd99',
    shelf: '#c9a27a',
    frame: '#f6ecdb',
    props: benchLamp,
  },
];

export function sceneOf(index) {
  return SCENES[index % SCENES.length];
}

// Box a prop fills in panel coordinates, given its fields. Slightly padded so a
// ring has room to breathe around a thin prop, then clipped to the print: a prop
// standing on the very bottom edge has a box that runs to the paper, not past it.
function boxOf(prop) {
  const spec = PROP_BOX[prop.kind] || { hw: 40, h: 60 };
  const s = prop.scale || 1;
  const hw = spec.hw * s + 6;
  const h = spec.h * s + 6;
  const cx = prop.x + (prop.shift || 0);
  const x = Math.max(0, cx - hw);
  const y = Math.max(0, prop.y - h + 2);
  const right = Math.min(PANEL, cx + hw);
  const bottom = Math.min(PANEL, prop.y + 2);
  return { x, y, w: Math.max(4, right - x), h: Math.max(4, bottom - y) };
}

// Whether a change can be ringed legibly: ringOf keeps every ring on the paper,
// so what is left to check is that the ring is big enough to point at the thing
// rather than at a spot.
function fits(box) {
  return ringOf({ box }).r >= 26;
}

function boxUnion(a, b) {
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  const r = Math.max(a.x + a.w, b.x + b.w);
  const bo = Math.max(a.y + a.h, b.y + b.h);
  return { x, y, w: r - x, h: bo - y };
}

function supports(kind, prop) {
  if (kind === 'count') {
    if (!COUNTABLE.has(prop.kind)) return false;
    // The painter has to be able to show the change: one more for a full rack is
    // no change at all.
    const base = prop.count === undefined ? 3 : prop.count;
    const cap = prop.kind === 'jar' ? 9 : prop.kind === 'rags' ? 5 : prop.kind === 'spanners' ? 5 : 60;
    return base + 1 <= cap || base - 1 >= 1;
  }
  if (kind === 'flip') return FLIPPABLE.has(prop.kind);
  return true;
}

function applyChange(kind, prop, rng, index) {
  const copy = { ...prop };
  if (kind === 'vanish') {
    copy.hidden = true;
  } else if (kind === 'hue') {
    // Pick a colour that is clearly a different weight of ink, not just a
    // neighbouring hue: a recolour has to read at 768 pixels wide.
    const base = lumOf(prop.hue);
    const strong = PROP_HUES.filter((h) => h !== prop.hue && Math.abs(lumOf(h) - base) >= 55);
    const pool = strong.length > 0 ? strong : PROP_HUES.filter((h) => h !== prop.hue);
    copy.hue = rng.pick(pool);
  } else if (kind === 'count') {
    const base = prop.count === undefined ? 3 : prop.count;
    const cap = prop.kind === 'jar' ? 9 : prop.kind === 'rags' ? 5 : prop.kind === 'spanners' ? 5 : 60;
    const canUp = base + 1 <= cap;
    const canDown = base > 1;
    // supports() has already guaranteed one of these.
    copy.count = canUp && (!canDown || rng.chance(0.5)) ? base + 1 : base - 1;
  } else if (kind === 'shift') {
    copy.shift = rng.chance(0.5) ? 20 : -20;
  } else if (kind === 'flip') {
    copy.flip = true;
  } else if (kind === 'size') {
    copy.scale = 1.3;
  }
  copy.tag = `${prop.kind}-${index}`;
  return copy;
}

// Builds the original and altered prop lists for one scene of one run: each
// change lands on a different prop, and the kinds are taken one of each in turn
// before any kind repeats, as a queue that a scene can defer but never reorder.
export function buildPair(scene, seed, index = 0) {
  const rng = makeRng(hashSeed(seed, scene.id, index));
  const wanted = scene.count;
  const kindQueue = rng.shuffle(KINDS.slice());
  const used = new Set();
  const changes = [];
  const changed = scene.props.map((prop, i) => ({ ...prop, tag: `${prop.kind}-${i}` }));

  const candidatesFor = (kind) => {
    const out = [];
    for (let i = 0; i < changed.length; i += 1) {
      const prop = scene.props[i];
      if (used.has(i)) continue;
      if (!supports(kind, prop)) continue;
      if (kind === 'shift') {
        if (!fits(boxOf({ ...prop, shift: 20 })) || !fits(boxOf({ ...prop, shift: -20 }))) continue;
      } else if (kind === 'size') {
        if (!fits(boxOf({ ...prop, scale: 1.3 }))) continue;
      } else if (!fits(boxOf(prop))) continue;
      out.push(i);
    }
    return out;
  };

  const deferred = [];
  let guard = 0;
  while (changes.length < wanted && guard < 600) {
    guard += 1;
    // Take the next kind in turn. If this scene cannot host it right now, put it
    // at the back of the queue and try the one after: the order is only ever
    // deferred, never broken. Unused props only ever run out, so a kind with no
    // candidates is dead for the rest of this pair and is dropped.
    if (kindQueue.length === 0) kindQueue.push(...deferred.splice(0));
    if (kindQueue.length === 0) {
      // Every kind was impossible: take the first kind that still has a home.
      const alt = KINDS.find((k) => candidatesFor(k).length > 0);
      if (!alt) break;
      kindQueue.push(alt);
    }
    const kind = kindQueue.shift();
    const candidates = candidatesFor(kind);
    if (candidates.length === 0) {
      if (!deferred.includes(kind)) deferred.push(kind);
      else {
        // second look with the same answer: this kind cannot happen here
        deferred.splice(deferred.indexOf(kind), 1);
      }
      continue;
    }
    kindQueue.push(...deferred.splice(0));
    const pick = rng.pick(candidates);
    used.add(pick);
    const prop = scene.props[pick];
    const before = boxOf(prop);
    const copy = applyChange(kind, prop, rng, changes.length);
    changed[pick] = copy;
    let box = before;
    if (kind === 'shift') box = boxUnion(before, boxOf(copy));
    else if (kind === 'size') box = boxOf(copy);
    changes.push({ kind, tag: copy.tag, propIndex: pick, box, order: changes.length });
  }

  return { scene, base: scene.props.map((prop, i) => ({ ...prop, tag: `${prop.kind}-${i}` })), changed, changes };
}

// Where a change's ring sits: centre and radius from its box, kept inside the
// panel and sized to bracket the change rather than the prop's whole bounding
// box (a wheel is tall; its ring still has to sit on the wheel and stay on the
// print).
export function ringOf(change) {
  const b = change.box;
  const half = Math.max(b.w, b.h) / 2;
  // A ring the size of the thing changed: big enough to read as "that thing",
  // never so big it swallows its neighbours on the print.
  let r = Math.min(78, Math.max(30, half * 0.86 + 6));
  // Slide the centre to keep the whole ring on the paper (a prop standing on the
  // floor gets its ring pushed up off the edge). Only if the print cannot hold a
  // ring this big at all does it lose radius.
  const span = PANEL - 10;
  if (r * 2 > span) r = span / 2;
  const cx = Math.min(PANEL - 5 - r, Math.max(5 + r, b.x + b.w / 2));
  const cy = Math.min(PANEL - 5 - r, Math.max(5 + r, b.y + b.h / 2));
  return { cx, cy, r };
}
