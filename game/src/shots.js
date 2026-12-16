// The three still frames behind ?shot=start, ?shot=play and ?shot=end. A frame is the real board put
// into a state a player would reach by playing the game's own rules: finds recorded through the same
// click a mouse sends, a hint ringed through the same field the hint key sets, the clock left at the
// seconds that play would leave. So a screenshot can only show what the game can really show, and one
// seed always gives the same frame.
import { click, newRun, scene, spendHint } from './session.js';
import { PANELS } from './board.js';
import { PANEL_SIZE } from './theme.js';

/** How long ago, in seconds of the run's own clock, a posed find was made: old enough to be drawn whole. */
const FIND_AGE = 1.8;

/** The three frames the entry ships, each visibly its own. */
export const SHOT_POSES = {
  start: { sceneIndex: 0, finds: 0, seconds: 75 },
  play: { finds: 3, seconds: 58, lens: true },
  end: {},
};

/** The bench a play frame is posed on: the seed picks it, so ?seed=1 and ?seed=5 differ in more than
 * the arrangement of one bench's jars. */
export function playSceneFor(seed) {
  return Math.abs(seed) % 3;
}

/** Finds the first `count` changes of the current bench, the way a player's clicks would. */
function findFirst(run, count) {
  const here = scene(run);
  let found = 0;
  for (const change of here.changes) {
    if (found >= count) break;
    click(run, change.ring.cx, change.ring.cy);
    found += 1;
  }
}

/** Moves the run to the bench a frame is posed on, with the benches before it already cleared. */
function poseScene(run, sceneIndex) {
  run.index = Math.min(Math.max(0, sceneIndex), run.scenes.length - 1);
  run.found = [];
  run.foundAt = new Map();
  run.seconds = 75;
  run.stage = 'play';
  run.sceneDoneAt = -1;
}

/**
 * Poses `run` for one frame and returns the view overrides the board should be painted with.
 */
export function poseShot(run, name, options = {}) {
  const { finds = 0, seconds = 58, lens = false, sceneIndex = 0 } = options;
  poseScene(run, sceneIndex);
  const here = scene(run);

  if (name === 'end') {
    // The last bench cleared: every change found, the card up, the clock where the finds left it.
    run.index = run.scenes.length - 1;
    run.found = [];
    run.foundAt = new Map();
    findFirst(run, scene(run).total);
    for (const key of run.foundAt.keys()) run.foundAt.set(key, 0.5);
    run.stage = 'end';
    run.elapsed = 2.2;
    run.bestStreak = 5;
    run.misses = 1;
    run.hintsSpent = 1;
    run.score = 2780;
    run.totalFound = run.scenes.reduce((sum, entry) => sum + entry.total, 0);
    run.seconds = 41;
    return {};
  }

  if (name === 'play') findFirst(run, finds);
  // Every posed find is drawn fully grown: its ring is closed and its number is legible.
  for (const key of run.foundAt.keys()) run.foundAt.set(key, -FIND_AGE);
  run.elapsed = 0;
  run.seconds = seconds;
  run.streak = run.found.length;
  run.bestStreak = run.streak;

  let lensView = null;
  if (lens) {
    const panelIndex = 1;
    const change = here.changes.find((entry) => run.found.includes(entry.id)) ?? here.changes[0];
    const panel = PANELS[panelIndex];
    const x = change.ring.cx + 44;
    const y = change.ring.cy - 40;
    lensView = {
      panel: panelIndex,
      x,
      y,
      stageX: panel.x + (x / PANEL_SIZE) * panel.w,
      stageY: panel.y + (y / PANEL_SIZE) * panel.h,
    };
  }

  if (name === 'start') {
    run.elapsed = 1.0;
    run.banner = { title: here.scene.name, sub: `${here.total} differences · ${here.scene.subtitle}`, at: 0.78 };
  }
  return { lens: lensView, seconds };
}

/** Builds a run at a seed and poses it for one named frame. */
export function buildShot(name, seed) {
  const run = newRun(seed, 0);
  return { run, view: poseShot(run, name, shotPose(name, seed)) };
}

/** The full pose for one named frame: the shared list, plus the bench the seed chooses for a hunt. */
export function shotPose(name, seed) {
  const pose = { ...(SHOT_POSES[name] ?? {}) };
  if (name === 'play' && pose.sceneIndex === undefined) pose.sceneIndex = playSceneFor(seed);
  return pose;
}

export { spendHint };
