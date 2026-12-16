// The rules: a run over the three scenes, its clock, score, streak, hints, and what a click found.
import { buildPair, changeAt, sceneOf, SCENES } from './scenes.js';

export const SCENE_TIME = 75;
export const FIND_BONUS = 4;
export const MISS_PENALTY = 5;
export const HINT_COST = 6;
export const HINTS = 3;
export const STREAK_WINDOW = 9;
export const BANNER_TIME = 1.8;
export const CLEARED_TIME = 2.2;

export function newRun(seed, startIndex = 0) {
  const run = {
    seed,
    startIndex,
    pairs: [],
    idx: 0,
    found: [],
    time: SCENE_TIME,
    score: 0,
    streak: 0,
    quick: 0,
    bestStreak: 0,
    misses: 0,
    hintsLeft: HINTS,
    hintsSpent: 0,
    hint: null,
    hintClock: 0,
    crosses: [],
    sparks: [],
    shake: 0,
    state: 'banner',
    stateClock: BANNER_TIME,
    lastFindAt: 0,
    clock: 0,
    clearedCount: 0,
    timeLeftTotal: SCENE_TIME,
  };
  for (let i = 0; i < SCENES.length; i++) {
    run.pairs.push(buildPair(sceneOf((i + startIndex) % SCENES.length), seed, i));
  }
  run.scene = run.pairs[0].scene;
  return run;
}

export function pairOf(run) {
  return run.pairs[run.idx];
}

export function leftOf(run) {
  const pair = pairOf(run);
  return pair ? pair.changes.length - run.found.length : 0;
}

export function startScene(run, index) {
  run.idx = index;
  run.scene = run.pairs[index].scene;
  run.found = [];
  run.time = SCENE_TIME;
  run.hint = null;
  run.crosses = [];
  run.sparks = [];
  run.state = 'banner';
  run.stateClock = BANNER_TIME;
}

export function isPlaying(run) {
  return run.state === 'play';
}

/**
 * A click at panel coordinates. Returns one of
 * { hit: 'find', n, gained } | { hit: 'again' } | { hit: 'miss' } | null when the click cannot count.
 */
export function click(run, x, y) {
  if (run.state !== 'play') return null;
  const pair = pairOf(run);
  const change = changeAt(pair, x, y);
  if (!change) {
    run.misses += 1;
    run.streak = 0;
    run.quick = 0;
    run.time = Math.max(0, run.time - MISS_PENALTY);
    run.crosses.push({ x, y, life: 0.95, ttl: 0.95 });
    run.shake = 0.5;
    return { hit: 'miss' };
  }
  if (run.found.includes(change.id)) return { hit: 'again' };
  run.found.push(change.id);
  const gained = Math.round(100 * (1 + 0.25 * run.quick));
  run.score += gained;
  run.clock += 0;
  if (run.clock - run.lastFindAt <= STREAK_WINDOW) {
    run.streak += 1;
    run.quick += 1;
  } else {
    run.streak = 1;
    run.quick = 0;
  }
  run.lastFindAt = run.clock;
  run.bestStreak = Math.max(run.bestStreak, run.streak);
  run.time = Math.min(SCENE_TIME + 30, run.time + FIND_BONUS);
  run.sparks.push({ x: change.ring.cx, y: change.ring.cy, life: 0.7, ttl: 0.7 });
  if (run.found.length >= pair.changes.length) {
    run.state = 'cleared';
    run.stateClock = CLEARED_TIME;
    run.clearedCount += 1;
    run.timeLeftTotal = run.time;
  }
  return { hit: 'find', n: change.n, gained, left: leftOf(run) };
}

/** Spend a hint: ring one unfound difference. Returns the ring or null when none can be spent. */
export function spendHint(run) {
  if (run.state !== 'play' || run.hintsLeft <= 0) return null;
  const pair = pairOf(run);
  const open = pair.changes.filter((c) => !run.found.includes(c.id));
  if (!open.length) return null;
  const c = open[0];
  run.hintsLeft -= 1;
  run.hintsSpent += 1;
  run.hint = { propId: c.propId, ring: c.ring, id: c.id };
  run.hintClock = 3.2;
  run.time = Math.max(0, run.time - HINT_COST);
  return run.hint;
}

export function step(run, dt) {
  run.clock += dt;
  if (run.shake > 0) run.shake = Math.max(0, run.shake - dt * 1.6);
  for (const c of run.crosses) c.life -= dt;
  run.crosses = run.crosses.filter((c) => c.life > 0);
  for (const s of run.sparks) s.life -= dt;
  run.sparks = run.sparks.filter((s) => s.life > 0);
  if (run.hintClock > 0) {
    run.hintClock -= dt;
    if (run.hintClock <= 0) run.hint = null;
  }
  if (run.state === 'banner') {
    run.stateClock -= dt;
    if (run.stateClock <= 0) {
      run.state = 'play';
      run.stateClock = 0;
      run.time = SCENE_TIME;
      run.lastFindAt = run.clock;
    }
    return;
  }
  if (run.state === 'cleared') {
    run.stateClock -= dt;
    if (run.stateClock <= 0) {
      if (run.idx + 1 < run.pairs.length) startScene(run, run.idx + 1);
      else {
        run.state = 'over';
        run.stateClock = 0;
      }
    }
    return;
  }
  if (run.state !== 'play') return;
  run.time -= dt;
  if (run.time <= 0) {
    run.time = 0;
    run.state = 'over';
    run.stateClock = 0;
    return;
  }
  if (run.clock - run.lastFindAt > STREAK_WINDOW && run.streak > 0) {
    run.streak = 0;
    run.quick = 0;
  }
}

/** The rings to draw on both panels: every difference found so far, numbered in find order. */
export function marksFor(run) {
  const pair = pairOf(run);
  if (!pair) return [];
  return run.found.map((id, i) => {
    const c = pair.changes.find((q) => q.id === id);
    return { id, n: i + 1, cx: c.ring.cx, cy: c.ring.cy, r: c.ring.r, kind: c.kind, propId: c.propId };
  });
}

export function hintMark(run) {
  if (!run.hint) return null;
  const a = Math.min(1, run.hintClock / 0.6);
  return { ...run.hint.ring, alpha: a };
}

export function clockText(run) {
  const s = Math.max(0, Math.ceil(run.time));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}
