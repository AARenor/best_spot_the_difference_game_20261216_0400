// The three benches, laid out once here as recipes, and the change plan that turns the right-hand
// print into a changed copy of the left. A bench is a backdrop tint and a list of placements in the
// 600x600 picture's coordinates; a change names one placement, the field it alters, and the ring a
// found mark should draw around it.
import { hashSeed, makeRng } from './rng.js';
import { PANEL_SIZE } from './theme.js';

export const SCENES = [
  {
    key: 'seven',
    name: 'Bench at Seven',
    subtitle: 'the shop before it opens',
    tint: 'seven',
    finds: 6,
    shelf: { y: 336, from: 250, to: 590 },
    placements: [
      { kind: 'wheel', x: 118, y: 470, s: 1, hue: 'teal' },
      { kind: 'spanners', x: 350, y: 214, s: 1, n: 3, hue: 'steel' },
      { kind: 'jar', x: 300, y: 336, s: 1, n: 4, hue: 'amber' },
      { kind: 'toolbox', x: 430, y: 336, s: 1, n: 3, hue: 'coral' },
      { kind: 'mug', x: 546, y: 336, s: 1, hue: 'leaf' },
      { kind: 'stand', x: 246, y: 592, s: 1, hue: 'rust' },
      { kind: 'plant', x: 470, y: 596, s: 1, n: 5, hue: 'rust' },
      { kind: 'cat', x: 96, y: 598, s: 1, hue: 'stone' },
    ],
  },
  {
    key: 'rain',
    name: 'Tyres and Rain',
    subtitle: 'the afternoon delivery',
    tint: 'rain',
    finds: 7,
    shelf: { y: 320, from: 40, to: 330 },
    placements: [
      { kind: 'wheel', x: 508, y: 462, s: 1, hue: 'coral' },
      { kind: 'spanners', x: 214, y: 196, s: 1, n: 4, hue: 'steel' },
      { kind: 'jar', x: 84, y: 320, s: 1, n: 3, hue: 'leaf' },
      { kind: 'toolbox', x: 216, y: 320, s: 1, n: 4, hue: 'teal' },
      { kind: 'mug', x: 318, y: 320, s: 1, hue: 'plum' },
      { kind: 'plant', x: 70, y: 598, s: 1, n: 6, hue: 'cream' },
      { kind: 'stand', x: 250, y: 596, s: 1, hue: 'amber' },
      { kind: 'cat', x: 388, y: 600, s: 1, hue: 'coral' },
    ],
  },
  {
    key: 'lamplight',
    name: 'Lamplight Service',
    subtitle: 'the last job of the day',
    tint: 'lamplight',
    finds: 8,
    shelf: { y: 330, from: 356, to: 596 },
    placements: [
      { kind: 'wheel', x: 120, y: 466, s: 1, hue: 'amber' },
      { kind: 'spanners', x: 500, y: 200, s: 1, n: 3, hue: 'steel' },
      { kind: 'jar', x: 406, y: 330, s: 1, n: 5, hue: 'coral' },
      { kind: 'toolbox', x: 512, y: 330, s: 1, n: 3, hue: 'cream' },
      { kind: 'mug', x: 580, y: 330, s: 1, hue: 'teal' },
      { kind: 'plant', x: 296, y: 598, s: 1, n: 5, hue: 'deepLeaf' },
      { kind: 'stand', x: 430, y: 594, s: 1, hue: 'steel' },
      { kind: 'cat', x: 196, y: 598, s: 1, hue: 'plum' },
    ],
  },
];

/**
 * The five kinds of change, plainest first. Each is made on one prop by changing one field of the
 * right-hand copy, and says how the hint line names it.
 */
const CHANGES = [
  {
    kind: 'vanish',
    on: ['jar', 'mug', 'toolbox', 'cat', 'plant'],
    label: 'one thing is not there',
    apply(prop) {
      prop.hidden = true;
    },
  },
  {
    kind: 'hue',
    on: ['toolbox', 'jar', 'mug', 'plant', 'cat', 'wheel', 'stand'],
    label: 'a colour went elsewhere',
    apply(prop) {
      const swap = { teal: 'coral', coral: 'teal', amber: 'leaf', leaf: 'amber', stone: 'plum', plum: 'stone', cream: 'coral', rust: 'teal', steel: 'rust', deepLeaf: 'amber' };
      prop.hue = swap[prop.hue] ?? 'coral';
    },
  },
  {
    kind: 'count',
    on: ['jar', 'toolbox', 'plant', 'spanners'],
    label: 'more or fewer than before',
    apply(prop, rng) {
      prop.n = Math.max(1, (prop.n ?? 3) + (rng.next() < 0.5 ? 1 : -1));
    },
  },
  {
    kind: 'shift',
    on: ['jar', 'mug', 'toolbox'],
    label: 'it moved a little',
    apply(prop, rng) {
      prop.dx = (rng.next() < 0.5 ? 1 : -1) * 20;
    },
  },
  {
    kind: 'flip',
    on: ['cat', 'mug', 'stand', 'wheel'],
    label: 'it faces the other way',
    apply(prop) {
      prop.flip = !prop.flip;
    },
  },
];

/** How far each prop kind reaches from its anchor, in its own units before scale: [cx, cy, w, h]. */
const BOX = {
  wheel: [0, -96, 196, 200],
  stand: [-6, -150, 150, 306],
  toolbox: [0, -46, 186, 104],
  spanners: [0, -108, 168, 116],
  jar: [0, -56, 78, 110],
  mug: [6, -52, 80, 104],
  plant: [0, -96, 130, 170],
  cat: [0, -46, 140, 96],
};

/**
 * The ring a found mark draws, from the box the change occupies: its middle and a radius that
 * brackets the change without swallowing the next prop along.
 */
export function ringFor(prop) {
  const [cx, cy, w, h] = BOX[prop.kind] ?? [0, -40, 90, 80];
  const x = prop.x + (prop.dx ?? 0) + cx * prop.s;
  const y = prop.y + cy * prop.s;
  const width = w * prop.s;
  const height = h * prop.s;
  return { cx: x, cy: y, r: Math.max(34, Math.min(74, Math.hypot(width, height) * 0.31)) };
}

/** Lays a bench out from its recipe: the same seed always gives the same small jitters. */
export function layoutRoom(scene, seed) {
  const rng = makeRng(hashSeed(seed, `${scene.key}:layout`));
  return scene.placements.map((placed, index) => ({
    id: index,
    kind: placed.kind,
    x: placed.x + (placed.drift ? rng.int(-3, 3) : 0),
    y: placed.y,
    s: placed.s ?? 1,
    n: placed.n,
    hue: placed.hue ?? 'stone',
    flip: false,
    rot: 0,
    dx: 0,
    steam: true,
    hidden: false,
  }));
}

/**
 * Picks the bench's differences and builds the second print: `base` is the left picture's props,
 * `changed` the right picture's copies with each chosen change applied, and each change carries the
 * ring and the one-line label the marks and the hint line use. The kinds are walked plainest first
 * and one of each is taken before any kind repeats, so a bench shows a spread rather than five
 * recoloured jars; a change whose ring would run off the picture is never picked.
 */
export function buildPair(scene, seed, index) {
  const base = layoutRoom(scene, seed);
  const rng = makeRng(hashSeed(seed, `${scene.key}:changes`));
  const wanted = scene.finds;
  // A late bench may use every kind; the first one only the three plainest.
  const ceiling = index === 0 ? 3 : CHANGES.length;
  const pool = CHANGES.slice(0, ceiling);

  const byKind = pool.map((change) => {
    const spots = [];
    for (let propIndex = 0; propIndex < base.length; propIndex += 1) {
      const prop = base[propIndex];
      if (!change.on.includes(prop.kind)) continue;
      const probe = { ...prop };
      if (change.kind === 'count') probe.n = (prop.n ?? 3) + 1;
      if (change.kind === 'shift') probe.dx = 20;
      const ring = ringFor(probe);
      const margin = ring.r + 14;
      if (ring.cx - margin < 0 || ring.cx + margin > PANEL_SIZE) continue;
      if (ring.cy - margin < 0 || ring.cy + margin > PANEL_SIZE) continue;
      spots.push(propIndex);
    }
    return { change, spots: rng.shuffle(spots) };
  });

  const changed = base.map((prop) => ({ ...prop }));
  const used = new Set();
  const changes = [];
  const perKind = new Map();
  const order = rng.shuffle(byKind);
  let round = 0;
  while (changes.length < wanted && round < 3) {
    let placed = 0;
    for (const bucket of order) {
      if (changes.length >= wanted) break;
      if ((perKind.get(bucket.change.kind) ?? 0) > round) continue;
      const spot = bucket.spots.find((propIndex) => !used.has(propIndex));
      if (spot === undefined) continue;
      const prop = changed[spot];
      bucket.change.apply(prop, rng);
      changes.push({
        id: `c${changes.length}`,
        kind: bucket.change.kind,
        label: bucket.change.label,
        propId: base[spot].id,
        ring: ringFor(prop),
      });
      used.add(spot);
      perKind.set(bucket.change.kind, round + 1);
      placed += 1;
    }
    if (placed === 0) break;
    round += 1;
  }
  // Number the finds left to right, so a player's numbering reads like a scan of the print.
  changes.sort((a, b) => a.ring.cx - b.ring.cx || a.ring.cy - b.ring.cy);
  changes.forEach((change, order_) => {
    change.id = `c${order_}`;
  });
  return { base, changed, changes };
}
