// The three posed frames the entry ships, all built from one table so a seed always gives the same picture.
import { newRun, click } from './session.js';

export const POSE = {
  start: { scene: 0, finds: 0, time: 75, score: 0, lens: false, state: 'play' },
  play: { scene: 1, finds: 4, time: 62, score: 640, lens: true, state: 'play' },
  end: { scene: 0, finds: 0, time: 42, score: 2140, lens: false, state: 'over' },
};

/** Pick `n` changes spread as far apart as the panel allows, so the rings never bunch in one corner. */
function spreadPick(changes, n) {
  if (n <= 0) return [];
  if (changes.length <= n) return changes.slice();
  const out = [changes[0]];
  const rest = changes.slice(1);
  while (out.length < n && rest.length) {
    let bestI = 0;
    let bestD = -1;
    rest.forEach((c, i) => {
      let d = Infinity;
      for (const o of out) d = Math.min(d, Math.hypot(c.ring.cx - o.ring.cx, c.ring.cy - o.ring.cy));
      if (d > bestD) { bestD = d; bestI = i; }
    });
    out.push(rest.splice(bestI, 1)[0]);
  }
  return out;
}

/** Find the first `n` differences by clicking each ring in order; deterministic with the pair's own layout. */
function poseFinds(run, n) {
  const pair = run.pairs[run.idx];
  const order = spreadPick(pair.changes, n);
  for (const c of order) {
    click(run, c.ring.cx, c.ring.cy);
  }
  return order;
}

export function poseRun(name, seed) {
  const base = POSE[name] || POSE.start;
  // The play pose walks a different bench per seed, so two hunts never pose the same scene.
  const pose = name === 'play' ? { ...base, scene: [1, 2, 1][Math.abs(seed) % 3] } : base;
  const run = newRun(seed, pose.scene);
  run.state = 'play';
  run.stateClock = 0;
  run.time = pose.time;
  run.lastFindAt = run.clock - 3;
  const found = poseFinds(run, pose.finds);
  run.clock = 8.4;
  run.time = pose.time;
  run.score = pose.score || run.score;
  run.streak = pose.finds > 0 ? Math.min(pose.finds, 4) : 0;
  run.quick = pose.finds > 0 ? Math.min(pose.finds, 4) : 0;
  run.bestStreak = Math.max(run.bestStreak, run.streak);
  run.hintsSpent = name === 'end' ? 2 : name === 'play' ? 1 : 0;
  run.hintsLeft = 3 - run.hintsSpent;
  run.misses = name === 'end' ? 5 : name === 'play' ? 2 : 0;
  run.crosses = [];
  run.sparks = [];
  run.shake = 0;
  run.state = pose.state;

  let lens = null;
  if (pose.lens) {
    const pair = run.pairs[run.idx];
    const open = pair.changes.filter((c) => !run.found.includes(c.id));
    const target = open[0] || pair.changes[0];
    const from = target.ring.cx > 280 ? 'right' : 'left';
    lens = {
      from,
      sx: Math.min(500, Math.max(60, target.ring.cx)),
      sy: Math.min(500, Math.max(60, target.ring.cy)),
      dx: 1160,
      dy: 606,
      r: 56,
      zoom: 2.0,
    };
  }

  if (pose.state === 'over') {
    run.clearedCount = 1;
    // Give the final card a plausible history.
    run.score = pose.score;
    run.bestStreak = 6;
    run.misses = 5;
    run.hintsSpent = 2;
    run.hintsLeft = 1;
    run.time = 42;
    found.length = 0;
  }

  return { run, lens };
}
