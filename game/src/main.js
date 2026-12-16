// Boot: read the query, pose a shot or start a run, wire pointer and keys, run the frame loop.
import { W, H } from './theme.js';
import { paintBoard, hitPanel } from './board.js';
import { newRun, click, spendHint, step, clockText, leftOf } from './session.js';
import { poseRun } from './shots.js';
import { unlockAudio, sfx } from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 1) | 0;

let view = { scale: 1, ox: 0, oy: 0 };

function resize() {
  const dpr = shot ? 1 : Math.min(2, window.devicePixelRatio || 1);
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const scale = Math.min(vw / W, vh / H);
  const cssW = Math.round(W * scale);
  const cssH = Math.round(H * scale);
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  view = { scale: cssW / W, ox: 0, oy: 0, dpr };
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function say(text) {
  if (status) status.textContent = text;
}

/* ------------------------------------------------------------------ state */

let run = null;
let lens = null;
let paused = false;
let last = 0;
let frozen = false;

function boot(startSeed) {
  const made = shot ? poseRun(shot, startSeed) : { run: newRun(startSeed, 0), lens: null };
  run = made.run;
  lens = made.lens;
  paused = false;
  frozen = !!shot;
  say(shot ? `Posed frame: ${shot}.` : 'Workbench No. 2. Find every difference.');
}

function draw() {
  ctx.save();
  ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  paintBoard(ctx, run, { lens, paused });
  ctx.restore();
}

/* ------------------------------------------------------------------ input */

function toLogical(ev) {
  const rect = canvas.getBoundingClientRect();
  const x = ((ev.clientX - rect.left) / rect.width) * W;
  const y = ((ev.clientY - rect.top) / rect.height) * H;
  return { x, y };
}

canvas.addEventListener('pointerdown', (ev) => {
  if (shot) return;
  unlockAudio();
  if (run.state === 'over') return;
  if (paused) return;
  const { x, y } = toLogical(ev);
  const hit = hitPanel(x, y);
  if (!hit) return;
  const result = click(run, hit.x, hit.y);
  if (!result) return;
  if (result.hit === 'find') {
    sfx.find();
    say(`Found one. ${leftOf(run)} left.`);
  } else if (result.hit === 'miss') {
    sfx.miss();
    say('Not that one.');
  }
});

window.addEventListener('keydown', (ev) => {
  if (shot) return;
  const k = ev.key.toLowerCase();
  if (k === 'r') {
    boot(seed + 1);
    draw();
    return;
  }
  if (k === 'p') {
    if (run.state === 'over') return;
    paused = !paused;
    draw();
    return;
  }
  if (k === 'h') {
    if (paused || run.state !== 'play') return;
    unlockAudio();
    const got = spendHint(run);
    if (got) {
      sfx.hint();
      say('A hint rings one of the differences.');
    }
  }
});

window.addEventListener('resize', () => {
  resize();
  if (!shot) draw();
});

/* ------------------------------------------------------------------- loop */

function frame(now) {
  if (!last) last = now;
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (run && !paused) {
    const before = run.state;
    step(run, dt);
    if (before !== run.state) {
      if (run.state === 'cleared') sfx.cleared();
      if (run.state === 'over') sfx.over();
      if (run.state === 'play') say(`Scene ${run.idx + 1}: ${run.scene.name}.`);
      if (run.state === 'over') say(`Run over. ${Math.round(run.score)} points. Press R.`);
    }
    draw();
  }
  if (!frozen) requestAnimationFrame(frame);
}

/* ------------------------------------------------------------------- boot */

resize();
boot(seed);
draw();

if (shot) {
  // A named shot is drawn synchronously and held still for the camera.
  window.__shotReady = true;
  window.__shotInfo = {
    shot, seed,
    scene: run.scene.name,
    total: run.pairs[run.idx].changes.length,
    found: run.found.length,
    left: run.pairs[run.idx].changes.length - run.found.length,
    state: run.state,
    lens: !!lens,
  };
  document.documentElement.dataset.shot = shot;
} else {
  requestAnimationFrame(frame);
}
