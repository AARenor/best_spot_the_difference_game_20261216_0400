// The rules of the hunt, in one place: which plate is up, which slips are found, what a click on a
// print is worth, how the dawn meter drains and how the casebook reads. The drawing code and the
// screenshot stager both move the game only through these functions, so the stills are the rules.
import { PLATES, slipKey } from './content.js';

export const START_SECONDS = 120;
export const PLATE_BONUS_SECONDS = 20;
export const MISS_PENALTY = 4;
export const HINT_COST = 8;
export const BLINK_COST = 2;
export const HINTS_GIVEN = 3;
export const SLIP_POINTS = 100;
export const STREAK_STEP = 25;

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PLATE_CLEAR = 'plateClear';
export const SCREEN_WON = 'won';
export const SCREEN_LOST = 'lost';

export function createSession() {
  return {
    screen: SCREEN_TITLE,
    paused: false,
    plateIndex: 0,
    found: new Map(),
    marks: [],
    totalFound: 0,
    totalSlips: PLATES.reduce((sum, plate) => sum + plate.slips.length, 0),
    score: 0,
    streak: 0,
    bestStreak: 0,
    secondsLeft: START_SECONDS,
    secondsAtStart: START_SECONDS,
    hints: HINTS_GIVEN,
    hint: null,
    hintUntil: 0,
    blinks: 0,
    misses: 0,
    now: 0,
    toast: '',
    toastUntil: 0,
    pop: null,
    lastGain: 0,
    blinkUntil: -1,
    hover: null,
    pointer: null,
    clearedIn: [],
  };
}

export function plateOf(session) {
  return PLATES[session.plateIndex];
}

export function startRun(session, now = 0) {
  session.screen = SCREEN_PLAY;
  session.paused = false;
  session.plateIndex = 0;
  session.found = new Map();
  session.marks = [];
  session.totalFound = 0;
  session.score = 0;
  session.streak = 0;
  session.bestStreak = 0;
  session.secondsLeft = START_SECONDS;
  session.hints = HINTS_GIVEN;
  session.blinks = 0;
  session.misses = 0;
  session.clearedIn = [];
  session.now = now;
  session.hint = null;
  session.pop = null;
  say(session, 'PLATE I OPEN · FIVE SLIPS TO FIND', now, 2.6);
}

export function say(session, message, now, seconds = 2.2) {
  session.toast = message;
  session.toastUntil = now + seconds;
}

/** Slips found on the plate now up, in the order they were found. */
export function foundOnPlate(session, plate = plateOf(session)) {
  return plate.slips.filter((slip) => session.found.has(slipKey(plate, slip)));
}

export function leftOnPlate(session, plate = plateOf(session)) {
  return plate.slips.length - foundOnPlate(session, plate).length;
}

/** How much of the dawn meter is left, 0 to 1, for the bar and for the sky's own drain. */
export function dawnLeft(session) {
  return Math.max(0, Math.min(1, session.secondsLeft / session.secondsAtStart));
}

/**
 * Advance the clock by `dt` seconds. The dawn meter runs only while a plate is up and the plates are
 * not held; the title, a pause and the two endings stand still, so a still frame is stable however
 * long it is left open. A pause covers the prints too, so it never buys a look at the pictures.
 */
export function tick(session, dt) {
  if (session.screen !== SCREEN_PLAY || session.paused) return;
  session.secondsLeft = Math.max(0, session.secondsLeft - dt);
  if (session.secondsLeft <= 0) {
    session.screen = SCREEN_LOST;
    session.hint = null;
    say(session, 'THE DAWN CAME FIRST', session.now, 999);
  }
}

/** The nearest unfound slip to a point on the plate, if the point lands on one. */
export function slipAt(session, plate, x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const slip of plate.slips) {
    if (session.found.has(slipKey(plate, slip))) continue;
    const distance = Math.hypot(x - slip.x, (y - slip.y) * 1.05);
    if (distance < slip.r && distance < bestDistance) {
      best = slip;
      bestDistance = distance;
    }
  }
  return best;
}

/**
 * A click or tap on a print at (x, y) in the plate's own pixels. Returns 'found', 'miss' or 'idle'.
 * A find rings the slip on both prints, pays points with the streak, and clears the plate when its
 * last slip falls; a miss costs seconds off the dawn meter and breaks the streak.
 */
export function clickPlate(session, x, y) {
  if (session.screen !== SCREEN_PLAY || session.paused) return 'idle';
  const plate = plateOf(session);
  const slip = slipAt(session, plate, x, y);
  if (slip === null) {
    session.misses += 1;
    session.streak = 0;
    session.secondsLeft = Math.max(0, session.secondsLeft - MISS_PENALTY);
    session.pop = { x, y, kind: 'miss', at: session.now };
    say(session, `NOTHING THERE · ${MISS_PENALTY} SECONDS OFF`, session.now, 1.8);
    if (session.secondsLeft <= 0) {
      session.screen = SCREEN_LOST;
      session.hint = null;
    }
    return 'miss';
  }
  session.found.set(slipKey(plate, slip), session.now);
  session.totalFound += 1;
  session.streak += 1;
  session.bestStreak = Math.max(session.bestStreak, session.streak);
  const gain = SLIP_POINTS + STREAK_STEP * (session.streak - 1);
  session.score += gain;
  session.lastGain = gain;
  session.marks.push({ slip, plate: plate.number, order: session.totalFound, at: session.now, side: 'both' });
  session.pop = { x: slip.x, y: slip.y, kind: 'find', at: session.now };
  if (session.hint !== null && session.hint.change === slip.change) session.hint = null;
  say(session, `FOUND · ${slip.name} · +${gain}`, session.now, 2.4);
  if (leftOnPlate(session, plate) === 0) {
    session.clearedIn.push(plate.number);
    if (session.plateIndex === PLATES.length - 1) {
      session.screen = SCREEN_WON;
      session.score += Math.round(session.secondsLeft) * 10;
      say(session, 'ALL THREE PLATES CLEARED', session.now, 999);
    } else {
      session.screen = SCREEN_PLATE_CLEAR;
      session.secondsLeft += PLATE_BONUS_SECONDS;
      session.secondsAtStart = Math.max(session.secondsAtStart, session.secondsLeft);
      say(session, `PLATE ${roman(plate.number)} CLEARED · +${PLATE_BONUS_SECONDS} SECONDS OF DAWN`, session.now, 999);
    }
  }
  return 'found';
}

/** Open the next plate after a clear. */
export function nextPlate(session) {
  if (session.screen !== SCREEN_PLATE_CLEAR) return;
  session.plateIndex = Math.min(PLATES.length - 1, session.plateIndex + 1);
  session.screen = SCREEN_PLAY;
  session.hint = null;
  const plate = plateOf(session);
  say(session, `PLATE ${roman(plate.number)} OPEN · ${plate.slips.length} SLIPS TO FIND`, session.now, 2.6);
}

/** A hint rings the nearest unfound slip on both prints for a few seconds, and costs seconds. */
export function takeHint(session) {
  if (session.screen !== SCREEN_PLAY || session.paused || session.hints <= 0) {
    if (session.screen === SCREEN_PLAY && !session.paused) say(session, 'NO HINTS LEFT', session.now, 1.6);
    return false;
  }
  const plate = plateOf(session);
  const left = plate.slips.filter((slip) => !session.found.has(slipKey(plate, slip)));
  if (left.length === 0) return false;
  const nearest = left[0];
  session.hints -= 1;
  session.hint = { change: nearest.change, x: nearest.x, y: nearest.y, r: nearest.r };
  session.hintUntil = session.now + 5;
  session.secondsLeft = Math.max(0, session.secondsLeft - HINT_COST);
  session.streak = 0;
  say(session, `HINT · A RING NARROWS THE PLATE · ${HINT_COST} SECONDS OFF`, session.now, 2.4);
  if (session.secondsLeft <= 0) session.screen = SCREEN_LOST;
  return true;
}

/** The blink comparator: burn seconds to flip the two prints; the eye catches what moved. */
export function takeBlink(session) {
  if (session.screen !== SCREEN_PLAY || session.paused) return false;
  session.blinks += 1;
  session.blinkUntil = session.now + 1.4;
  session.secondsLeft = Math.max(0, session.secondsLeft - BLINK_COST);
  say(session, `COMPARATOR · THE PRINTS FLICKER · ${BLINK_COST} SECONDS OFF`, session.now, 2.2);
  if (session.secondsLeft <= 0) session.screen = SCREEN_LOST;
  return true;
}

/** Whether the hint ring is still alight. */
export function hintAlight(session) {
  return session.hint !== null && session.now < session.hintUntil;
}

export function roman(n) {
  return ['0', 'I', 'II', 'III', 'IV'][n] ?? String(n);
}

export function clockText(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}
