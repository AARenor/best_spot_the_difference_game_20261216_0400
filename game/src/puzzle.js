// puzzle.js -- the slips a print run can make, and the hunt that deals them.
// Every object in the cafe carries the same three slips, and each one changes the whole thing rather
// than a fleck: it is printed in another glaze, it is printed a size out, or it is not printed at
// all. None of them tests eyesight, and all of them are fair: the change is always on the object the
// ledger names.
import { SLOTS, slotCentre, slotReach } from './scene.js';
import { mulberry32, shuffled } from './rng.js';

/**
 * The slips, by object kind. `weight` is how loud the change is: 1 is a colour, 2 a size, 3 an
 * omission. The first sitting only takes colour slips, so the opening sheet asks for six eyes and no
 * memory; the later sittings print a size out, and the last one leaves things off the plate.
 */
export const SLIPS = {
  window: [
    { id: 'hue', v: { hue: 1 }, weight: 1, note: 'the window took the evening sky' },
    { id: 'small', v: { size: 0.78 }, weight: 2, note: 'the window printed a size smaller' },
    { id: 'gone', v: { gone: 1 }, weight: 3, note: 'the window was not printed' },
  ],
  lamp: [
    { id: 'hue', v: { hue: 1 }, weight: 1, note: 'the lamp came back in another enamel' },
    { id: 'large', v: { size: 1.24 }, weight: 2, note: 'the lamp printed a size larger' },
    { id: 'gone', v: { gone: 1 }, weight: 3, note: 'the lamp was not printed' },
  ],
  clock: [
    { id: 'hue', v: { hue: 1 }, weight: 1, note: 'the clock came back in green enamel' },
    { id: 'small', v: { size: 0.76 }, weight: 2, note: 'the clock printed a size smaller' },
    { id: 'gone', v: { gone: 1 }, weight: 3, note: 'the clock was not printed' },
  ],
  frame: [
    { id: 'hue', v: { hue: 1 }, weight: 1, note: 'a frame came back in another wood' },
    { id: 'large', v: { size: 1.3 }, weight: 2, note: 'a picture printed a size larger' },
    { id: 'gone', v: { gone: 1 }, weight: 3, note: 'a picture was not printed' },
  ],
  jar: [
    { id: 'hue', v: { hue: 1 }, weight: 1, note: 'a jar changed its clay' },
    { id: 'small', v: { size: 0.74 }, weight: 2, note: 'a jar printed a size smaller' },
    { id: 'gone', v: { gone: 1 }, weight: 3, note: 'a jar was not printed' },
  ],
  books: [
    { id: 'hue', v: { hue: 1 }, weight: 1, note: 'a stack came back in another cloth' },
    { id: 'large', v: { size: 1.34 }, weight: 2, note: 'a stack printed a size larger' },
    { id: 'gone', v: { gone: 1 }, weight: 3, note: 'a stack was not printed' },
  ],
  plant: [
    { id: 'hue', v: { hue: 1 }, weight: 1, note: 'the plant changed pots' },
    { id: 'large', v: { size: 1.28 }, weight: 2, note: 'the fern printed a size larger' },
    { id: 'gone', v: { gone: 1 }, weight: 3, note: 'the plant was not printed' },
  ],
  teapot: [
    { id: 'hue', v: { hue: 1 }, weight: 1, note: 'the pot came back in another glaze' },
    { id: 'large', v: { size: 1.3 }, weight: 2, note: 'the pot printed a size larger' },
    { id: 'gone', v: { gone: 1 }, weight: 3, note: 'the pot was not printed' },
  ],
  vase: [
    { id: 'hue', v: { hue: 1 }, weight: 1, note: 'the vase changed its glaze' },
    { id: 'small', v: { size: 0.76 }, weight: 2, note: 'the vase printed a size smaller' },
    { id: 'gone', v: { gone: 1 }, weight: 3, note: 'the vase was not printed' },
  ],
  jug: [
    { id: 'hue', v: { hue: 1 }, weight: 1, note: 'the jug changed its glaze' },
    { id: 'small', v: { size: 0.76 }, weight: 2, note: 'the jug printed a size smaller' },
    { id: 'gone', v: { gone: 1 }, weight: 3, note: 'the jug was not printed' },
  ],
  bowl: [
    { id: 'hue', v: { hue: 1 }, weight: 1, note: 'the bowl changed its glaze' },
    { id: 'large', v: { size: 1.36 }, weight: 2, note: 'the bowl printed a size larger' },
    { id: 'gone', v: { gone: 1 }, weight: 3, note: 'the bowl was not printed' },
  ],
  machine: [
    { id: 'hue', v: { hue: 1 }, weight: 1, note: 'the machine came back in brass' },
    { id: 'small', v: { size: 0.8 }, weight: 2, note: 'the machine printed a size smaller' },
    { id: 'gone', v: { gone: 1 }, weight: 3, note: 'the machine was not printed' },
  ],
  cake: [
    { id: 'hue', v: { hue: 1 }, weight: 1, note: 'the cake changed its icing' },
    { id: 'large', v: { size: 1.34 }, weight: 2, note: 'the cake printed a size larger' },
    { id: 'gone', v: { gone: 1 }, weight: 3, note: 'the cake was not printed' },
  ],
  cat: [
    { id: 'hue', v: { hue: 1 }, weight: 1, note: 'the cat changed coats' },
    { id: 'large', v: { size: 1.28 }, weight: 2, note: 'the cat printed a size larger' },
    { id: 'gone', v: { gone: 1 }, weight: 3, note: 'the cat was not printed' },
  ],
  fruit: [
    { id: 'hue', v: { hue: 1 }, weight: 1, note: 'the fruit bowl changed its glaze' },
    { id: 'large', v: { size: 1.34 }, weight: 2, note: 'the fruit printed a size larger' },
    { id: 'gone', v: { gone: 1 }, weight: 3, note: 'the fruit bowl was not printed' },
  ],
  cup: [
    { id: 'hue', v: { hue: 1 }, weight: 1, note: 'a cup changed its glaze' },
    { id: 'large', v: { size: 1.42 }, weight: 2, note: 'a cup printed a size larger' },
    { id: 'gone', v: { gone: 1 }, weight: 3, note: 'a cup was not printed' },
  ],
  menu: [
    { id: 'hue', v: { hue: 1 }, weight: 1, note: 'the board came back in wood' },
    { id: 'large', v: { size: 1.3 }, weight: 2, note: 'the board printed a size larger' },
    { id: 'gone', v: { gone: 1 }, weight: 3, note: 'the board was not printed' },
  ],
};

/** The three sittings of a hunt, in the order they are played: how many slips, how loud they may be.
 *  Eighteen slips in all, a couple of seconds apiece for a player with an eye, so a good hunt is won
 *  in about two minutes and a slow one loses to the clock. */
export const SITTINGS_IN_PLAY = [
  { sitting: 0, count: 5, aim: 1 },
  { sitting: 1, count: 6, aim: 2 },
  { sitting: 2, count: 7, aim: 3 },
];

export const CLOCK_SECONDS = 105;
export const MISS_PENALTY = 4;
export const HINT_COST = 5;
export const HINTS = 3;
/** Seconds a cleared print adds back, so a careful hunter always sees the last sitting. */
export const SITTING_BONUS = 10;

/** Whether a slip is quiet enough for a sitting that aims at `aim`. */
function quietEnough(weight, aim) {
  return weight <= aim + (aim > 1 ? 1 : 0);
}

/** Place one slip of `kind` at a slot: a spot, the change on it, and the box a click counts in. A
 *  size slip prints the whole object a size out about its foot, so its box grows with it. */
function place(slotIndex, slip) {
  const slot = SLOTS[slotIndex];
  const c = slotCentre(slot);
  const size = (slip.v && slip.v.size) || 1;
  const reach = slotReach(slot, size);
  return {
    slot: slotIndex,
    kind: slot.kind,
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
 * The hunt for a seed: three sittings, their slips dealt from the slot table. The same seed gives
 * the same hunt on every machine. No slot and no slip is used twice in one hunt, and no sitting is
 * ever left short: the walk takes what it can and a second pass fills the rest.
 */
export function buildHunt(seed) {
  const rng = mulberry32(seed);
  const usedSlots = new Set();
  const usedSlips = new Set();
  const sittings = [];

  for (const plan of SITTINGS_IN_PLAY) {
    const slips = [];
    const free = shuffled(rng, SLOTS.map((_, i) => i).filter((i) => !usedSlots.has(i)));
    for (const slotIndex of free) {
      if (slips.length >= plan.count) break;
      const kind = SLOTS[slotIndex].kind;
      const table = shuffled(rng, SLIPS[kind] || []);
      const pickSlip = table.find((s) => quietEnough(s.weight, plan.aim) && !usedSlips.has(`${kind}:${s.id}`));
      if (!pickSlip) continue;
      usedSlots.add(slotIndex);
      usedSlips.add(`${kind}:${pickSlip.id}`);
      slips.push(place(slotIndex, pickSlip));
    }

    if (slips.length < plan.count) {
      for (const kind of Object.keys(SLIPS)) {
        if (slips.length >= plan.count) break;
        for (const s of SLIPS[kind]) {
          if (slips.length >= plan.count) break;
          if (usedSlips.has(`${kind}:${s.id}`)) continue;
          const slotIndex = SLOTS.findIndex((slot, i) => slot.kind === kind && !usedSlots.has(i));
          if (slotIndex < 0) continue;
          usedSlots.add(slotIndex);
          usedSlips.add(`${kind}:${s.id}`);
          slips.push(place(slotIndex, s));
        }
      }
    }

    sittings.push({ sitting: plan.sitting, name: '', slips });
  }

  return { seed, sittings };
}

/** How the hunt stands: the whole set, the sitting in front of the player, and its own count. */
export function tally(hunt, index) {
  let total = 0;
  let left = 0;
  let here = 0;
  let foundHere = 0;
  hunt.sittings.forEach((sitting, i) => {
    for (const slip of sitting.slips) {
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

/** The slips of one sitting keyed by slot, in the shape the plate itself takes. */
export function slipsBySlot(sitting) {
  const map = new Map();
  for (const slip of sitting.slips) map.set(slip.slot, slip.variant);
  return map;
}

/** The slip a click lands on: of the boxes that hold the point, the one it sits nearest the middle of
 *  (measured as a share of each box), so a click at the edge of one box can never steal another. */
export function slipAt(sitting, x, y) {
  let best = null;
  for (const slip of sitting.slips) {
    if (slip.found) continue;
    if (Math.abs(x - slip.x) > slip.hw || Math.abs(y - slip.y) > slip.hh) continue;
    if (!best || slip.slot > best.slot) best = slip;
  }
  return best;
}

/** The first slip still hidden on a sitting, in the order the plate lists them, or null. */
export function nextSlipless(sitting) {
  return sitting.slips.find((slip) => !slip.found) || null;
}
