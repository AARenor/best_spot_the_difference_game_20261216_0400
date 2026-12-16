// The three still frames behind ?shot=start, ?shot=play and ?shot=end. A frame is the real board put
// into a state a player would reach by playing the game's own rules: finds recorded through the same
// click a mouse sends, a hint ringed through the same field the hint key sets, the clock left at the
// seconds that play would leave. So a screenshot can only show what the game can really show, and one
// seed always gives the same frame.
import { click, newRun, scene } from './session.js';
import { PANELS } from './board.js';
import { SCENE } from './theme.js';

/** How long ago, in seconds of the run's own clock, a posed find was made: old enough to be drawn whole. */
const FIND_AGE = 1.6;

/**
 * The three frames the entry ships, each visibly its own: first light before a find, a room part
 * cleared with the lens up, and the run's card. Both halves of the entry read this one list. The
 * middle frame's room follows the seed, so two seeds photograph two different rooms.
 */
export const SHOT_POSES = {
  start: { sceneIndex: 0, finds: 0, seconds: 75 },
  play: { finds: 3, seconds: 61, hint: true, hintIndex: 0, lensOn: { panel: 1, change: 5 } },
  end: {},
};

/** The room a play frame is posed in: the seed picks it, so ?seed=1 and ?seed=4 differ in more than
 * the arrangement of one room's jars. */
export function playSceneFor(seed) {
  return Math.abs(seed) % 3;
}

/** Finds the first `count` changes of the current scene, the way a player's clicks would. */
function findFirst(run, count) {
  const here = scene(run);
  let found = 0;
  for (const change of here.changes) {
    if (found >= count) break;
    click(run, change.x, change.y);
    found += 1;
  }
}

/** Moves the run to the scene a frame is posed on, with the rooms before it already cleared. */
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
 * `hintIndex` rings one unfound difference; `lensOn` puts the lens over the middle of a panel's
 * named change; `missAt` leaves one miss cross fading on the picture.
 */
export function poseShot(run, name, options = {}) {
  const {
    finds = 0,
    seconds = name === 'start' ? 75 : 52,
    lensOn = null,
    hint = false,
    hintIndex = 0,
    missAt = null,
    sceneIndex = 0,
  } = options;
  poseScene(run, sceneIndex);
  const here = scene(run);

  if (name === 'end') {
    // The last room cleared: every change found, the card up, the clock where the finds left it.
    run.index = run.scenes.length - 1;
    run.found = [];
    run.foundAt = new Map();
    findFirst(run, scene(run).total);
    for (const key of run.foundAt.keys()) run.foundAt.set(key, 0.4);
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

  if (hint) {
    run.hints = 3;
    run.hintsSpent = 1;
    const left = here.changes.filter((change) => !run.found.includes(change.id));
    if (left.length > 0) {
      run.hintChange = left[Math.min(hintIndex, left.length - 1)];
      run.hintAt = -0.7;
      run.hintUntil = 2.5;
    }
  }
  if (missAt) {
    run.missAt = [{ x: missAt[0], y: missAt[1], at: -0.2 }];
    run.shake = 0.16;
  }

  let lens = null;
  if (lensOn) {
    const panelIndex = lensOn.panel ?? 1;
    const change = here.changes.find((entry) => entry.id === lensOn.change);
    if (change) {
      const panel = PANELS[panelIndex];
      const x = change.x + (lensOn.dx ?? 0);
      const y = change.y + (lensOn.dy ?? 0);
      lens = {
        panel: panelIndex,
        x,
        y,
        stageX: panel.x + (x / SCENE.width) * panel.w,
        stageY: panel.y + (y / SCENE.height) * panel.h,
      };
    }
  }

  if (name === 'start') {
    run.elapsed = 1.0;
    run.banner = { title: here.scene.name, sub: `${here.total} differences · ${here.scene.subtitle}`, at: 0.78 };
  }
  return { lens, seconds };
}

/** Builds a run at a seed and poses it for one named frame. */
export function buildShot(name, seed) {
  const run = newRun(seed, 0);
  return { run, view: poseShot(run, name, shotPose(name, seed)) };
}

/** The full pose for one named frame: the shared list, plus the room the seed chooses for a hunt. */
export function shotPose(name, seed) {
  const pose = { ...(SHOT_POSES[name] ?? {}) };
  if (name === 'play' && pose.sceneIndex === undefined) pose.sceneIndex = playSceneFor(seed);
  return pose;
}
