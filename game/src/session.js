// session.js — the rules of the casebook: the clock, the clicks, the tools.
//
// No DOM lives here, so the same rules run under a plain node test. A session
// owns the numbers the frame prints (clock, score, streak, slips left, named
// total, hints, blinks, casebook) and queues small events for main.js to turn
// into sound and sparks. Coordinates are scene coordinates: 0..572 across the
// painted print and 0..510 down it.

import { PLATES, SLIP_TOTAL, findSlip } from './content.js';

export const START_SECONDS = 120;
export const PLATE_BONUS_SECONDS = 20;
export const MISS_PENALTY = 4;
export const HINT_COST = 8;
export const HINT_LIMIT = 3;
export const HINT_SECONDS = 5;
export const BLINK_COST = 2;
export const BLINK_SECONDS = 1.4;

// Slip numbers run 1..23 across the plates in plate order, so a mark on plate II
// keeps its number for the whole run and the casebook can name it.
const NUMBERS = (() => {
  const out = [];
  let n = 1;
  for (const plate of PLATES) {
    const row = [];
    for (let i = 0; i < plate.slips.length; i += 1) row.push(n++);
    out.push(row);
  }
  return out;
})();

export function slipNumber(plate, index) {
  return NUMBERS[plate][index];
}

export function createSession() {
  const S = {
    phase: 'title', // title | hunt | cleared | won | lost
    plate: 0,
    clock: START_SECONDS,
    elapsed: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    named: 0,
    found: PLATES.map(() => []),
    foundAt: PLATES.map(() => []),
    casebook: [],
    hintsLeft: HINT_LIMIT,
    hintsUsed: 0,
    blinkUsed: 0,
    hint: null, // { slip, plate, until }
    blinkUntil: -1,
    heldAt: 0,
    events: [],
    lastMiss: null,
    lastFind: null,
    startedAt: 0,
  };

  const emit = (event) => {
    S.events.push(event);
    if (S.events.length > 40) S.events.shift();
  };

  const unfound = (plate = S.plate) => {
    const row = S.found[plate];
    return PLATES[plate].slips
      .map((slip, i) => ({ slip, i }))
      .filter(({ i }) => !row.includes(i));
  };

  const S_ = {
    state: S,

    start() {
      S.phase = 'hunt';
      S.plate = 0;
      S.clock = START_SECONDS;
      S.elapsed = 0;
      S.score = 0;
      S.streak = 0;
      S.bestStreak = 0;
      S.named = 0;
      S.found = PLATES.map(() => []);
      S.foundAt = PLATES.map(() => []);
      S.casebook = [];
      S.hintsLeft = HINT_LIMIT;
      S.hintsUsed = 0;
      S.blinkUsed = 0;
      S.hint = null;
      S.blinkUntil = -1;
      S.events.length = 0;
      S.lastMiss = null;
      S.lastFind = null;
      emit({ type: 'start' });
      return S;
    },

    // A click inside the painted scene: plate is the plate the player sees.
    tap(plate, x, y) {
      if (S.phase !== 'hunt') return { hit: false, why: 'not-hunting' };
      if (plate !== S.plate) return { hit: false, why: 'other-plate' };
      const index = findSlip(plate, x, y);
      if (index === -1) {
        S.clock -= MISS_PENALTY;
        S.streak = 0;
        S.lastMiss = { plate, x, y, at: S.elapsed };
        emit({ type: 'miss', plate, x, y });
        if (S.clock <= 0) S_.dawn();
        return { hit: false, why: 'nothing', index: -1 };
      }
      if (S.found[plate].includes(index)) {
        return { hit: false, why: 'already', index };
      }
      const slip = PLATES[plate].slips[index];
      const gain = 100 + 25 * S.streak;
      S.found[plate].push(index);
      S.foundAt[plate].push(S.elapsed);
      S.streak += 1;
      S.bestStreak = Math.max(S.bestStreak, S.streak);
      S.score += gain;
      S.named += 1;
      S.lastFind = { plate, x: slip.x, y: slip.y, at: S.elapsed };
      const entry = {
        number: NUMBERS[plate][index],
        name: slip.name,
        plate: PLATES[plate].numeral,
        plateIndex: plate,
        gain,
        streak: S.streak,
      };
      S.casebook.push(entry);
      if (S.casebook.length > 6) S.casebook.shift();
      emit({ type: 'find', plate, x: slip.x, y: slip.y, slip, index, entry });
      if (S.hint && S.hint.plate === plate && S.hint.slip === index) S.hint = null;
      if (S.found[plate].length === PLATES[plate].slips.length) {
        S.hint = null;
        if (plate === PLATES.length - 1) {
          S.phase = 'won';
          emit({ type: 'win' });
        } else {
          S.phase = 'cleared';
          S.clock += PLATE_BONUS_SECONDS;
          emit({ type: 'plate', plateIndex: plate });
        }
      }
      return { hit: true, index, gain, streak: S.streak, entry };
    },

    // N moves the cleared card on to the next plate.
    next() {
      if (S.phase === 'cleared' && S.plate < PLATES.length - 1) {
        S.plate += 1;
        S.hint = null;
        S.blinkUntil = -1;
        S.phase = 'hunt';
        emit({ type: 'next', plate: S.plate });
        return true;
      }
      return false;
    },

    hold() {
      if (S.phase === 'hunt') {
        S.phase = 'held';
        S.heldAt = S.elapsed;
        emit({ type: 'hold' });
        return true;
      }
      if (S.phase === 'held') {
        S.phase = 'hunt';
        emit({ type: 'resume' });
        return true;
      }
      return false;
    },

    hintNow() {
      if (S.phase !== 'hunt') return { ok: false, why: 'not-hunting' };
      if (S.hintsLeft <= 0) return { ok: false, why: 'spent' };
      const open = unfound();
      if (!open.length) return { ok: false, why: 'none-left' };
      S.hintsLeft -= 1;
      S.hintsUsed += 1;
      S.clock -= HINT_COST;
      const pick = open[0];
      S.hint = { slip: pick.i, plate: S.plate, until: S.elapsed + HINT_SECONDS };
      emit({ type: 'hint', plate: S.plate, x: pick.slip.x, y: pick.slip.y, index: pick.i });
      if (S.clock <= 0) S_.dawn();
      return { ok: true, index: pick.i };
    },

    blinkNow() {
      if (S.phase !== 'hunt') return { ok: false, why: 'not-hunting' };
      S.blinkUsed += 1;
      S.clock -= BLINK_COST;
      S.blinkUntil = S.elapsed + BLINK_SECONDS;
      emit({ type: 'blink' });
      if (S.clock <= 0) S_.dawn();
      return { ok: true };
    },

    dawn() {
      if (S.phase === 'won' || S.phase === 'lost') return;
      S.clock = 0;
      S.phase = 'lost';
      S.hint = null;
      S.blinkUntil = -1;
      emit({ type: 'dawn' });
    },

    // The run clock: elapsed always moves so marks and pulses can animate, but
    // the meter only drains while the hunt is running. A hold also stretches the
    // hint ring and the blink film, so a pause never eats a tool's seconds.
    tick(dt) {
      if (!(dt > 0)) return;
      S.elapsed += dt;
      if (S.phase === 'hunt') {
        S.clock -= dt;
        if (S.hint && S.elapsed >= S.hint.until) S.hint = null;
        if (S.blinkUntil > -1 && S.elapsed >= S.blinkUntil) S.blinkUntil = -1;
        if (S.clock <= 0) S_.dawn();
      } else if (S.phase === 'held') {
        if (S.hint) S.hint.until += dt;
        if (S.blinkUntil > -1) S.blinkUntil += dt;
      }
    },

    blinking() {
      return S.phase === 'hunt' && S.blinkUntil > -1 && S.elapsed < S.blinkUntil;
    },

    hintSlip() {
      if (!S.hint || S.phase !== 'hunt') return null;
      if (S.hint.plate !== S.plate) return null;
      if (S.elapsed >= S.hint.until) return null;
      return S.hint;
    },

    slipsLeft() {
      return PLATES[S.plate].slips.length - S.found[S.plate].length;
    },

    openOn(plate) {
      return PLATES[plate].slips.length - S.found[plate].length;
    },

    // The stager and the tests set a state directly; the frame never calls these.
    place(plate, index, when = -20) {
      if (S.found[plate].includes(index)) return false;
      S.found[plate].push(index);
      S.foundAt[plate].push(when);
      S.named += 1;
      return true;
    },

    setClock(value) {
      S.clock = value;
    },

    setPlate(index) {
      S.plate = index;
      S.phase = 'hunt';
    },

    snapshot() {
      return {
        phase: S.phase,
        plate: S.plate,
        plateNumeral: PLATES[S.plate].numeral,
        clock: Math.max(0, Math.round(S.clock * 10) / 10),
        elapsed: Math.round(S.elapsed * 10) / 10,
        score: S.score,
        streak: S.streak,
        bestStreak: S.bestStreak,
        named: S.named,
        namedTotal: SLIP_TOTAL,
        slipsLeft: S_.slipsLeft(),
        foundPerPlate: S.found.map((row) => row.length),
        plateSlips: PLATES.map((p) => p.slips.length),
        hintsLeft: S.hintsLeft,
        hintsUsed: S.hintsUsed,
        blinkUsed: S.blinkUsed,
        hint: S.hint ? { slip: S.hint.slip, plate: S.hint.plate } : null,
        casebook: S.casebook.map((e) => ({ number: e.number, name: e.name, plate: e.plate })),
      };
    },
  };

  return S_;
}
