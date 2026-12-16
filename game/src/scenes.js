// The three workshop recipes, the six kinds of change, and the seeded pairing of an original with its
// second print. A change touches exactly one prop of the right-hand picture by changing one field of its copy.
import { HUE_POOL, PAL } from './theme.js';
import { propBox } from './props.js';
import { rngFor, pick, shuffled } from './rng.js';

export const KINDS = ['vanish', 'hue', 'count', 'shift', 'flip', 'size'];

// Which changes read clearly on which prop: a symmetric shape must not be flipped, a prop with nothing to
// count must not be counted.
const CAN = {
  poster: { count: false, flip: true },
  spanners: { count: true, flip: false },
  clock: { count: false, flip: false },
  lamp: { count: false, flip: true },
  jar: { count: true, flip: false },
  mug: { count: false, flip: true },
  kettle: { count: false, flip: true },
  plant: { count: false, flip: true },
  wheel: { count: false, flip: false },
  pump: { count: false, flip: true },
  tyre: { count: false, flip: false },
  stand: { count: false, flip: true },
  toolbox: { count: false, flip: false },
  cat: { count: false, flip: true },
  stool: { count: false, flip: false },
  rags: { count: true, flip: false },
};

const WALL_MIN = 12;
const WALL_MAX = 548;

function prop(id, kind, x, y, hue, extra = {}) {
  return { id, kind, x, y, hue, count: 3, scale: 1, flip: false, rotation: 0, shift: 0, hidden: false, ...extra };
}

/* ------------------------------------------------------------------ scenes */

export const SCENES = [
  {
    id: 'bench-seven',
    name: 'Bench at Seven',
    count: 6,
    wall: '#4f93d8',
    floor: '#f2dfb2',
    board: '#dfcf9e',
    shelf: '#f6e6bd',
    wallInk: '#2a5f92',
    props: [
      prop('poster', 'poster', 84, 194, 'rust'),
      prop('spanners', 'spanners', 368, 188, 'steel', { count: 3 }),
      prop('clock', 'clock', 504, 152, 'cream'),
      prop('lamp', 'lamp', 210, 202, 'teal'),
      prop('jar', 'jar', 62, 290, 'mint', { count: 6 }),
      prop('mug', 'mug', 132, 290, 'rose'),
      prop('kettle', 'kettle', 208, 290, 'sky'),
      prop('plant', 'plant', 44, 556, 'bone', { hue2: 'leaf' }),
      prop('rags', 'rags', 62, 474, 'plum', { count: 3, hue2: 'creamDeep' }),
      prop('wheel', 'wheel', 170, 496, 'charcoal', { spokes: 12 }),
      prop('pump', 'pump', 302, 452, 'brick'),
      prop('tyre', 'tyre', 262, 548, 'charcoal'),
      prop('stand', 'stand', 414, 522, 'brick'),
      prop('cat', 'cat', 452, 494, 'ochre'),
      prop('toolbox', 'toolbox', 490, 552, 'teal', { hue2: 'bone' }),
    ],
  },
  {
    id: 'tyres-rain',
    name: 'Tyres and Rain',
    count: 7,
    wall: '#d96234',
    floor: '#f4e3bb',
    board: '#e6d3a2',
    shelf: '#f8e9c0',
    wallInk: '#8f3a17',
    props: [
      prop('poster', 'poster', 96, 190, 'navy'),
      prop('spanners', 'spanners', 330, 186, 'ochre', { count: 4 }),
      prop('clock', 'clock', 476, 148, 'cream'),
      prop('lamp', 'lamp', 160, 200, 'brick'),
      prop('jar', 'jar', 58, 292, 'sky', { count: 5 }),
      prop('mug', 'mug', 126, 292, 'mint'),
      prop('kettle', 'kettle', 206, 292, 'plum'),
      prop('plant', 'plant', 36, 558, 'bone', { hue2: 'moss' }),
      prop('wheel', 'wheel', 210, 500, 'charcoal', { spokes: 12 }),
      prop('pump', 'pump', 330, 458, 'ochre'),
      prop('tyre', 'tyre', 150, 552, 'charcoal'),
      prop('stand', 'stand', 430, 524, 'teal'),
      prop('cat', 'cat', 486, 500, 'slate'),
      prop('toolbox', 'toolbox', 500, 556, 'rust', { hue2: 'creamDeep' }),
      prop('stool', 'stool', 348, 552, 'brick'),
    ],
  },
  {
    id: 'lamplight',
    name: 'Lamplight Service',
    count: 8,
    wall: '#7a56b0',
    floor: '#f4e3bb',
    board: '#d8c48c',
    shelf: '#f2e0b4',
    wallInk: '#4a2f74',
    props: [
      prop('poster', 'poster', 78, 188, 'teal'),
      prop('spanners', 'spanners', 350, 184, 'steel', { count: 3 }),
      prop('clock', 'clock', 500, 150, 'cream'),
      prop('lamp', 'lamp', 236, 196, 'rose'),
      prop('jar', 'jar', 60, 290, 'leaf', { count: 7 }),
      prop('mug', 'mug', 128, 290, 'amber'),
      prop('kettle', 'kettle', 202, 290, 'rust'),
      prop('plant', 'plant', 46, 556, 'bone', { hue2: 'leaf' }),
      prop('rags', 'rags', 118, 470, 'sky', { count: 4, hue2: 'creamDeep' }),
      prop('wheel', 'wheel', 196, 494, 'charcoal', { spokes: 12 }),
      prop('pump', 'pump', 316, 450, 'navy'),
      prop('tyre', 'tyre', 268, 550, 'charcoal'),
      prop('stand', 'stand', 416, 522, 'plum'),
      prop('cat', 'cat', 460, 492, 'cream'),
      prop('toolbox', 'toolbox', 496, 554, 'leaf', { hue2: 'bone' }),
      prop('stool', 'stool', 352, 558, 'rust'),
    ],
  },
];

export function sceneOf(index) {
  return SCENES[index % SCENES.length];
}

/* ----------------------------------------------------------------- changes */

function ringOf(box) {
  const w = box.x1 - box.x0;
  const h = box.y1 - box.y0;
  return {
    cx: (box.x0 + box.x1) / 2,
    cy: (box.y0 + box.y1) / 2,
    r: Math.max(34, Math.min(74, Math.hypot(w, h) * 0.31)),
  };
}

function fits(box) {
  return box.x0 >= WALL_MIN && box.x1 <= WALL_MAX && box.y0 >= 10 && box.y1 <= 556;
}

function union(a, b) {
  return {
    x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0),
    x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1),
  };
}

/** Try one change on a prop copy: returns { copy, box } or null when the change would not read or would run off. */
function attempt(base, kind, rng, index) {
  const can = CAN[base.kind] || { count: false, flip: false };
  const copy = { ...base };
  const before = propBox(base);
  if (kind === 'vanish') {
    copy.hidden = true;
  } else if (kind === 'hue') {
    const pool = HUE_POOL.filter((h) => h !== base.hue);
    copy.hue = pick(rng, pool);
  } else if (kind === 'count') {
    if (!can.count) return null;
    const dir = rng() > 0.5 ? 1 : -1;
    const start = base.count || 3;
    const next = start + dir;
    if (next < 2 || next > 8) return null;
    copy.count = next;
  } else if (kind === 'shift') {
    const dir = rng() > 0.5 ? 1 : -1;
    copy.shift = dir * 20;
  } else if (kind === 'flip') {
    if (!can.flip) return null;
    copy.flip = true;
  } else if (kind === 'size') {
    copy.scale = 1.3;
  } else {
    return null;
  }
  const after = propBox(copy);
  const box = union(before, after);
  if (!fits(box)) return null;
  // A mirrored or nudged prop must actually move its own box.
  if (kind === 'flip' || kind === 'shift') {
    const moved = Math.abs(after.x0 - before.x0) + Math.abs(after.x1 - before.x1) > 6;
    if (!moved) return null;
  }
  return { copy, box, ring: ringOf(box), kind, index };
}

/**
 * Build the original and the second print of one scene. Changes take the six kinds in turn before a kind may
 * repeat, never touch one prop twice, and every ring stays inside the panel.
 */
export function buildPair(scene, seed, index = 0) {
  const rng = rngFor(seed, `${scene.id}:${index}`);
  const base = scene.props.map((p) => ({ ...p }));
  const order = shuffled(rng, base.map((p) => p.id));
  const kinds = [];
  const wanted = scene.count;
  for (let i = 0; i < wanted; i++) kinds.push(KINDS[i % KINDS.length]);
  const changeKinds = shuffled(rng, kinds);
  const used = new Set();
  const changes = [];
  const changed = base.map((p) => ({ ...p }));

  for (const kind of changeKinds) {
    let placed = false;
    for (const id of order) {
      if (used.has(id)) continue;
      const p = base.find((q) => q.id === id);
      const got = attempt(p, kind, rng, changes.length);
      if (!got) continue;
      used.add(id);
      const slot = changed.findIndex((q) => q.id === id);
      changed[slot] = got.copy;
      changes.push({
        id: `c${changes.length}`, propId: id, kind, box: got.box, ring: got.ring,
      });
      placed = true;
      break;
    }
    if (!placed) {
      // Fall back to any kind that still fits, so a scene always reaches its count.
      for (const alt of KINDS) {
        if (placed) break;
        for (const id of order) {
          if (used.has(id)) continue;
          const p = base.find((q) => q.id === id);
          const got = attempt(p, alt, rng, changes.length);
          if (!got) continue;
          used.add(id);
          const slot = changed.findIndex((q) => q.id === id);
          changed[slot] = got.copy;
          changes.push({ id: `c${changes.length}`, propId: id, kind: alt, box: got.box, ring: got.ring });
          placed = true;
          break;
        }
      }
    }
  }

  changes.sort((a, b) => a.ring.cx - b.ring.cx || a.ring.cy - b.ring.cy);
  changes.forEach((c, i) => { c.n = i + 1; });

  return { scene, base, changed, changes };
}

/** The change whose ring contains a panel point, if any (used to score a click). */
export function changeAt(pair, x, y) {
  let best = null;
  for (const c of pair.changes) {
    const d = Math.hypot(x - c.ring.cx, y - c.ring.cy);
    if (d <= c.ring.r + 6 && (!best || d < best.d)) best = { change: c, d };
  }
  return best ? best.change : null;
}

export const INK = PAL.ink;
