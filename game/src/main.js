// The page's one entry point: reads the seed and the frame from the query, opens a run, wires the
// mouse and the keys, and runs the frame loop. A frame named in the query is drawn once and held still,
// so ?shot=start|play|end always paints the same picture at the same seed.
import { buildShot, poseShot, shotPose } from './shots.js';
import { click, newRun, restart, scene, spendHint, step } from './session.js';
import { fitStage, paintBoard, panelAt } from './board.js';
import { RULES } from './session.js';
import { isMuted, setMuted, soundFind, soundHint, soundMiss, soundRunEnd, soundSceneClear, soundTick, wakeAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seed = readSeed(params.get('seed'));
const shot = readShot(params.get('shot'));

let scale = 1;
let run = null;
let view = {};
let paused = false;
let lastTime = 0;
let tickedAt = -1;
let lensPanel = 1;
let lastPointer = null;

/** The seed from the query: a whole number, or 1 when there is none or it is not one. */
function readSeed(raw) {
  const parsed = Number.parseInt(raw ?? '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

/** A named still frame, or null for a live hunt. */
function readShot(raw) {
  return raw === 'start' || raw === 'play' || raw === 'end' ? raw : null;
}

function resize() {
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(canvas.clientWidth * ratio);
  canvas.height = Math.round(canvas.clientHeight * ratio);
  scale = fitStage(canvas, ctx);
  draw();
}

/** What the status line says, for a screen reader following the hunt. */
function announce(text) {
  if (status) status.textContent = text;
}

function draw() {
  if (!run) return;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  ctx.save();
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  fitStage(canvas, ctx);
  paintBoard(ctx, run, {
    ...view,
    lensPanel,
    paused,
    secondsMax: RULES.secondsPerScene,
    marks: true,
  });
  ctx.restore();
  void scale;
}

/** One tick of the live hunt: advances the rules, then the sounds a change of state deserves. */
function advance(dt) {
  const before = { found: run.found.length, index: run.index, stage: run.stage };
  step(run, dt);
  if (run.found.length > before.found) {
    soundFind(run.streak);
    announce(`${run.found.length} of ${scene(run).total} found in ${scene(run).scene.name}.`);
  }
  if (run.index !== before.index) {
    soundSceneClear();
    announce(`${scene(run).scene.name}: ${scene(run).total} differences to find.`);
  }
  if (run.stage === 'end' && before.stage !== 'end') {
    soundRunEnd();
    announce(`Run over: ${run.totalFound} differences found, score ${run.score}. Press R to play again.`);
  }
  // A tick in the last ten seconds, once a second.
  const second = Math.ceil(run.seconds);
  if (run.stage === 'play' && run.seconds <= 10 && second !== tickedAt) {
    tickedAt = second;
    soundTick();
  }
}

function frame(now) {
  const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0;
  lastTime = now;
  if (run && shot === null && !paused) advance(dt);
  draw();
  requestAnimationFrame(frame);
}

/** A click on a picture: the panel tells where it landed, and the rules decide what it rang. */
function onPointerDown(event) {
  if (!run || shot !== null) return;
  wakeAudio();
  const at = panelAt(canvas, event.clientX, event.clientY);
  if (at.panel < 0) return;
  lastPointer = at;
  lensPanel = at.panel;
  if (run.stage !== 'play') return;
  const result = click(run, at.x, at.y);
  if (result.hit) {
    soundFind(run.streak);
    announce(`${run.found.length} of ${scene(run).total} found. ${run.streak > 1 ? `Streak ${run.streak}.` : ''}`);
  } else if (!result.already) {
    soundMiss();
    announce(`Nothing there. ${RULES.missSeconds} seconds gone.`);
  }
}

function onPointerMove(event) {
  if (!run || shot !== null) return;
  const at = panelAt(canvas, event.clientX, event.clientY);
  if (at.panel < 0) return;
  lastPointer = at;
  lensPanel = at.panel;
}

function onKeyDown(event) {
  if (!run) return;
  const key = event.key.toLowerCase();
  if (shot !== null) {
    if (key === 'r') location.search = `?seed=${seed}`;
    if (key === 'p') location.search = `?shot=play&seed=${seed}`;
    return;
  }
  if (key === 'h') {
    const change = spendHint(run);
    if (change) {
      soundHint();
      announce(`Hint: ${change.label}.`);
    }
  } else if (key === 'p') {
    paused = !paused;
    announce(paused ? 'Paused.' : 'Carrying on.');
  } else if (key === 'r') {
    run = restart(run);
    paused = false;
    announce('New hunt.');
  } else if (key === 'm') {
    setMuted(!isMuted());
    announce(isMuted() ? 'Sound off.' : 'Sound on.');
  } else if (key === 'tab') {
    event.preventDefault();
    lensPanel = lensPanel === 0 ? 1 : 0;
  } else if (key === 'enter' && lastPointer && lastPointer.panel === lensPanel) {
    const result = click(run, lastPointer.x, lastPointer.y);
    if (result.hit) soundFind(run.streak);
    else if (!result.already) soundMiss();
  }
}

function boot() {
  if (shot === 'end') {
    const built = buildShot('end', seed);
    run = built.run;
    view = built.view;
    draw();
    announce(`Run over: ${run.totalFound} differences found, score ${run.score}.`);
    return;
  }
  run = newRun(seed, 0);
  if (shot === 'start' || shot === 'play') {
    view = poseShot(run, shot, shotPose(shot, seed));
    draw();
    announce(shot === 'start'
      ? `${scene(run).scene.name}: ${scene(run).total} differences to find.`
      : `${run.found.length} of ${scene(run).total} found.`);
    return;
  }
  announce(`${scene(run).scene.name}: ${scene(run).total} differences to find. Click a difference on either picture.`);
  requestAnimationFrame(frame);
}

window.addEventListener('resize', resize);
canvas.addEventListener('pointerdown', onPointerDown);
canvas.addEventListener('pointermove', onPointerMove);
window.addEventListener('keydown', onKeyDown);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && run && shot === null) paused = true;
});

boot();
resize();
// The stills a screenshot needs are painted synchronously, so the page is ready the moment this is set.
window.__shotReady = true;
