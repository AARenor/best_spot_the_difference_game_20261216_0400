// The three rooms, laid out once here as recipes, and the change plan that turns the right-hand
// picture into the left one's mirror with a deliberate set of differences. A room is a backdrop tint
// and a list of placements in the 600x600 panel's coordinates; a change names one placement, the
// field it alters and the box that a found mark should ring.
import { hashSeed, makeRng } from './rng.js';
import { SCENE } from './theme.js';

/**
 * The scenes in the order they are played: each raises the count of differences and the room's
 * clutter, and each has its own light, so the three passes never look like the same frame twice.
 * Every room fills the whole panel: high wall things, a loaded shelf at eye height, tables and
 * plants at floor level, so no corner of the picture is empty space. Furniture is cream and amber
 * against a saturated wall, so a prop's outline stays readable when the panel is shrunk.
 */
export const SCENES = [
  {
    key: 'sunroom',
    name: 'The Sunroom',
    subtitle: 'eight in the morning',
    tint: 'morning',
    finds: 6,
    shelf: { y: 330, from: 250, to: 590 },
    placements: [
      { kind: 'window', x: 118, y: 360, s: 1, hue: 'cream' },
      { kind: 'wallClock', x: 306, y: 168, s: 1, hue: 'cream' },
      { kind: 'frame', x: 414, y: 176, s: 1, hue: 'amber' },
      { kind: 'card', x: 512, y: 214, s: 1, hue: 'cream' },
      { kind: 'frame', x: 556, y: 300, s: 1, hue: 'leaf', w: 74, h: 56 },
      { kind: 'books', x: 300, y: 330, s: 1, n: 3, hue: 'amber' },
      { kind: 'jar', x: 366, y: 330, s: 1, n: 4, hue: 'coral' },
      { kind: 'jar', x: 418, y: 330, s: 1, n: 3, hue: 'plum' },
      { kind: 'bowl', x: 484, y: 330, s: 1, n: 3, hue: 'amber' },
      { kind: 'mug', x: 552, y: 330, s: 1, hue: 'leaf' },
      { kind: 'cabinet', x: 64, y: 590, s: 1, n: 3, hue: 'cream' },
      { kind: 'palm', x: 540, y: 596, s: 1, n: 7, hue: 'leaf' },
      { kind: 'table', x: 388, y: 574, s: 1, n: 1, hue: 'cream' },
      { kind: 'cat', x: 388, y: 478, s: 1, hue: 'stone' },
      { kind: 'tank', x: 226, y: 588, s: 1, n: 2, hue: 'glass' },
      { kind: 'stool', x: 150, y: 552, s: 1, hue: 'cream' },
      { kind: 'snail', x: 296, y: 598, s: 1, hue: 'coral' },
    ],
  },
  {
    key: 'nook',
    name: 'The Fern Nook',
    subtitle: 'rain just stopped',
    tint: 'noon',
    finds: 7,
    shelf: { y: 322, from: 34, to: 330 },
    placements: [
      { kind: 'frame', x: 116, y: 178, s: 1, hue: 'teal' },
      { kind: 'card', x: 196, y: 224, s: 1, hue: 'amber' },
      { kind: 'window', x: 392, y: 370, s: 1, hue: 'cream' },
      { kind: 'wallClock', x: 524, y: 166, s: 1, hue: 'cream' },
      { kind: 'frame', x: 560, y: 268, s: 1, hue: 'plum', w: 82, h: 62 },
      { kind: 'jar', x: 74, y: 322, s: 1, n: 3, hue: 'leaf' },
      { kind: 'books', x: 146, y: 322, s: 1, n: 4, hue: 'coral' },
      { kind: 'bowl', x: 216, y: 322, s: 1, n: 4, hue: 'cream' },
      { kind: 'jar', x: 276, y: 322, s: 1, n: 5, hue: 'teal' },
      { kind: 'snail', x: 320, y: 322, s: 1, hue: 'amber' },
      { kind: 'hanger', x: 470, y: 500, s: 1, n: 5, hue: 'coral' },
      { kind: 'palm', x: 60, y: 598, s: 1, n: 9, hue: 'deepLeaf' },
      { kind: 'can', x: 176, y: 592, s: 1, hue: 'teal' },
      { kind: 'lamp', x: 264, y: 586, s: 1, hue: 'cream' },
      { kind: 'bench', x: 400, y: 580, s: 1, n: 1, hue: 'cream' },
      { kind: 'mug', x: 434, y: 548, s: 1, hue: 'plum' },
      { kind: 'tank', x: 528, y: 588, s: 1, n: 3, hue: 'glass' },
      { kind: 'stool', x: 340, y: 552, s: 1, hue: 'cream' },
    ],
  },
  {
    key: 'tanks',
    name: 'The Tank Corner',
    subtitle: 'lamplight at dusk',
    tint: 'evening',
    finds: 8,
    shelf: { y: 336, from: 356, to: 596 },
    placements: [
      { kind: 'wallClock', x: 68, y: 162, s: 1, hue: 'cream' },
      { kind: 'card', x: 150, y: 216, s: 1, hue: 'amber' },
      { kind: 'frame', x: 236, y: 172, s: 1, hue: 'leaf' },
      { kind: 'frame', x: 314, y: 232, s: 1, hue: 'coral', w: 70, h: 52 },
      { kind: 'window', x: 470, y: 356, s: 1, moon: true, hue: 'cream' },
      { kind: 'jar', x: 400, y: 336, s: 1, n: 5, hue: 'coral' },
      { kind: 'mug', x: 452, y: 336, s: 1, hue: 'teal' },
      { kind: 'books', x: 512, y: 336, s: 1, n: 3, hue: 'plum' },
      { kind: 'snail', x: 566, y: 336, s: 1, hue: 'amber' },
      { kind: 'cabinet', x: 556, y: 596, s: 1, n: 3, hue: 'cream' },
      { kind: 'tank', x: 142, y: 580, s: 1, n: 3, hue: 'glass' },
      { kind: 'palm', x: 272, y: 598, s: 1, n: 7, hue: 'deepLeaf' },
      { kind: 'bench', x: 392, y: 580, s: 1, n: 0, hue: 'cream' },
      { kind: 'cat', x: 400, y: 556, s: 1, hue: 'coral' },
      { kind: 'lamp', x: 64, y: 590, s: 1, hue: 'cream' },
      { kind: 'radio', x: 336, y: 598, s: 1, hue: 'cream' },
      { kind: 'hanger', x: 208, y: 470, s: 1, n: 4, hue: 'plum' },
    ],
  },
];

/**
 * The changes a room can carry: each one names the prop kinds it can be made on, how the right-hand
 * prop differs, and what the change is called in the hint line. They are ordered here from the
 * plainest to the subtlest, and a later scene draws from the tail of the list as well as the head.
 */
const CHANGES = [
  {
    kind: 'vanish',
    on: ['jar', 'mug', 'books', 'snail', 'card', 'hanger', 'stool', 'radio', 'can', 'bowl', 'frame'],
    label: 'one thing is not there',
    apply(prop) {
      prop.hidden = true;
    },
  },
  {
    kind: 'hue',
    on: ['jar', 'mug', 'books', 'bowl', 'can', 'radio', 'stool', 'lamp', 'fernet', 'fern', 'palm', 'cat', 'hanger', 'snail', 'card', 'frame', 'tank', 'cabinet'],
    label: 'a colour went elsewhere',
    apply(prop, rng) {
      const swap = { leaf: 'coral', coral: 'leaf', teal: 'amber', amber: 'teal', plum: 'leaf', cream: 'coral', stone: 'plum', wood: 'teal', deepLeaf: 'amber', glass: 'cream', deepTeal: 'coral' };
      prop.hue = swap[prop.hue] ?? 'coral';
      // Keep the rng read so a plan's calls stay in a fixed order.
      rng.chance(0.5);
    },
  },
  {
    kind: 'count',
    on: ['jar', 'books', 'bowl', 'fern', 'tank', 'hanger', 'card', 'cabinet', 'palm'],
    label: 'more or fewer than before',
    apply(prop, rng) {
      prop.n = Math.max(1, (prop.n ?? 3) + (rng.chance(0.6) ? 1 : -1));
    },
  },
  {
    kind: 'shift',
    on: ['jar', 'mug', 'bowl', 'snail', 'books', 'radio'],
    label: 'it moved a little',
    apply(prop, rng) {
      prop.dx = (rng.chance(0.5) ? 1 : -1) * 20;
    },
  },
  {
    kind: 'flip',
    on: ['cat', 'can', 'radio', 'snail', 'mug', 'palm'],
    label: 'it faces the other way',
    apply(prop) {
      prop.flip = !prop.flip;
    },
  },
  {
    kind: 'size',
    on: ['jar', 'mug', 'frame', 'card', 'books', 'bowl'],
    label: 'one is bigger',
    apply(prop) {
      prop.s = prop.s * 1.3;
    },
  },
  {
    kind: 'tilt',
    on: ['frame', 'card'],
    label: 'it hangs crooked',
    apply(prop, rng) {
      prop.rot = (rng.chance(0.5) ? 1 : -1) * 0.26;
    },
  },
  {
    kind: 'detail',
    on: ['mug', 'window', 'tank'],
    label: 'a small thing changed',
    apply(prop) {
      if (prop.kind === 'mug') prop.steam = prop.steam === false;
      else if (prop.kind === 'window') prop.moon = !prop.moon;
      else prop.fishHue = prop.fishHue ? null : 'coral';
    },
  },
];

/** How far each prop kind reaches from its anchor, in its own units before scale: [cx, cy, w, h]. */
const BOX = {
  tank: [0, -56, 152, 116],
  fern: [0, -86, 108, 140],
  palm: [-4, -132, 210, 236],
  jar: [0, -38, 52, 78],
  books: [0, -24, 100, 48],
  kettle: [4, -46, 92, 92],
  mug: [6, -40, 60, 82],
  bowl: [0, -26, 86, 52],
  cat: [0, -34, 108, 70],
  lamp: [0, -58, 92, 116],
  wallClock: [0, -44, 74, 82],
  frame: [0, -44, 94, 90],
  window: [0, -72, 144, 140],
  stool: [0, -15, 86, 32],
  can: [0, -42, 74, 84],
  radio: [2, -38, 94, 78],
  snail: [4, -22, 62, 44],
  hanger: [0, -146, 72, 110],
  bench: [0, -22, 226, 44],
  card: [0, -27, 70, 56],
  cabinet: [0, -120, 124, 244],
  table: [0, -104, 170, 132],
};

/**
 * The box a change occupies in the panel, so the found ring lands on the thing that changed rather
 * than on the prop's anchor: the prop's own reach, widened a little for a grown or tilted prop.
 */
export function changeBox(prop) {
  const [cx, cy, w, h] = BOX[prop.kind] ?? [0, -30, 70, 60];
  const grow = prop.s > 1.2 ? 1.18 : 1;
  const x = prop.x + (prop.dx ?? 0) + cx * prop.s;
  const y = prop.y + cy * prop.s;
  const width = w * prop.s * grow;
  const height = h * prop.s * grow;
  return {
    x,
    y,
    w: width,
    h: height,
    cx: x,
    cy: y,
    r: Math.min(96, Math.max(30, Math.hypot(width, height) * 0.42)),
  };
}

/** Lays a room out from its recipe: the same seed always gives the same small jitters. */
export function layoutRoom(scene, seed) {
  const rng = makeRng(hashSeed(seed, `${scene.key}:layout`));
  return scene.placements.map((placed, index) => ({
    id: index,
    kind: placed.kind,
    x: placed.x + (placed.drift ? rng.range(-3, 3) : 0),
    y: placed.y,
    s: placed.s ?? 1,
    n: placed.n,
    hue: placed.hue ?? 'stone',
    w: placed.w,
    h: placed.h,
    flip: false,
    rot: 0,
    dx: 0,
    steam: true,
    moon: Boolean(placed.moon),
    fishHue: null,
    hidden: false,
  }));
}

/**
 * Picks the room's differences and builds the second picture: `base` is the left panel's props,
 * `changed` the right panel's copies with each chosen change applied, and each change carries the
 * box and the one-line label the hint line and the found marks use. The pick is seeded and walks the
 * change kinds from plainest to subtlest, taking one of each in turn before any kind is used twice,
 * so a room shows a spread of kinds rather than six recoloured jars.
 */
export function buildPair(scene, seed, index) {
  const base = layoutRoom(scene, seed);
  const rng = makeRng(hashSeed(seed, `${scene.key}:changes`));
  const wanted = scene.finds;
  // A late scene may use every kind; an early one only the plainest half.
  const ceiling = index === 0 ? 4 : index === 1 ? 7 : CHANGES.length;
  const pool = CHANGES.slice(0, ceiling);

  // For each change kind, its allowed placements in a seeded order. A placement whose found ring
  // would run off the panel is dropped: every difference must be ringable inside the picture.
  const byKind = pool.map((change) => {
    const spots = [];
    for (let propIndex = 0; propIndex < base.length; propIndex += 1) {
      const prop = base[propIndex];
      if (!change.on.includes(prop.kind)) continue;
      if (prop.kind === 'fern' && change.kind === 'hue') continue;
      const probe = { ...prop };
      if (change.kind === 'size') probe.s = prop.s * 1.3;
      if (change.kind === 'shift') probe.dx = 20;
      const box = changeBox(probe);
      const margin = box.r + 16;
      if (box.cx - margin < 0 || box.cx + margin > SCENE.width || box.cy - margin < 0 || box.cy + margin > SCENE.height) continue;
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
    let placedThisRound = 0;
    for (const bucket of order) {
      if (changes.length >= wanted) break;
      if ((perKind.get(bucket.change.kind) ?? 0) > round) continue;
      const spot = bucket.spots.find((propIndex) => !used.has(propIndex));
      if (spot === undefined) continue;
      const prop = changed[spot];
      bucket.change.apply(prop, rng);
      const box = changeBox(prop);
      changes.push({
        id: changes.length,
        kind: bucket.change.kind,
        label: bucket.change.label,
        propIndex: spot,
        x: box.cx,
        y: box.cy,
        r: box.r,
      });
      used.add(spot);
      perKind.set(bucket.change.kind, round + 1);
      placedThisRound += 1;
    }
    if (placedThisRound === 0) break;
    round += 1;
  }
  // Number the finds left to right and top to bottom, so a player's numbering reads like a scan of
  // the picture rather than the order the plan happened to pick them in.
  changes.sort((a, b) => (Math.abs(a.y - b.y) > 70 ? a.y - b.y : a.x - b.x));
  changes.forEach((change, order_) => {
    change.id = order_;
  });
  return { base, changed, changes };
}
