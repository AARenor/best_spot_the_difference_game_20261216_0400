// main.js — boot, input and the one loop.
// It owns the canvas, turns pointer and key events into calls on the session,
// paints each frame through hud.js, and stages the ?shot= queries by handing
// them to shots.js. It also exposes window.__state() so a test can play the
// real game over CDP and read what happened.

import { BOARD_H, BOARD_W, boardToScene, toolAt } from './layout.js';
import { PLATES, plateForPainting } from './content.js';
import * as session from './session.js';
import { drawBoard } from './hud.js';
import { paintScene } from './scene.js';
import { stagedSession } from './shots.js';
import { bell, chime, dawnFall, flick, knock, openAudio } from './audio.js';

const STEP = 1 / 60;

const canvas = document.getElementById('board');
canvas.width = BOARD_W;
canvas.height = BOARD_H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number.parseInt(params.get('seed') ?? '1', 10) || 1;

const world = shot ? stagedSession(shot, seed) : session.createSession();

// Each print of the current plate is painted from that plate's palette, once
// per plate, and cached: print B passes the slip keys so its branches differ.
let painted = { plate: -1, canvases: [] };
function painters() {
  if (painted.plate !== world.plate) {
    painted = { plate: world.plate, canvases: buildPrints(world.plate) };
  }
  return [
    (c, t) => drawPrint(c, painted.canvases[0], t),
    (c, t) => drawPrint(c, painted.canvases[1], t),
  ];
}

function buildPrints(index) {
  const plate = plateForPainting(index);
  return [makePrint(plate, false), makePrint(plate, true)];
}

function makePrint(plate, isB) {
  const off = document.createElement('canvas');
  off.width = 572;
  off.height = 510;
  const octx = off.getContext('2d');
  paintScene(octx, plate, isB);
  return off;
}

function drawPrint(c, source, elapsed) {
  c.drawImage(source, 0, 0);
  // A photograph is never perfectly still: an exposure wash, and a flicker on
  // print B while the blink comparator holds it back to print A.
  const plate = PLATES[world.plate];
  c.fillStyle = plate.exposure;
  c.fillRect(0, 0, 572, 510);
  if (session.blinking(world) && source === painted.canvases[1]) {
    c.save();
    c.globalAlpha = 0.1 + 0.07 * Math.sin(elapsed * 38);
    c.fillStyle = '#e8eef8';
    c.fillRect(0, 0, 572, 510);
    c.restore();
  }
  if (elapsed < 0.001) c.globalAlpha = 1;
}

// --- input -----------------------------------------------------------------

let lastInput = 0;

function toBoard(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * BOARD_W,
    y: ((event.clientY - rect.top) / rect.height) * BOARD_H,
  };
}

function handleClick(point) {
  const tool = toolAt(point.x, point.y);
  if (tool === 'hint') {
    if (session.hint(world)) flick();
    return;
  }
  if (tool === 'blink') {
    if (session.blink(world)) flick();
    return;
  }
  const hit = boardToScene(point.x, point.y);
  if (!hit) return;
  // Either print answers for the plate: the mark goes on both of them.
  const result = session.clickScene(world, hit.x, hit.y);
  if (result.hit) {
    bell(world.streak);
    if (result.outcome === 'cleared' || result.outcome === 'won') chime();
  } else if (!result.refused) {
    knock();
    if (result.outcome === 'dawn') dawnFall();
  }
}

canvas.addEventListener('pointerdown', (event) => {
  openAudio();
  lastInput = performance.now();
  const point = toBoard(event);
  if (world.phase === session.PHASES.TITLE) {
    session.begin(world);
    return;
  }
  handleClick(point);
});

window.addEventListener('keydown', (event) => {
  openAudio();
  lastInput = performance.now();
  const key = event.key.toLowerCase();
  if (key === 'r') {
    session.restart(world);
    painted = { plate: -1, canvases: [] };
    return;
  }
  if (world.phase === session.PHASES.TITLE) {
    if (key === ' ' || key === 'enter') session.begin(world);
    return;
  }
  if (key === 'h') {
    if (session.hint(world)) flick();
  } else if (key === 'b') {
    if (session.blink(world)) flick();
  } else if (key === 'p') {
    session.toggleHold(world);
  } else if (key === 'n') {
    if (session.nextPlate(world)) painted = { plate: -1, canvases: [] };
  } else if (key === ' ' || key === 'enter') {
    if (world.phase === session.PHASES.CLEARED) {
      if (session.nextPlate(world)) painted = { plate: -1, canvases: [] };
    }
  }
});

// --- the loop --------------------------------------------------------------

let last = performance.now();
let clock = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  clock += dt;
  if (!shot) {
    const before = world.plate;
    const beforePhase = world.phase;
    const result = session.step(world, dt);
    if (result.dawn) dawnFall();
    if (world.phase === session.PHASES.CLEARED && beforePhase === session.PHASES.HUNT) chime();
    if (world.plate !== before) painted = { plate: -1, canvases: [] };
  }
  drawBoard(ctx, world, painters(), clock);
  requestAnimationFrame(frame);
}

// --- the test surface ------------------------------------------------------

window.__state = () => session.snapshot(world);
window.__plates = () => PLATES.map((plate) => plate.slips.map(({ key, x, y, r }) => ({ key, x, y, r })));
window.__advance = (seconds) => {
  let left = seconds;
  while (left > 0) {
    session.step(world, STEP);
    left -= STEP;
  }
};

// Staged shots must still be painted before the screenshot is taken.
if (shot) document.body.dataset.shot = shot;
requestAnimationFrame(frame);
