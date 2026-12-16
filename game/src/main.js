// Boot: read the query, build a run, wire pointer and keys, run the frame loop.
// A named shot (?shot=start|play|end) is drawn once, held still, and then the
// page says it is ready to be photographed.

import { newRun, click, attachGetters, spendHint, step, togglePause, remainingOf } from './session.js';
import { paintBoard, panelHit, layout } from './board.js';
import { poseRun } from './shots.js';
import { sfx, startAudio } from './audio.js';
import { W, H } from './hud.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 1) || 1;

const DPR = Math.min(2, Math.max(1, Math.round((window.devicePixelRatio || 1) * 100) / 100));

let run = null;
let mode = 'play'; // play | still
let last = 0;
let announced = '';

function say(text) {
  if (status && text !== announced) {
    status.textContent = text;
    announced = text;
  }
}

function resize() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  const cssW = Math.round(W * scale);
  const cssH = Math.round(H * scale);
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  canvas.width = Math.round(W * DPR);
  canvas.height = Math.round(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.imageSmoothingEnabled = true;
}

function paint() {
  ctx.save();
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  paintBoard(ctx, run);
  ctx.restore();
  const left = remainingOf(run);
  if (run.phase === 'over') {
    say(`Run over. Final score ${Math.round(run.score)}. Best streak ${run.bestStreak}. Press R to play again.`);
  } else {
    say(`${run.scene.name}. ${left} differences left. ${Math.max(0, Math.ceil(run.timeLeft))} seconds on the clock.`);
  }
}

function loop(now) {
  if (!last) last = now;
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const before = run.phase;
  step(run, dt);
  if (before !== run.phase) {
    if (run.phase === 'cleared') sfx.cleared();
    if (run.phase === 'over') sfx.over();
    if (run.phase === 'banner') sfx.tick();
  }
  paint();
  requestAnimationFrame(loop);
}

function toPanel(ev) {
  const rect = canvas.getBoundingClientRect();
  const mx = ((ev.clientX - rect.left) / rect.width) * W;
  const my = ((ev.clientY - rect.top) / rect.height) * H;
  return panelHit(mx, my);
}

function onPointerMove(ev) {
  if (mode !== 'play') return;
  const hit = toPanel(ev);
  if (hit && hit.panel === 1) {
    run.magnifier = { x: hit.x, y: hit.y, r: 58 };
    canvas.style.cursor = 'crosshair';
  } else {
    run.magnifier = null;
    canvas.style.cursor = hit ? 'crosshair' : 'default';
  }
}

function onPointerDown(ev) {
  if (mode !== 'play') return;
  startAudio();
  if (run.phase === 'over') return;
  const hit = toPanel(ev);
  if (!hit) return;
  const res = click(run, hit.x, hit.y);
  if (res.ignored) return;
  if (res.hit && res.change) {
    sfx.find(run.streak);
    if (res.done) {
      // the cleared animation is handled by the loop's phase change
    }
  } else if (!res.hit) {
    sfx.miss();
  }
  paint();
}

function onKey(ev) {
  const k = ev.key.toLowerCase();
  if (k === 'r') {
    ev.preventDefault();
    run = attachGetters(newRun(seed + Math.floor(performance.now() % 97), 0));
    paint();
    return;
  }
  if (k === 'h') {
    ev.preventDefault();
    const got = spendHint(run);
    if (got) sfx.hint();
    paint();
    return;
  }
  if (k === 'p') {
    ev.preventDefault();
    togglePause(run);
    paint();
  }
}

function boot() {
  resize();
  if (shot === 'start' || shot === 'play' || shot === 'end') {
    mode = 'still';
    run = poseRun(shot, seed);
    paint();
    window.__diag = { shot, seed, scene: run.scene.name, remaining: remainingOf(run), found: run.found.length, score: Math.round(run.score) };
    window.__rings = run.found.map((f) => ({ n: f.n, cx: f.cx, cy: f.cy, r: f.r }));
    window.__unfound = run.changes
      .filter((c) => !run.found.some((f) => f.tag === c.tag))
      .map((c) => ({ kind: c.kind, tag: c.tag, box: c.box }));
    requestAnimationFrame(() => {
      window.__shotReady = true;
    });
    return;
  }
  run = attachGetters(newRun(seed, 0));
  paint();
  requestAnimationFrame(loop);
}

window.addEventListener('resize', () => {
  resize();
  if (mode === 'still') paint();
  else paint();
});
canvas.addEventListener('pointermove', onPointerMove);
canvas.addEventListener('pointerdown', onPointerDown);
canvas.addEventListener('pointerleave', () => { if (run) run.magnifier = null; });
window.addEventListener('keydown', onKey);

try {
  boot();
} catch (err) {
  window.__err = String(err && err.stack || err);
  throw err;
}
