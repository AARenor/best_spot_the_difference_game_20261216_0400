// The two sweeps and the slips between them. `before` and `after` are separate deep copies of the
// scene, so a slip can only ever change the copy it is applied to: the reef itself is never touched.
//
// A slip needs four guarantees at once: 66px of air from every other slip, a click ring that sits
// whole inside the plate, a kind it is allowed to be, and (for a move) a landing spot that is far
// enough to read. The builder draws a pass, checks all four, and re-draws on a fresh sub-stream
// until one lands clean.

import { BASE_SIZE, LATTICE, CREATURE_NAMES } from './painter.js';
import { KIND_ORDER, kindPlan } from './sites.js';

const MIN_GAP = 66;
const ATTEMPTS = 60;
const PLATE_PAD = 2;

// The click patch a slip needs: a shoal is a wide row and gets the wider factor, an arriving
// creature a little extra so it is easy to catch on the plate it appears in.
export function patchRadius(elKind, s, grown = s) {
  const wide = Math.max(s, grown);
  if (elKind === 'shoal') return Math.max(28, Math.round(BASE_SIZE * wide * 0.82));
  return Math.max(28, Math.round(BASE_SIZE * wide * 0.62));
}

export function slipRadius(elKind, s, kind, grown = s) {
  const r = patchRadius(elKind, s, grown);
  return kind === 'extra' ? r + 6 : r;
}

export function cloneElement(el) {
  return {
    kind: el.kind,
    x: el.x,
    y: el.y,
    s: el.s,
    rot: el.rot,
    turn: el.turn,
    hue: el.hue,
    hue2: el.hue2,
    fish: el.fish,
    ownHue: el.ownHue,
    alive: el.alive,
    extra: el.extra,
    tone: el.tone,
  };
}

function cloneAll(elements) {
  return elements.map(cloneElement);
}

// Bodies that carry a broad, unbroken silhouette: safe to grow or shrink and still read.
const BROAD = new Set(['seaFan', 'kelp', 'sponge', 'anemone', 'boulder', 'starfish', 'brain']);
// Creatures whose top and bottom differ, so a half-turn is visible rather than a wobble.
const TURNABLE = new Set(['seaFan', 'sponge', 'shell', 'starfish']);

function ringFits(el, r, w, h) {
  return el.x - r >= PLATE_PAD && el.x + r <= w - PLATE_PAD
    && el.y - r >= PLATE_PAD && el.y + r <= h - PLATE_PAD;
}

// The room a ring has at a stand, given the plate it is drawn on.
function roomAt(x, y, w, h) {
  return Math.min(x - PLATE_PAD, w - PLATE_PAD - x, y - PLATE_PAD, h - PLATE_PAD - y);
}

function canHost(kind, el, w, h) {
  if (kind === 'extra') return el.extra === true;
  if (!el.alive || el.extra) return false;
  switch (kind) {
    case 'gone':
      // A shoal is a thin row of small fish, so removing one whole reads faintly and steps on the
      // count kind: a shoal only ever loses a single fish.
      return el.kind !== 'shoal';
    case 'moved':
      return el.kind !== 'shoal';
    case 'recoloured':
      // Only a creature painted in its own hue, never the grey boulder or the small fish.
      return el.ownHue;
    case 'resized':
      return BROAD.has(el.kind) && roomAt(el.x, el.y, w, h) >= 30;
    case 'flipped':
      return TURNABLE.has(el.kind);
    case 'count':
      return el.kind === 'shoal' && el.fish >= 3;
    default:
      return false;
  }
}

// ------------------------------------------------------------------ landings for a move

function freeCells(scene, elements) {
  const taken = new Set();
  for (const el of elements) {
    for (let i = 0; i < scene.cells.length; i += 1) {
      const cell = scene.cells[i];
      if (Math.abs(cell.x - el.x) < 0.5 && Math.abs(cell.y - el.y) < 0.5) taken.add(i);
    }
  }
  return scene.cells.filter((_, i) => !taken.has(i));
}

function landingsFor(el, r, elements, scene, w, h) {
  const spots = [];
  const near = freeCells(scene, elements).filter((cell) => cell.x !== el.x || cell.y !== el.y);
  const pushes = [
    [0, 0], [10, 0], [-10, 0], [0, 8], [0, -8], [10, 10], [-10, -10], [10, -10], [-10, 10],
  ];
  for (const cell of near) {
    for (const [ox, oy] of pushes) {
      const x = cell.x + ox;
      const y = cell.y + oy;
      if (Math.abs(x - el.x) < 24 || Math.abs(y - el.y) < 17) continue;
      if (x < LATTICE.x0 - 10 || x > LATTICE.x0 + (LATTICE.cols - 1) * LATTICE.colStep + 10) continue;
      if (y < LATTICE.y0 - 10 || y > LATTICE.y0 + (LATTICE.rows - 1) * LATTICE.rowStep + 10) continue;
      if (roomAt(x, y, w, h) < r) continue;
      let clear = true;
      for (const other of elements) {
        if (other === el) continue;
        if (Math.hypot(other.x - x, other.y - y) < 62) {
          clear = false;
          break;
        }
      }
      if (clear) spots.push({ x, y });
    }
  }
  return spots;
}

function anchorsFor(kind, index, elements, scene, rng, w, h) {
  const el = elements[index];
  const r = slipRadius(el.kind, el.s, kind);
  if (kind === 'moved') {
    if (roomAt(el.x, el.y, w, h) < r) return null;
    const spots = landingsFor(el, r, elements, scene, w, h);
    if (spots.length === 0) return null;
    const spot = rng.pick(spots);
    return { x: spot.x, y: spot.y, from: { x: el.x, y: el.y } };
  }
  if (roomAt(el.x, el.y, w, h) < r) return null;
  return { x: el.x, y: el.y, from: null };
}

function farEnough(anchor, placed) {
  for (const p of placed) {
    if (Math.hypot(p.x - anchor.x, p.y - anchor.y) < MIN_GAP) return false;
    if (p.from && Math.hypot(p.from.x - anchor.x, p.from.y - anchor.y) < MIN_GAP) return false;
    if (anchor.from) {
      if (Math.hypot(p.x - anchor.from.x, p.y - anchor.from.y) < MIN_GAP) return false;
      if (p.from && Math.hypot(p.from.x - anchor.from.x, p.from.y - anchor.from.y) < MIN_GAP) return false;
    }
  }
  return true;
}

// Hardest kind first, then a bounded backtracking search with fresh shuffles.
function assignKinds(elements, kinds, scene, rng, w, h) {
  const order = kinds.slice().sort((a, b) => {
    const na = elements.filter((el) => canHost(a, el, w, h)).length;
    const nb = elements.filter((el) => canHost(b, el, w, h)).length;
    return na - nb;
  });

  const used = new Set();
  const placed = [];
  const picks = [];
  let budget = 60000;

  const walk = (at) => {
    if (at === order.length) return true;
    if (budget <= 0) return false;
    const kind = order[at];
    const candidates = [];
    for (let i = 0; i < elements.length; i += 1) {
      if (used.has(i)) continue;
      if (!canHost(kind, elements[i], w, h)) continue;
      candidates.push(i);
    }
    for (const index of rng.shuffled(candidates)) {
      budget -= 1;
      if (budget <= 0) return false;
      const anchor = anchorsFor(kind, index, elements, scene, rng, w, h);
      if (!anchor) continue;
      if (!farEnough(anchor, placed)) continue;
      used.add(index);
      placed.push(anchor);
      picks.push({ kind, index, anchor });
      if (walk(at + 1)) return true;
      picks.pop();
      placed.pop();
      used.delete(index);
    }
    return false;
  };

  return walk(0) ? picks : null;
}

// Every slip's anchors (a move keeps two) must clear every *other* slip by 66px. A move's own two
// anchors are one slip, and both mark it, so they only need to be far enough apart to read.
function spaced(picks) {
  for (let i = 0; i < picks.length; i += 1) {
    for (let j = i + 1; j < picks.length; j += 1) {
      const a = picks[i].anchor;
      const b = picks[j].anchor;
      const pairs = [[a, b]];
      if (a.from) pairs.push([a.from, b]);
      if (b.from) pairs.push([a, b.from]);
      if (a.from && b.from) pairs.push([a.from, b.from]);
      for (const [p, q] of pairs) {
        if (Math.hypot(p.x - q.x, p.y - q.y) < MIN_GAP) return false;
      }
    }
  }
  return true;
}

// A resize grows the paint around its own centre. Grow only into room the ring can still cover,
// otherwise shrink, which always fits.
function resizeFactor(el, r0, w, h, rng) {
  const room = roomAt(el.x, el.y, w, h);
  const ceiling = room / (BASE_SIZE * 0.62);
  const grown = el.s * 1.6;
  if (grown <= ceiling && el.s * 1.4 <= ceiling) {
    return rng.between(1.4, 1.6);
  }
  const cap = Math.min(1.6, ceiling / el.s);
  if (cap >= 1.4) return rng.between(1.4, cap);
  return rng.between(0.56, 0.7);
}

export function makePass(scene, site, rng, size = { w: 470, h: 344 }) {
  const elements = scene.elements;
  const kinds = kindPlan(site, rng);
  const { w, h } = size;

  for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
    const picks = assignKinds(elements, kinds, scene, rng, w, h);
    if (!picks || !spaced(picks)) continue;

    const before = cloneAll(elements);
    const after = cloneAll(elements);
    const slips = [];

    // Ladder order, so the ledger and the log read the way the player learns the kinds.
    const ordered = picks.slice().sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind));
    let id = 0;
    for (const pick of ordered) {
      const { kind, index, anchor } = pick;
      const a = before[index];
      const b = after[index];
      let radius = slipRadius(a.kind, a.s, kind);
      if (kind === 'gone') {
        b.alive = false;
      } else if (kind === 'extra') {
        a.alive = false;
        b.alive = true;
      } else if (kind === 'moved') {
        b.x = anchor.x;
        b.y = anchor.y;
      } else if (kind === 'recoloured') {
        const spin = rng.between(130, 210) * (rng.next() < 0.5 ? -1 : 1);
        b.hue2 = (((a.hue + spin) % 360) + 360) % 360;
      } else if (kind === 'resized') {
        b.s = a.s * resizeFactor(a, radius, w, h, rng);
        radius = slipRadius(a.kind, a.s, kind, b.s);
      } else if (kind === 'flipped') {
        b.turn = true;
      } else if (kind === 'count') {
        b.fish = a.fish - 1;
      }

      slips.push({
        id,
        kind,
        index,
        el: a.kind,
        name: CREATURE_NAMES[a.kind] ?? 'creature',
        x: anchor.x,
        y: anchor.y,
        fromX: anchor.from ? anchor.from.x : null,
        fromY: anchor.from ? anchor.from.y : null,
        r: radius,
        found: false,
      });
      id += 1;
    }

    return { before, after, slips };
  }

  throw new Error(`site ${site.numeral} cannot host ${site.slips} clean slips`);
}

// The nearest slip under a click, if any. A moved creature answers both at its old spot and its new.
export function findSlipAt(slips, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const slip of slips) {
    let d = Math.hypot(slip.x - x, slip.y - y);
    if (slip.fromX !== null) d = Math.min(d, Math.hypot(slip.fromX - x, slip.fromY - y));
    if (d <= slip.r && d < bestDist) {
      best = slip;
      bestDist = d;
    }
  }
  return best;
}

export function kindTally(slips) {
  const rows = [];
  for (const key of KIND_ORDER) {
    const of = slips.filter((slip) => slip.kind === key);
    if (of.length === 0) continue;
    rows.push({ key, total: of.length, found: of.filter((slip) => slip.found).length });
  }
  return rows;
}
