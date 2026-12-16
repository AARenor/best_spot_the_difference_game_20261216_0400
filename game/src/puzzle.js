// The slips between the two sweeps: each site's drift, set on a copy of the scene so the first pass
// stays whole. A slip knows the kind of change, the point to hunt, how wide a click may land, and
// the phrase the log prints when it is found. Nothing here draws or times anything.

import { between, whole, pick } from './rng.js';
import { BASE_SIZE, SCENE_H, SCENE_W } from './painter.js';

const NOUNS = {
  fan: 'sea fan',
  kelpStrand: 'kelp strand',
  tubes: 'sponge tubes',
  anemone: 'anemone',
  shoal: 'shoal',
  boulder: 'boulder',
  urchin: 'urchin',
  starfish: 'starfish',
  shell: 'shell',
  brainCoral: 'brain coral',
};

const EXTRA_NOUNS = ['sea fan', 'anemone', 'urchin', 'starfish', 'shell', 'brain coral', 'kelp strand'];

// Only a creature whose up and its down differ shows a turn: the kelp strand and the brain coral are
// near enough the same half turned, and a slip that cannot be seen is no slip at all.
const FLIPPABLE = new Set(['fan', 'tubes', 'shell', 'starfish']);

// Only a creature painted in its own hue, and wide enough to show it, takes a recolour: the rock and
// the urchin are near-grey, and a shoal of small fish is too little paint to read a hue change in.
const COLOURFUL = new Set(['fan', 'kelpStrand', 'tubes', 'anemone', 'shell', 'brainCoral', 'starfish']);

// Only a creature with a broad body shows a change of size; a thin urchin or shell hardly moves.
const SIZABLE = new Set(['fan', 'kelpStrand', 'tubes', 'anemone', 'brainCoral', 'boulder', 'starfish']);

// Two slips closer than this would share one ring, so neither could be marked on its own.
const CLEAR = 66;

function whereEl(el) {
  const across = el.x < SCENE_W / 3 ? 'on the left' : el.x > (SCENE_W * 2) / 3 ? 'on the right' : 'mid-frame';
  const updown = el.y < SCENE_H * 0.42 ? 'high' : el.y > SCENE_H * 0.7 ? 'low' : 'mid-water';
  return `${updown} ${across}`;
}

function near(x, y, w, h) {
  const cx = Math.min(Math.max(x, w / 2), SCENE_W - w / 2);
  const cy = Math.min(Math.max(y, h / 2), SCENE_H - h / 2);
  return { x: cx, y: cy, w, h };
}

function far(taken, x, y) {
  return taken.every((spot) => Math.hypot(spot.x - x, spot.y - y) > CLEAR);
}

// The click patch of a slip: wide enough to cover the paint that actually changed, so a player who
// sees the difference can always land on it. A shoal is a wide row of small fish, so its patch is
// the row and not one fish: a missing shoal must be markable at either end of it.
function patchOf(el, extra = 0) {
  const size = BASE_SIZE * el.s;
  const spread = el.kind === 'shoal' ? size * 0.82 : size * 0.66;
  const r = Math.max(28, Math.round(spread) + extra);
  return { r, w: r * 2, h: r * 2 };
}

// One slip, chosen from the kinds this site allows, on an element that no earlier slip has touched
// and on a patch of water no earlier slip claims.
export function setSlip(scene, elements, kind, used, taken, rng) {
  const free = elements.filter((el) => el.alive && !used.has(el.id) && far(taken, el.x, el.y));
  if (free.length === 0) return null;
  const el = pick(rng, free);
  used.add(el.id);
  const noun = NOUNS[el.kind] ?? 'creature';
  const slip = { kind, id: el.id, el: el.kind, x: el.x, y: el.y, phrase: '', found: false };

  if (kind === 'gone') {
    el.alive = false;
    slip.phrase = `the ${noun} ${whereEl(el)} went missing`;
  } else if (kind === 'moved') {
    const dx = between(rng, 22, 34) * (rng() < 0.5 ? -1 : 1);
    const dy = between(rng, 15, 26) * (rng() < 0.5 ? -1 : 1);
    // Where it stood, so a click on either place names the slip it belongs to.
    slip.fromX = el.x;
    slip.fromY = el.y;
    el.x += dx;
    el.y += dy;
    const box = near(el.x, el.y, 40, 40);
    slip.x = box.x;
    slip.y = box.y;
    slip.phrase = `the ${noun} ${whereEl(el)} shifted`;
  } else if (kind === 'recoloured') {
    if (!COLOURFUL.has(el.kind)) {
      used.delete(el.id);
      return null;
    }
    el.hue = (el.hue + between(rng, 130, 210)) % 360;
    slip.phrase = `the ${noun} ${whereEl(el)} changed colour`;
  } else if (kind === 'resized') {
    if (!SIZABLE.has(el.kind)) {
      used.delete(el.id);
      return null;
    }
    el.s = el.s * (rng() < 0.5 ? between(rng, 1.4, 1.6) : between(rng, 0.56, 0.7));
    slip.phrase = `the ${noun} ${whereEl(el)} changed size`;
  } else if (kind === 'flipped') {
    if (!FLIPPABLE.has(el.kind)) {
      used.delete(el.id);
      return null;
    }
    el.flip = !el.flip;
    slip.phrase = `the ${noun} ${whereEl(el)} turned about`;
  } else if (kind === 'count') {
    if (el.kind !== 'shoal' || el.count < 3) {
      used.delete(el.id);
      return null;
    }
    el.count -= 1;
    // The shoal closes up as one fish leaves, so the slip is the shoal itself and its patch covers
    // the whole row: a player who sees the shoal change can mark it anywhere on it.
    const box = near(el.x, el.y, 40, 40);
    slip.x = box.x;
    slip.y = box.y;
    slip.w = 40;
    slip.h = 40;
    slip.r = Math.max(34, Math.round(BASE_SIZE * el.s * 0.82));
    slip.phrase = `the shoal ${whereEl(el)} lost a fish`;
  } else if (kind === 'extra') {
    const source = pick(rng, elements);
    const nounExtra = pick(rng, EXTRA_NOUNS);
    // The arriving creature is placed where the water is empty, so its slip reads as one new shape.
    let x = 0;
    let y = 0;
    let clear = false;
    for (let attempt = 0; attempt < 30 && !clear; attempt += 1) {
      x = between(rng, 58, SCENE_W - 58);
      y = between(rng, 76, SCENE_H - 82);
      clear = far(taken, x, y) && elements.every((other) => !other.alive || Math.hypot(other.x - x, other.y - y) > 60);
    }
    if (!clear) {
      used.delete(el.id);
      return null;
    }
    const fresh = {
      id: 1000 + elements.length,
      kind: source.kind === 'shoal' ? 'anemone' : source.kind,
      x,
      y,
      s: between(rng, 0.8, 1),
      hue: source.hue + between(rng, 60, 170),
      flip: rng() < 0.5,
      phase: between(rng, 0, Math.PI * 2),
      count: 0,
      alive: true,
    };
    elements.push(fresh);
    const box = near(x, y, 40, 40);
    const patch = patchOf(fresh, 6);
    slip.x = box.x;
    slip.y = box.y;
    slip.w = patch.w;
    slip.h = patch.h;
    slip.r = patch.r;
    slip.phrase = `an extra ${nounExtra} drifted in ${box.y < SCENE_H * 0.5 ? 'high' : 'low'}`;
    slip.x = Math.min(Math.max(slip.x, slip.r), SCENE_W - slip.r);
    slip.y = Math.min(Math.max(slip.y, slip.r), SCENE_H - slip.r);
    return slip;
  } else {
    return null;
  }

  const patch = patchOf(el);
  if (slip.w === undefined) {
    slip.r = patch.r;
    slip.w = patch.w;
    slip.h = patch.h;
  }
  slip.x = Math.min(Math.max(slip.x, slip.r), SCENE_W - slip.r);
  slip.y = Math.min(Math.max(slip.y, slip.r), SCENE_H - slip.r);
  return slip;
}

// The site's whole drift: `scene.after` is the second pass and `slips` is the list to hunt. Every kind
// the site allows appears at least once inside its stated count, so the ladder, the banner and the
// ledger all print the same number.
export function makePass(scene, site, rng) {
  // The first pass is a snapshot taken before any slip is set, and the second is its own copy: the
  // two plates must never share an element, or a slip would change both pictures at once.
  const before = scene.elements.map((el) => ({ ...el }));
  const after = before.map((el) => ({ ...el }));
  const used = new Set();
  const taken = [];
  const slips = [];

  const plan = site.kinds.slice(0, site.slips);
  while (plan.length < site.slips) plan.push(pick(rng, site.kinds));
  for (let i = plan.length - 1; i > 0; i -= 1) {
    const j = whole(rng, 0, i);
    const t = plan[i];
    plan[i] = plan[j];
    plan[j] = t;
  }

  let guard = 0;
  while (slips.length < site.slips && guard < 400) {
    guard += 1;
    // A kind that cannot be set on what is left (a count with no shoal, a spot already claimed) is
    // replaced by another kind the site allows rather than dropping the slip or retrying it forever.
    const kind = plan[slips.length] ?? pick(rng, site.kinds);
    const slip = setSlip(scene, after, kind, used, taken, rng);
    if (slip) {
      slip.id = slips.length;
      taken.push({ x: slip.x, y: slip.y });
      slips.push(slip);
    } else {
      const others = site.kinds.filter((other) => other !== kind);
      plan[slips.length] = pick(rng, others.length ? others : site.kinds);
      // After a few refusals of the same slot, the water is simply too full for another slip.
      if (guard > site.slips * 6) break;
    }
  }
  return { before, after, slips };
}

export function kindTally(slips) {
  const tally = {};
  for (const slip of slips) tally[slip.kind] = (tally[slip.kind] ?? 0) + 1;
  return tally;
}

export function findSlipAt(slips, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const slip of slips) {
    if (slip.found) continue;
    // A moved creature can be marked where it stood or where it went: both are the same slip.
    const places = [{ x: slip.x, y: slip.y }];
    if (slip.fromX !== undefined) places.push({ x: slip.fromX, y: slip.fromY });
    for (const place of places) {
      const d = Math.hypot(place.x - x, place.y - y);
      if (d <= slip.r && d < bestDist) {
        best = slip;
        bestDist = d;
      }
    }
  }
  return best;
}
