// session.js — the rules of the plate room and nothing about drawing them: the
// dawn meter, the click that marks a slip, the casebook, the score and the
// streak, the hint and the blink, holding the plates, and the two endings.
// Pure enough to run in Node with no canvas, which is how its test runs.

import { PLATES, TOTAL_SLIPS } from './content.js';

export const START_SECONDS = 120;
export const PLATE_BONUS = 20;
export const METER_MAX = 140;
export const MISS_COST = 4;
export const HINT_COST = 8;
export const HINT_SECONDS = 5;
export const HINTS_PER_RUN = 3;
export const BLINK_COST = 2;
export const BLINK_SECONDS = 1.4;
export const STREAK_STEP = 25;

const noop = () => {};

export function createSession(hooks = {}) {
  const sound = {
    bell: hooks.bell || noop,
    knock: hooks.knock || noop,
    flick: hooks.flick || noop,
    chime: hooks.chime || noop,
    fall: hooks.fall || noop,
  };

  const state = {
    phase: 'title',
    plateIndex: 0,
    found: PLATES.map(() => []),
    cleared: PLATES.map(() => false),
    marks: [],
    bursts: [],
    misses: [],
    casebook: [],
    named: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    missesTaken: 0,
    hintsLeft: HINTS_PER_RUN,
    blinksUsed: 0,
    secondsLeft: START_SECONDS,
    secondsMax: METER_MAX,
    time: 0,
    held: false,
    hint: null,
    hintUntil: 0,
    blinkUntil: 0,
    band: { kind: 'idle', until: 0, plate: 0 },
    dawn: false,
    justCleared: false,
  };

  const plate = () => PLATES[state.plateIndex];

  function say(text) {
    if (typeof hooks.say === 'function') hooks.say(text);
  }

  function openBand(kind, until) {
    state.band = { kind, until, plate: state.plateIndex };
  }

  function begin() {
    if (state.phase !== 'title') return;
    state.phase = 'hunt';
    openBand('start', state.time + 3.5);
    say('Plate I. Seven slips between the prints.');
  }

  function restart() {
    state.phase = 'title';
    state.plateIndex = 0;
    state.found = PLATES.map(() => []);
    state.cleared = PLATES.map(() => false);
    state.marks = [];
    state.bursts = [];
    state.misses = [];
    state.casebook = [];
    state.named = 0;
    state.score = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.missesTaken = 0;
    state.hintsLeft = HINTS_PER_RUN;
    state.blinksUsed = 0;
    state.secondsLeft = START_SECONDS;
    state.time = 0;
    state.held = false;
    state.hint = null;
    state.hintUntil = 0;
    state.blinkUntil = 0;
    state.dawn = false;
    state.justCleared = false;
    state.band = { kind: 'idle', until: 0, plate: 0 };
  }

  function unfound() {
    return plate().slips.filter((s) => !state.found[state.plateIndex].includes(s.key));
  }

  function active() {
    return state.phase === 'hunt' && !state.held;
  }

  // A click on either print, in that print's own photograph coordinates.
  function click(x, y, side = 1) {
    if (!active()) return { hit: false, refused: true };
    const slips = unfound();
    let best = null;
    let bestDist = Infinity;
    for (const slip of slips) {
      const d = Math.hypot(x - slip.x, y - slip.y);
      if (d <= slip.r && d < bestDist) {
        best = slip;
        bestDist = d;
      }
    }
    if (!best) {
      state.secondsLeft = Math.max(0, state.secondsLeft - MISS_COST);
      state.streak = 0;
      state.missesTaken += 1;
      state.misses.push({ x, y, side, until: state.time + 0.7 });
      sound.knock();
      say(`Nothing there. Four seconds gone. ${Math.ceil(state.secondsLeft)} left.`);
      checkDawn();
      return { hit: false, slip: null };
    }
    state.found[state.plateIndex].push(best.key);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const points = 100 + STREAK_STEP * (state.streak - 1);
    state.score += points;
    state.named += 1;
    const number = state.named;
    state.marks.push({
      key: best.key,
      plate: state.plateIndex,
      number,
      x: best.x,
      y: best.y,
      r: best.r,
      at: state.time,
    });
    state.bursts.push({ x: best.x, y: best.y, at: state.time });
    state.casebook.unshift({
      number,
      name: best.name,
      kind: best.kind,
      plate: state.plateIndex,
      points,
    });
    if (state.casebook.length > 6) state.casebook.length = 6;
    sound.bell(state.streak);
    say(`${number}. ${best.name}. Streak ${state.streak}.`);
    if (unfound().length === 0) clearPlate();
    return { hit: true, slip: best, points };
  }

  function clearPlate() {
    state.cleared[state.plateIndex] = true;
    state.streak = 0;
    sound.chime();
    if (state.plateIndex >= PLATES.length - 1) {
      state.phase = 'won';
      state.named = TOTAL_SLIPS;
      openBand('won', state.time + 999);
      say(`All three plates cleared. ${state.score} points.`);
      return;
    }
    state.secondsLeft = Math.min(state.secondsMax, state.secondsLeft + PLATE_BONUS);
    state.justCleared = true;
    openBand('cleared', state.time + 4.2);
    state.hint = null;
    state.hintUntil = 0;
    say(`Plate cleared. Twenty seconds more. Press N for the next plate.`);
  }

  function nextPlate() {
    if (state.phase === 'title') {
      begin();
      return;
    }
    if (state.phase !== 'hunt') return;
    if (!state.cleared[state.plateIndex]) return;
    state.plateIndex += 1;
    state.justCleared = false;
    state.held = false;
    openBand('start', state.time + 2.2);
    say(`Plate ${PLATES[state.plateIndex].numeral}. ${unfound().length} slips between the prints.`);
  }

  function hint() {
    if (!active()) return { used: false, why: 'busy' };
    if (state.hintsLeft <= 0) return { used: false, why: 'none' };
    const slips = unfound();
    if (slips.length === 0) return { used: false, why: 'clear' };
    const target = slips[0];
    state.hintsLeft -= 1;
    state.secondsLeft = Math.max(0, state.secondsLeft - HINT_COST);
    state.hint = { key: target.key, x: target.x, y: target.y, r: target.r, plate: state.plateIndex };
    state.hintUntil = state.time + HINT_SECONDS;
    sound.flick();
    say(`Hint: eight seconds gone. Look around ${target.name.toLowerCase()}.`);
    checkDawn();
    return { used: true, slip: target };
  }

  function blink() {
    if (!active()) return { used: false, why: 'busy' };
    if (state.blinkUntil > state.time) return { used: false, why: 'already' };
    state.blinksUsed += 1;
    state.secondsLeft = Math.max(0, state.secondsLeft - BLINK_COST);
    state.blinkUntil = state.time + BLINK_SECONDS;
    sound.flick();
    say('Two seconds. The right print flickers back for a moment.');
    checkDawn();
    return { used: true };
  }

  function toggleHold() {
    if (state.phase !== 'hunt') return state.held;
    state.held = !state.held;
    state.hint = null;
    state.hintUntil = 0;
    say(state.held ? 'Plates held. The dawn meter has stopped.' : 'The hunt goes on.');
    return state.held;
  }

  function checkDawn() {
    if (state.secondsLeft <= 0 && state.phase === 'hunt') {
      state.secondsLeft = 0;
      state.phase = 'dawn';
      state.dawn = true;
      state.held = false;
      openBand('dawn', state.time + 999);
      sound.fall();
      say(`The dawn came first. ${state.named} of 23 named.`);
    }
  }

  function update(dt) {
    if (dt <= 0) return;
    state.time += dt;
    if (state.phase === 'hunt' && !state.held) {
      state.secondsLeft = Math.max(0, state.secondsLeft - dt);
      checkDawn();
    } else if (state.phase === 'title' || state.phase === 'hunt') {
      // held: the meter does not move
    }
    if (state.justCleared && state.band.kind !== 'cleared' && state.time > state.band.until) {
      state.justCleared = false;
    }
    if (state.hint && state.time > state.hintUntil) state.hint = null;
    if (state.bursts.length && state.time - state.bursts[0].at > 0.9) state.bursts.shift();
    while (state.misses.length && state.time > state.misses[0].until) state.misses.shift();
    if (state.band.kind === 'start' && state.time > state.band.until) state.band.kind = 'idle';
    if (state.band.kind === 'cleared' && state.time > state.band.until) state.band.kind = 'idle';
  }

  // A quiet way in for the ?shot= stager and the tests: set the run to a state.
  function stage(setup) {
    setup(state, { clearPlate, openBand });
  }

  return {
    state,
    begin,
    restart,
    click,
    hint,
    blink,
    toggleHold,
    nextPlate,
    update,
    stage,
    unfound,
    plate,
    active,
    blinkOn: () => state.blinkUntil > state.time,
    hintOn: () => Boolean(state.hint) && state.hintUntil > state.time,
  };
}
