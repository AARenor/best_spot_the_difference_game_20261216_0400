// The slips a print run can make, and the hunt that asks you to catch them. A slip is always the same
// object at the same spot, changed the way a second printing changes it: a tint off, a lid up, one
// tooth fewer. Each has a weight, so the first print's slips are easy to catch and the last print's
// are the kind you only see on a second look.
import { SLOTS, slotCentre, slotReach } from './scene.js';
import { mulberry32, shuffled } from './rng.js';

/**
 * For each object, the slips that suit it: the flags its painter reads, and how hard the change is
 * to catch (1 plain, 2 needing a look, 3 needing a second look). The wording is the ledger's.
 */
export const SLIPS = {
  jar: [
    { id: 'tint', v: { hue: true }, weight: 1, note: 'the jar changed colour' },
    { id: 'tall', v: { taller: true }, weight: 2, note: 'the jar grew taller' },
    { id: 'emptied', v: { gone: true }, weight: 1, note: 'the jar left the shelf' },
  ],
  books: [
    { id: 'spine', v: { hue: true }, weight: 2, note: 'the top book changed colour' },
    { id: 'extra', v: { more: true }, weight: 2, note: 'a book was added' },
    { id: 'swept', v: { gone: true }, weight: 1, note: 'the books were taken away' },
  ],
  window: [
    { id: 'birds', v: { birds: 1 }, weight: 3, note: 'one bird left the sky' },
    { id: 'flock', v: { birds: 3 }, weight: 2, note: 'a third bird crossed the sky' },
    { id: 'moon', v: { moonless: true }, weight: 2, note: 'the moon went out' },
  ],
  lamp: [
    { id: 'out', v: { dark: true }, weight: 1, note: 'the lamp went out' },
    { id: 'hangs', v: { low: true }, weight: 3, note: 'the lamp hung lower' },
  ],
  globe: [
    { id: 'sea', v: { hue: true }, weight: 2, note: 'the globe changed colour' },
    { id: 'tilts', v: { lean: true }, weight: 3, note: 'the globe leaned further' },
  ],
  candle: [
    { id: 'snuffed', v: { out: true }, weight: 1, note: 'the candle was snuffed' },
    { id: 'taller', v: { tall: true }, weight: 2, note: 'the candle burned longer' },
  ],
  fern: [
    { id: 'frond', v: { extra: true }, weight: 2, note: 'the fern put out two fronds' },
    { id: 'pot', v: { hue: true }, weight: 2, note: 'the pot changed colour' },
  ],
  dividers: [{ id: 'open', v: { wide: true }, weight: 2, note: 'the dividers opened wider' }],
  chart: [
    { id: 'route', v: { noroute: true }, weight: 2, note: 'the route was left off the chart' },
    { id: 'stamp', v: { stamp: true }, weight: 3, note: 'the chart was stamped' },
  ],
  chest: [
    { id: 'lid', v: { open: true }, weight: 2, note: 'the chest lid lifted' },
    { id: 'brass', v: { brass: true }, weight: 3, note: 'the chest bands turned brass' },
  ],
  clock: [{ id: 'hour', v: { late: true }, weight: 3, note: 'the clock struck another hour' }],
  moth: [
    { id: 'wing', v: { hue: true }, weight: 2, note: 'the moth changed colour' },
    { id: 'turned', v: { turned: true }, weight: 3, note: 'the moth was pinned head down' },
  ],
  bottle: [
    { id: 'glass', v: { hue: true }, weight: 2, note: 'the bottle changed colour' },
    { id: 'drained', v: { low: true }, weight: 2, note: 'the bottle drained low' },
  ],
  mug: [
    { id: 'tin', v: { hue: true }, weight: 1, note: 'the mug changed colour' },
    { id: 'turned', v: { flip: true }, weight: 3, note: 'the mug turned its handle' },
  ],
  scroll: [{ id: 'ties', v: { more: true }, weight: 2, note: 'the rolled chart took a third tie' }],
  gear: [{ id: 'teeth', v: { more: true }, weight: 2, note: 'the gear gained two teeth' }],
  bell: [
    { id: 'small', v: { small: true }, weight: 2, note: 'the bell shrank a size' },
    { id: 'brass', v: { hue: true }, weight: 1, note: 'the bell lost its brass' },
  ],
  cat: [
    { id: 'tail', v: { tail: true }, weight: 2, note: 'the cat flicked its tail out' },
    { id: 'coat', v: { hue: true }, weight: 2, note: 'the cat changed colour' },
    { id: 'head', v: { headup: true }, weight: 3, note: 'the cat lifted its head' },
  ],
};

/** The three prints, in play order, with the clock the whole hunt gets. */
export const PRINTS_IN_PLAY = [
  { print: 0, count: 6, aim: 1, name: 'SEVEN IN THE MORNING' },
  { print: 1, count: 7, aim: 2, name: 'ONE IN THE AFTERNOON' },
  { print: 2, count: 8, aim: 3, name: 'EIGHT IN THE EVENING' },
];

export const CLOCK_SECONDS = 112;
export const MISS_PENALTY = 3;
export const HINT_COST = 5;
export const HINTS = 3;

/**
 * One hunt from a seed: three prints, and for each the slips the second printing made, each tied to
 * the slot whose object it altered. The same seed gives the same slips in the same places. A slip id
 * is used at most once in a hunt, so no print repeats the same joke: seven jars emptied would be a
 * plate with one difference on it, not seven.
 */
export function buildHunt(seed) {
  const rng = mulberry32(seed);
  const prints = [];
  const used = new Set();
  const told = new Set();
  for (const plan of PRINTS_IN_PLAY) {
    // A print picks its slots without repeating one an earlier print used, so every plate is a fresh
    // sweep of the attic rather than the same objects again.
    const free = SLOTS.map((slot, index) => ({ slot, index })).filter((entry) => !used.has(entry.index));
    const order = shuffled(rng, free);
    const slips = [];
    for (const entry of order) {
      if (slips.length >= plan.count) break;
      const all = SLIPS[entry.slot.kind] || [];
      // The slips that suit this print's difficulty, with one already told anywhere in the hunt taken
      // out; if that leaves none, the object simply does not slip on this print.
      const options = all.filter((slip) => slip.weight <= plan.aim + (plan.aim > 1 ? 1 : 0) && !told.has(`${entry.slot.kind}:${slip.id}`));
      if (options.length === 0) continue;
      const slip = options[Math.floor(rng() * options.length)];
      const centre = slotCentre(entry.slot);
      const reach = slotReach(entry.slot);
      slips.push({
        slot: entry.index,
        kind: entry.slot.kind,
        slip: slip.id,
        variant: slip.v,
        note: slip.note,
        x: centre.x,
        y: centre.y + reach.oy,
        hw: reach.hw,
        hh: reach.hh,
        found: false,
      });
      told.add(`${entry.slot.kind}:${slip.id}`);
      used.add(entry.index);
    }
    prints.push({ print: plan.print, name: plan.name, slips });
  }
  return { seed, prints };
}

/** How many slips the whole hunt holds, and how many are still to catch on the print at `index`. */
export function tally(hunt, index) {
  let total = 0;
  let left = 0;
  let foundHere = 0;
  for (let p = 0; p < hunt.prints.length; p += 1) {
    for (const slip of hunt.prints[p].slips) {
      total += 1;
      if (!slip.found) left += 1;
      else if (p === index) foundHere += 1;
    }
  }
  const here = hunt.prints[index] ? hunt.prints[index].slips.length : 0;
  return { total, left, foundHere, here, leftHere: here - foundHere };
}

/** The slips of one print as a Map from slot index to the flags its painter should read. */
export function slipsBySlot(print) {
  const map = new Map();
  for (const slip of print.slips) map.set(slip.slot, slip.variant);
  return map;
}

/** The nearest slip to a point on the plate, found or not, or null when the click hit nothing. */
export function slipAt(print, x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const slip of print.slips) {
    if (Math.abs(x - slip.x) > slip.hw || Math.abs(y - slip.y) > slip.hh) continue;
    const d = Math.hypot(x - slip.x, y - slip.y);
    if (d < bestDistance) {
      best = slip;
      bestDistance = d;
    }
  }
  return best;
}

/** The first slip not yet found on this print, for a hint to sweep toward. */
export function nextSlipless(print) {
  for (const slip of print.slips) if (!slip.found) return slip;
  return null;
}
