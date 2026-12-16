// The rules of a hunt, kept apart from anything that draws: a run is a list of scenes, each with its
// own clock, and a click either rings the difference nearest it or costs time. Every number a player
// feels is here, so the clock, the marks and the end card all agree.
import { SCENES, buildPair } from './scenes.js';

export const RULES = {
  /** Seconds on each scene's clock when it opens. */
  secondsPerScene: 75,
  /** Added to the clock for each difference found. */
  rewardSeconds: 4,
  /** Taken off the clock by a click that rings nothing. */
  missSeconds: 5,
  /** How near a click must land to a change's middle, in panel pixels. */
  reach: 46,
  /** Points for a find, before the streak multiplier. */
  findPoints: 100,
  /** Seconds between finds that still counts as a streak. */
  streakWindow: 9,
  /** Hints in the whole run, and what one costs in seconds. */
  hints: 3,
  hintSeconds: 6,
  /** How long a hint's ring stays up. */
  hintLife: 3.2,
  /** How long a found mark takes to grow in, and how long its sparkle lives. */
  markGrow: 0.22,
  missLife: 0.7,
};

/** A fresh run over every scene at one seed, all clocks full and nothing found. */
export function newRun(seed, startIndex = 0) {
  const scenes = SCENES.map((scene, index) => {
    const pair = buildPair(scene, seed, index);
    return { scene, index, ...pair, found: [], total: pair.changes.length };
  });
  return {
    seed,
    scenes,
    index: startIndex,
    seconds: RULES.secondsPerScene,
    score: 0,
    streak: 0,
    bestStreak: 0,
    lastFindAt: -999,
    misses: 0,
    hints: RULES.hints,
    hintsSpent: 0,
    totalFound: 0,
    stage: 'play',
    elapsed: 0,
    found: [],
    foundAt: new Map(),
    missAt: [],
    hintUntil: -1,
    hintChange: null,
    hintAt: -999,
    shake: 0,
    banner: null,
    sceneDoneAt: -1,
  };
}

export function scene(run) {
  return run.scenes[run.index];
}

/** The differences of the current scene that are still unfound. */
export function remaining(run) {
  const found = new Set(run.found);
  return scene(run).changes.filter((change) => !found.has(change.id));
}

/**
 * Takes a click at `point` in panel coordinates. A hit rings the nearest unfound difference and
 * returns it; a miss books the time and returns null. A click already-found difference is a miss
 * too, so a player cannot farm the clock by clicking what they have.
 */
export function click(run, x, y) {
  if (run.stage !== 'play') return { hit: null, already: false };
  const here = scene(run);
  let best = null;
  let bestDistance = Infinity;
  for (const change of here.changes) {
    const distance = Math.hypot(change.x - x, change.y - y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = change;
    }
  }
  if (best && bestDistance <= Math.max(RULES.reach, best.r * 0.85)) {
    if (run.found.includes(best.id)) return { hit: null, already: true };
    run.found.push(best.id);
    run.totalFound += 1;
    // A streak is kept by finds inside the window, and each step adds a tenth to the find's worth.
    if (run.elapsed - run.lastFindAt <= RULES.streakWindow) run.streak = Math.min(5, run.streak + 1);
    else run.streak = 1;
    run.bestStreak = Math.max(run.bestStreak, run.streak);
    run.lastFindAt = run.elapsed;
    run.foundAt.set(`${run.index}:${best.id}`, run.elapsed);
    const points = Math.round(RULES.findPoints * (1 + 0.25 * Math.max(0, run.streak - 1)));
    run.score += points;
    run.seconds = Math.min(RULES.secondsPerScene + 20, run.seconds + RULES.rewardSeconds);
    if (run.hintChange && run.hintChange.id === best.id) run.hintUntil = -1;
    if (run.found.length >= here.total) run.sceneDoneAt = run.elapsed;
    return { hit: best, points, already: false };
  }
  run.misses += 1;
  run.streak = 0;
  run.seconds -= RULES.missSeconds;
  run.shake = 0.4;
  run.missAt.push({ x, y, at: run.elapsed });
  return { hit: null, already: false };
}

/** Spends a hint charge to ring the nearest unfound difference for a few seconds. */
export function spendHint(run) {
  if (run.hints <= 0 || run.stage !== 'play') return null;
  const left = remaining(run);
  if (left.length === 0) return null;
  run.hints -= 1;
  run.hintsSpent += 1;
  run.seconds = Math.max(0, run.seconds - RULES.hintSeconds);
  run.hintChange = left[0];
  run.hintAt = run.elapsed;
  run.hintUntil = run.elapsed + RULES.hintLife;
  return run.hintChange;
}

/** Advances the clocks and the animation timers by `dt` seconds, and moves the run between stages. */
export function step(run, dt) {
  run.elapsed += dt;
  if (run.shake > 0) run.shake = Math.max(0, run.shake - dt);
  if (run.banner && run.elapsed - run.banner.at > 2.5) run.banner = null;
  run.missAt = run.missAt.filter((miss) => run.elapsed - miss.at < RULES.missLife);
  if (run.stage !== 'play') return;
  run.seconds -= dt;
  if (run.hintUntil > 0 && run.elapsed > run.hintUntil) {
    run.hintChange = null;
    run.hintUntil = -1;
  }
  if (run.sceneDoneAt > 0 && run.elapsed - run.sceneDoneAt > 1.1) {
    run.sceneDoneAt = -1;
    if (run.index + 1 < run.scenes.length) {
      run.index += 1;
      run.found = [];
      run.hintChange = null;
      run.hintUntil = -1;
      run.seconds = RULES.secondsPerScene;
      run.streak = 0;
      run.banner = { title: run.scenes[run.index].scene.name, sub: `${run.scenes[run.index].total} differences · ${run.scenes[run.index].scene.subtitle}`, at: run.elapsed };
    } else {
      run.stage = 'end';
    }
  }
  if (run.seconds <= 0) {
    run.seconds = 0;
    run.stage = 'end';
  }
}

/** The marks the panel should draw now: found rings with their ages, the hint and the misses. */
export function marksFor(run, panelIndex) {
  const here = scene(run);
  const finds = run.found.map((id, order) => {
    const change = here.changes.find((entry) => entry.id === id);
    const at = run.foundAt.get(`${run.index}:${id}`) ?? -99;
    return { change, number: order + 1, age: run.elapsed - at, panel: panelIndex };
  });
  const hint = run.hintChange ? { change: run.hintChange, pulse: run.elapsed - run.hintAt } : null;
  return { finds, hint, misses: run.missAt };
}

/** Restarts the hunt at the same seed, from the first scene. */
export function restart(run) {
  return newRun(run.seed, 0);
}
