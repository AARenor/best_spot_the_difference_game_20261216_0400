// The rules of a run, and nothing about drawing except the numbers marksFor
// hands to the renderer. A run walks the three scenes; each scene has a clock,
// a pair of prop lists, and the changes still to be found.

import { SCENES, buildPair, ringOf } from './scenes.js';

export const SCENE_TIME = 75;
export const FIND_BONUS = 4;
export const MISS_PENALTY = 5;
export const HINT_COST = 6;
export const HINTS_PER_RUN = 3;
export const STREAK_WINDOW = 9;
export const BASE_POINTS = 100;

export function newRun(seed, startIndex = 0) {
  const run = {
    seed,
    sceneIndex: startIndex,
    scenes: SCENES.map((s) => ({ id: s.id, name: s.name, count: s.count })),
    scene: null,
    pair: null,
    changes: [],
    found: [],
    timeLeft: SCENE_TIME,
    score: 0,
    streak: 0,
    bestStreak: 0,
    quickCount: 0,
    sinceFind: 0,
    misses: 0,
    hintsLeft: HINTS_PER_RUN,
    hintsUsed: 0,
    totalTimeLeft: 0,
    history: [],
    phase: 'play', // play | banner | cleared | paused | over
    phaseT: 0,
    shake: 0,
    cardPulse: 0,
    misses3: [],
    hintMark: null,
    sparkles: [],
    magnifier: null,
    pausedFrom: null,
    bannerText: '',
    bannerSub: '',
  };
  loadScene(run, startIndex);
  return run;
}

export function loadScene(run, index) {
  const scene = SCENES[index % SCENES.length];
  run.sceneIndex = index % SCENES.length;
  run.scene = scene;
  run.pair = buildPair(scene, run.seed, index);
  run.changes = run.pair.changes;
  run.found = [];
  run.timeLeft = SCENE_TIME;
  run.sinceFind = 0;
  run.misses3 = [];
  run.hintMark = null;
  run.sparkles = [];
  run.phase = 'banner';
  run.phaseT = 0;
  run.bannerText = scene.name;
  run.bannerSub = `${scene.count} DIFFERENCES · 75 SECONDS`;
}

// differences left in the current scene
export function remainingOf(run) {
  return Math.max(0, run.changes.length - run.found.length);
}

// The run exposes `remaining` as a getter so the HUD can read it directly.
export function attachGetters(run) {
  Object.defineProperty(run, 'remaining', { get() { return remainingOf(run); }, configurable: true, enumerable: false });
  Object.defineProperty(run, 'totalChanges', { get() { return run.scenes.reduce((a, s) => a + s.count, 0); }, configurable: true, enumerable: false });
  return run;
}

// A click at panel coordinates (px, py) of either panel. Returns
// { hit:true, change, points } when it lands on an unfound difference,
// { hit:true, change:null } when it lands only on an already-found one, and
// { hit:false } for a genuine miss.
export function click(run, x, y) {
  if (run.phase === 'cleared' || run.phase === 'over' || run.phase === 'paused') return { hit: false, ignored: true };
  if (run.phase === 'banner') run.phase = 'play';

  // Unfound differences get first refusal on a click, so a big ring around an
  // already-found thing never swallows a tap meant for a neighbour.
  let best = null;
  for (const ch of run.changes) {
    if (run.found.some((f) => f.tag === ch.tag)) continue;
    const ring = ringOf(ch);
    const d = Math.hypot(x - ring.cx, y - ring.cy);
    // The tap target follows the ring but is capped: generous enough for a mouse,
    // never so wide that two differences share a target.
    const reach = Math.max(26, Math.min(46, ring.r * 0.92));
    if (d <= reach && (best === null || d < best.d)) best = { ch, ring, d };
  }

  if (best === null) {
    for (const f of run.found) {
      if (Math.hypot(x - f.cx, y - f.cy) <= f.r + 6) return { hit: true, change: null, repeat: true };
    }
  }

  if (best) {
    const ring = best.ring;
    const quick = run.sinceFind <= STREAK_WINDOW;
    run.streak = quick ? run.streak + 1 : 1;
    // points: 100 * (1 + 0.25 per earlier quick find)
    const mult = 1 + 0.25 * Math.max(0, run.streak - 1);
    const points = Math.round(BASE_POINTS * mult);
    run.score += points;
    run.quickCount += 1;
    run.bestStreak = Math.max(run.bestStreak, run.streak);
    run.found.push({ tag: best.ch.tag, kind: best.ch.kind, cx: ring.cx, cy: ring.cy, r: ring.r, n: run.found.length + 1, points, fresh: 1 });
    run.timeLeft += FIND_BONUS;
    run.sinceFind = 0;
    run.hintMark = null;
    run.sparkles.push({ x: ring.cx, y: ring.cy, t: 1 });
    const out = { hit: true, change: best.ch, points, ring, number: run.found.length, done: remainingOf(run) === 0 };
    if (out.done) clearScene(run);
    return out;
  }

  // A miss: the clock loses time and the print shakes.
  run.misses += 1;
  run.streak = 0;
  run.timeLeft = Math.max(0, run.timeLeft - MISS_PENALTY);
  run.shake = 1;
  run.misses3.push({ x, y, life: 1 });
  if (run.misses3.length > 4) run.misses3.shift();
  if (run.timeLeft <= 0) endRun(run, 'time');
  return { hit: false, change: null };
}

function clearScene(run) {
  run.phase = 'cleared';
  run.phaseT = 0;
  run.totalTimeLeft += run.timeLeft;
  run.history.push({ name: run.scene.name, found: run.found.length, total: run.changes.length, cleared: true });
}

function endRun(run, why) {
  if (run.history.length <= run.sceneIndex) {
    run.history.push({ name: run.scene.name, found: run.found.length, total: run.changes.length, cleared: false });
  }
  run.phase = 'over';
  run.phaseT = 0;
  run.overWhy = why;
  run.timeLeft = Math.max(0, run.timeLeft);
  run.totalTimeLeft += run.timeLeft;
}

export function spendHint(run) {
  if (run.hintsLeft <= 0 || run.phase === 'over' || run.phase === 'paused') return null;
  const unfound = run.changes.filter((ch) => !run.found.some((f) => f.tag === ch.tag));
  if (unfound.length === 0) return null;
  // Ring the one nearest the top left, so a hint is deterministic and readable.
  unfound.sort((a, b) => (a.box.y - b.box.y) || (a.box.x - b.box.x));
  const target = unfound[0];
  const ring = ringOf(target);
  run.hintsLeft -= 1;
  run.hintsUsed += 1;
  run.timeLeft = Math.max(0, run.timeLeft - HINT_COST);
  run.hintMark = { cx: ring.cx, cy: ring.cy, r: ring.r, life: 3, tag: target.tag };
  if (run.timeLeft <= 0) endRun(run, 'time');
  return { ring, tag: target.tag };
}

export function togglePause(run) {
  if (run.phase === 'paused') {
    run.phase = run.pausedFrom || 'play';
    run.pausedFrom = null;
  } else if (run.phase === 'play' || run.phase === 'banner') {
    run.pausedFrom = run.phase;
    run.phase = 'paused';
  }
}

export function step(run, dt) {
  run.cardPulse += dt;
  if (run.phase === 'paused' || run.phase === 'over') {
    // The card keeps its own slow pulse but the clock is stopped.
    for (const m of run.misses3) m.life -= dt;
    run.misses3 = run.misses3.filter((m) => m.life > 0);
    return;
  }
  if (run.phase === 'banner') {
    run.phaseT += dt;
    if (run.phaseT > 1.6) {
      run.phase = 'play';
      run.phaseT = 0;
    }
    return;
  }
  if (run.phase === 'cleared') {
    run.phaseT += dt;
    if (run.phaseT > 1.9) {
      const next = run.sceneIndex + 1;
      if (next >= SCENES.length) {
        run.phase = 'over';
        run.phaseT = 0;
      } else {
        loadScene(run, next);
      }
    }
    return;
  }

  run.timeLeft = Math.max(0, run.timeLeft - dt);
  run.sinceFind += dt;
  if (run.sinceFind > STREAK_WINDOW) run.streak = 0;

  run.shake = Math.max(0, run.shake - dt * 3.2);
  for (const m of run.misses3) m.life -= dt * 1.6;
  run.misses3 = run.misses3.filter((m) => m.life > 0);
  for (const s of run.sparkles) s.t -= dt * 1.8;
  run.sparkles = run.sparkles.filter((s) => s.t > 0);
  for (const f of run.found) if (f.fresh > 0) f.fresh = Math.max(0, f.fresh - dt * 2.2);
  if (run.hintMark) {
    run.hintMark.life -= dt;
    if (run.hintMark.life <= 0) run.hintMark = null;
  }

  if (run.timeLeft <= 0) endRun(run, 'time');
}

// Everything the renderer needs to draw the marks, in one place. `mark` is the
// shape to draw, kept apart from the change's own `kind`.
export function marksFor(run) {
  const marks = [];
  for (const f of run.found) marks.push({ ...f, mark: 'found' });
  if (run.hintMark) marks.push({ ...run.hintMark, mark: 'hint' });
  return marks;
}
