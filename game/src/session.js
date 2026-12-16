// Session: the rules of the plate room, with no drawing and no DOM.
//
// A session owns the dawn clock, the three plates, the finds, the hint, the
// blink, the hold, the score and the casebook. main.js feeds it input and time;
// hud.js draws whatever it says. That split is what lets shots.js stage a still
// by playing the real rules forward from a fresh session.

import { PLATES, TOTAL_SLIPS } from './content.js';

export const START_SECONDS = 120;
export const PLATE_BONUS_SECONDS = 20;
export const MISS_PENALTY = 4;
export const HINT_COST = 8;
export const HINT_LIMIT = 3;
export const HINT_SECONDS = 5;
export const BLINK_COST = 2;
export const BLINK_SECONDS = 1.4;
export const FIND_POINTS = 100;
export const STREAK_STEP = 25;

export const PHASES = {
  TITLE: 'title',
  HUNT: 'hunt',
  CLEARED: 'cleared',
  HELD: 'held',
  WON: 'won',
  DAWN: 'dawn',
};

export function createSession() {
  return {
    phase: PHASES.TITLE,
    plate: 0,
    found: PLATES.map(() => new Set()),
    seconds: START_SECONDS,
    secondsAtStart: START_SECONDS,
    elapsed: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    hintsLeft: HINT_LIMIT,
    blinks: 0,
    misses: 0,
    casebook: [],
    burst: null,
    hint: null,
    blinkUntil: 0,
    missMark: null,
    foundTotal: 0,
    endedBy: null,
  };
}

export function plateOf(session) {
  return PLATES[session.plate];
}

export function slipsOf(session) {
  return plateOf(session).slips;
}

export function foundSet(session) {
  return session.found[session.plate];
}

export function slipsLeft(session) {
  return slipsOf(session).length - foundSet(session).size;
}

export function clockRunning(session) {
  return session.phase === PHASES.HUNT || session.phase === PHASES.CLEARED;
}

export function begin(session) {
  if (session.phase !== PHASES.TITLE) return false;
  session.phase = PHASES.HUNT;
  return true;
}

function addCasebook(session, slip) {
  session.casebook.unshift({
    key: slip.key,
    name: slip.name,
    kind: slip.kind,
    number: session.foundTotal,
    plate: session.plate,
  });
  if (session.casebook.length > 6) session.casebook.length = 6;
}

function clearPlate(session) {
  session.seconds += PLATE_BONUS_SECONDS;
  session.secondsAtStart = Math.max(session.secondsAtStart, session.seconds);
  session.hint = null;
  const all = session.found.every((set, index) => set.size === PLATES[index].slips.length);
  if (all) {
    session.phase = PHASES.WON;
    session.endedBy = 'won';
    return 'won';
  }
  session.phase = PHASES.CLEARED;
  return 'cleared';
}

/**
 * A click on a print, in the scene's own coordinates. Either print will do: a
 * change may be marked on A or on B, which is the point of a comparator
 * casebook. Returns the slip found, or a miss; a click in another phase costs
 * nothing.
 */
export function clickScene(session, x, y) {
  if (session.phase !== PHASES.HUNT) return { hit: null, refused: true };
  const found = foundSet(session);
  for (const slip of slipsOf(session)) {
    if (found.has(slip.key)) continue;
    const dx = x - slip.x;
    const dy = y - slip.y;
    if (dx * dx + dy * dy <= slip.r * slip.r) {
      found.add(slip.key);
      session.foundTotal += 1;
      const points = FIND_POINTS + STREAK_STEP * session.streak;
      session.score += points;
      session.streak += 1;
      session.bestStreak = Math.max(session.bestStreak, session.streak);
      addCasebook(session, slip);
      session.burst = { key: slip.key, x: slip.x, y: slip.y, age: 0, points };
      session.hint = null;
      const outcome = slipsLeft(session) === 0 ? clearPlate(session) : 'found';
      return { hit: slip, points, outcome };
    }
  }
  session.seconds = Math.max(0, session.seconds - MISS_PENALTY);
  session.misses += 1;
  session.streak = 0;
  session.missMark = { x, y, age: 0 };
  if (session.seconds <= 0) {
    session.phase = PHASES.DAWN;
    session.endedBy = 'dawn';
    return { hit: null, refused: false, outcome: 'dawn' };
  }
  return { hit: null, refused: false, outcome: 'miss' };
}

/** HINT rings the next unfound slip on both prints for a few seconds. */
export function hint(session) {
  if (session.phase !== PHASES.HUNT || session.hintsLeft <= 0) return null;
  const found = foundSet(session);
  const next = slipsOf(session).find((slip) => !found.has(slip.key));
  if (!next) return null;
  session.hintsLeft -= 1;
  session.seconds = Math.max(0, session.seconds - HINT_COST);
  session.hint = { key: next.key, x: next.x, y: next.y, r: next.r, until: session.elapsed + HINT_SECONDS };
  if (session.seconds <= 0) {
    session.phase = PHASES.DAWN;
    session.endedBy = 'dawn';
  }
  return session.hint;
}

/** BLINK flips print B back to print A for a moment: the comparator. */
export function blink(session) {
  if (session.phase !== PHASES.HUNT) return false;
  session.seconds = Math.max(0, session.seconds - BLINK_COST);
  session.blinks += 1;
  session.blinkUntil = session.elapsed + BLINK_SECONDS;
  if (session.seconds <= 0) {
    session.phase = PHASES.DAWN;
    session.endedBy = 'dawn';
  }
  return true;
}

/** P holds the plates: the clock stops and finds are refused. */
export function toggleHold(session) {
  if (session.phase === PHASES.HUNT) {
    session.phase = PHASES.HELD;
    return true;
  }
  if (session.phase === PHASES.HELD) {
    session.phase = PHASES.HUNT;
    return true;
  }
  return false;
}

/** N moves on from the cleared-plate card. */
export function nextPlate(session) {
  if (session.phase !== PHASES.CLEARED) return false;
  if (session.plate >= PLATES.length - 1) return false;
  session.plate += 1;
  session.phase = PHASES.HUNT;
  return true;
}

export function restart(session) {
  Object.assign(session, createSession());
  return session;
}

export function blinking(session) {
  return session.phase === PHASES.HUNT && session.elapsed < session.blinkUntil;
}

/**
 * Advance by dt seconds. The dawn clock runs only in the hunt, so a hold, a
 * cleared card or a title screen never spends the night.
 */
export function step(session, dt) {
  if (!clockRunning(session)) return { dawn: false };
  session.elapsed += dt;
  session.seconds = Math.max(0, session.seconds - dt);
  if (session.burst) {
    session.burst.age += dt;
    if (session.burst.age > 0.9) session.burst = null;
  }
  if (session.missMark) {
    session.missMark.age += dt;
    if (session.missMark.age > 0.8) session.missMark = null;
  }
  if (session.hint && session.elapsed > session.hint.until) session.hint = null;
  if (session.seconds <= 0) {
    session.seconds = 0;
    session.phase = PHASES.DAWN;
    session.endedBy = 'dawn';
    return { dawn: true };
  }
  return { dawn: false };
}

/** Everything a test, a shot or the HUD wants to know, in one plain object. */
export function snapshot(session) {
  return {
    phase: session.phase,
    plate: session.plate,
    exposure: plateOf(session).exposure,
    seconds: Math.round(session.seconds * 10) / 10,
    score: session.score,
    streak: session.streak,
    bestStreak: session.bestStreak,
    slipsLeft: slipsLeft(session),
    foundHere: foundSet(session).size,
    slipsOnPlate: slipsOf(session).length,
    foundTotal: session.foundTotal,
    total: TOTAL_SLIPS,
    hintsLeft: session.hintsLeft,
    blinks: session.blinks,
    misses: session.misses,
    hint: session.hint ? session.hint.key : null,
    blinking: blinking(session),
    endedBy: session.endedBy,
  };
}
