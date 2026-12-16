// The slips a print run can make, and the hunt that deals them. Every object on the plate has a short
// list of printing slips: a colour that went to another ink, a silhouette that came out taller or
// shorter, or a thing that simply is not on this impression at all. Each print in a hunt draws its
// slips from that table without repeating a spot or a slip, so the ledger never writes the same line
// twice and no click can ever be answered by two boxes at once.
import { SLOTS, slotCentre, slotReach } from './scene.js';
import { mulberry32, shuffled } from './rng.js';

/**
 * The slips, by object kind. `weight` is how loud the change is: 1 is a plain one, 2 a look, 3 a second
 * look. The first print of a hunt only takes plain slips, so the opening sheet asks for six eyes and no
 * memory; later prints reach for the quieter ones.
 */
export const SLIPS = {
  jar: [
    { id: 'tint', v: { hue: 1 }, weight: 2, note: 'the jar changed its water' },
    { id: 'tall', v: { taller: 1 }, weight: 2, note: 'the jar grew a hand taller' },
    { id: 'emptied', v: { gone: 1 }, weight: 1, note: 'the jar left the shelf' },
  ],
  books: [
    { id: 'spine', v: { hue: 1 }, weight: 2, note: 'one spine changed its coat' },
    { id: 'extra', v: { more: 1 }, weight: 2, note: 'a book joined the stack' },
    { id: 'swept', v: { gone: 1 }, weight: 1, note: 'the books were taken away' },
  ],
  window: [
    { id: 'birds', v: { birds: 1 }, weight: 3, note: 'a bird left the glass' },
    { id: 'flock', v: { birds: 3 }, weight: 2, note: 'two more birds came to the pane' },
    { id: 'moon', v: { moonless: 1 }, weight: 2, note: 'the moon went out' },
  ],
  lamp: [
    { id: 'out', v: { dark: 1 }, weight: 1, note: 'the lamp went dark' },
    { id: 'hangs', v: { low: 1 }, weight: 3, note: 'the lamp dropped on its chain' },
  ],
  globe: [
    { id: 'sea', v: { hue: 1 }, weight: 2, note: 'the globe turned its sea' },
    { id: 'tilts', v: { lean: 1 }, weight: 3, note: 'the globe tipped on its pin' },
  ],
  candle: [
    { id: 'snuffed', v: { out: 1 }, weight: 1, note: 'the candle was snuffed' },
    { id: 'taller', v: { tall: 1 }, weight: 2, note: 'the candle burned taller' },
  ],
  fern: [
    { id: 'frond', v: { extra: 1 }, weight: 2, note: 'the fern put out new fronds' },
    { id: 'pot', v: { hue: 1 }, weight: 2, note: 'the fern changed pots' },
  ],
  dividers: [
    { id: 'open', v: { wide: 1 }, weight: 2, note: 'the dividers opened wide' },
  ],
  chart: [
    { id: 'route', v: { noroute: 1 }, weight: 2, note: 'the chart lost its route' },
    { id: 'stamp', v: { stamp: 1 }, weight: 3, note: 'the chart was stamped' },
  ],
  chest: [
    { id: 'lid', v: { open: 1 }, weight: 2, note: 'the chest opened its lid' },
    { id: 'brass', v: { brass: 1 }, weight: 3, note: 'the chest came back in brass' },
  ],
  clock: [
    { id: 'hour', v: { late: 1 }, weight: 3, note: 'the clock struck a new hour' },
  ],
  moth: [
    { id: 'wing', v: { hue: 1 }, weight: 2, note: 'the moth spread other wings' },
    { id: 'turned', v: { turned: 1 }, weight: 3, note: 'the moth turned on its pin' },
  ],
  bottle: [
    { id: 'glass', v: { hue: 1 }, weight: 2, note: 'the bottle changed glass' },
    { id: 'drained', v: { low: 1 }, weight: 2, note: 'the bottle drained low' },
  ],
  mug: [
    { id: 'tin', v: { hue: 1 }, weight: 1, note: 'the mug lost its tin glaze' },
    { id: 'turned', v: { flip: 1 }, weight: 3, note: 'the mug turned its handle' },
  ],
  scroll: [
    { id: 'ties', v: { more: 1 }, weight: 2, note: 'the scroll gained a tie' },
  ],
  gear: [
    { id: 'teeth', v: { more: 1 }, weight: 2, note: 'the gear cut two more teeth' },
  ],
  bell: [
    { id: 'small', v: { small: 1 }, weight: 2, note: 'the bell shrank a size' },
    { id: 'brass', v: { hue: 1 }, weight: 1, note: 'the bell came back in brass' },
  ],
  cat: [
    { id: 'tail', v: { tail: 1 }, weight: 2, note: 'the cat lifted its tail' },
    { id: 'coat', v: { hue: 1 }, weight: 2, note: 'the cat changed coats' },
    { id: 'head', v: { headup: 1 }, weight: 3, note: 'the cat looked up' },
  ],
};

/** The three prints of a hunt, in the order they are played: how many slips, and how loud they may be. */
export const PRINTS_IN_PLAY = [
  { print: 0, count: 6, aim: 1, name: 'SEVEN IN THE MORNING' },
  { print: 1, count: 7, aim: 2, name: 'ONE IN THE AFTERNOON' },
  { print: 2, count: 8, aim: 3, name: 'EIGHT IN THE EVENING' },
];

export const CLOCK_SECONDS = 112;
export const MISS_PENALTY = 3;
export const HINT_COST = 5;
export const HINTS = 3;

/** Whether a slip is quiet enough for a print that aims at `aim`. */
function quietEnough(weight, aim) {
  return weight <= aim + (aim > 1 ? 1 : 0);
}

/** Place one slip of `kind` at a slot, which is all a placed slip is: a spot and the change on it. */
function place(slotIndex, kind, slip) {
  const slot = SLOTS[slotIndex];
  const c = slotCentre(slot);
  const reach = slotReach(slot);
  return {
    slot: slotIndex,
    kind,
    slip: slip.id,
    variant: slip.v,
    note: slip.note,
    x: c.x,
    y: c.y + reach.oy,
    hw: reach.hw,
    hh: reach.hh,
    found: false,
  };
}

/**
 * The hunt for a seed: three prints, their slips dealt from the slot table. The same seed gives the same
 * hunt on every machine. No slot and no slip is used twice in one hunt, and no print is ever left one
 * slip short: the walk takes what it can and a fallback fills the rest.
 */
export function buildHunt(seed) {
  const rng = mulberry32(seed);
  const usedSlots = new Set();
  const usedSlips = new Set();
  const prints = [];

  for (const plan of PRINTS_IN_PLAY) {
    const slips = [];
    const free = shuffled(rng, SLOTS.map((_, i) => i).filter((i) => !usedSlots.has(i)));
    for (const slotIndex of free) {
      if (slips.length >= plan.count) break;
      if (usedSlots.has(slotIndex)) continue;
      const kind = SLOTS[slotIndex].kind;
      const table = shuffled(rng, SLIPS[kind] || []);
      const pickSlip = table.find((s) => quietEnough(s.weight, plan.aim) && !usedSlips.has(`${kind}:${s.id}`));
      if (!pickSlip) continue;
      usedSlots.add(slotIndex);
      usedSlips.add(`${kind}:${pickSlip.id}`);
      slips.push(place(slotIndex, kind, pickSlip));
    }

    // The walk can only run short if a print's quiet slips are used up. Then any eligible slip will do,
    // on a free slot of its own kind, because a slip must live on the thing it changes.
    if (slips.length < plan.count) {
      for (const kind of Object.keys(SLIPS)) {
        if (slips.length >= plan.count) break;
        for (const s of SLIPS[kind]) {
          if (slips.length >= plan.count) break;
          if (!quietEnough(s.weight, plan.aim) || usedSlips.has(`${kind}:${s.id}`)) continue;
          const slotIndex = SLOTS.findIndex((slot, i) => slot.kind === kind && !usedSlots.has(i));
          if (slotIndex < 0) continue;
          usedSlots.add(slotIndex);
          usedSlips.add(`${kind}:${s.id}`);
          slips.push(place(slotIndex, kind, s));
        }
      }
    }

    prints.push({ print: plan.print, name: plan.name, slips });
  }

  return { seed, prints };
}

/** How the hunt stands: the whole set, the print in front of the player, and that print's own count. */
export function tally(hunt, index) {
  let total = 0;
  let left = 0;
  let here = 0;
  let foundHere = 0;
  hunt.prints.forEach((print, i) => {
    for (const slip of print.slips) {
      total += 1;
      if (!slip.found) left += 1;
      if (i === index) {
        here += 1;
        if (slip.found) foundHere += 1;
      }
    }
  });
  return { total, left, foundHere, here, leftHere: here - foundHere };
}

/** The slips of one print, keyed by slot, in the shape the plate itself takes. */
export function slipsBySlot(print) {
  const map = new Map();
  for (const slip of print.slips) map.set(slip.slot, slip.variant);
  return map;
}

/** The slip a click lands on: the nearest box that holds the point, or nothing. */
export function slipAt(print, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const slip of print.slips) {
    const dx = Math.abs(x - slip.x);
    const dy = Math.abs(y - slip.y);
    if (dx > slip.hw || dy > slip.hh) continue;
    const d = dx * dx + dy * dy;
    if (d < bestDist) {
      best = slip;
      bestDist = d;
    }
  }
  return best;
}

/** The first slip still hidden on a print, in the order the plate lists them, or null. */
export function nextSlipless(print) {
  return print.slips.find((slip) => slip.found === false) || null;
}
