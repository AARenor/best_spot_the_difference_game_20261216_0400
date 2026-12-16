// Boot, input and the one loop.
//
// The board is always drawn at 1280x800 and scaled into the window by CSS, so a
// click is turned back into the plate's own pixels before it is judged. Input is
// read every frame, the world advances in fixed 1/60 s steps, and the renderer
// paints what is there.
//
// ?seed=N is accepted and recorded (the plates are painted by hand, so the seed
// only names the run). ?shot=start|play|end stages that still instead of running
// the loop, paints it twice and sets window.__shotReady for the screenshot.
import { BOARD_H, BOARD_W, boardToScene, toolAt } from './layout.js';
import { TOTAL_SLIPS } from './content.js';
import { drawBoard } from './hud.js';
import { PHASES, begin, blink, clickScene, createSession, hint, nextPlate, restart, snapshot, step, toggleHold } from './session.js';
import { stageShot } from './shots.js';
import { bell, chime, fall, flick, knock, openAudio } from './audio.js';

const STEP = 1 / 60;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 7;

const canvas = document.getElementById('board');
const say = document.getElementById('say');
const ctx = canvas.getContext('2d');
canvas.width = BOARD_W;
canvas.height = BOARD_H;

const state = createSession();
const pointer = { cx: -1, cy: -1 };

function announce(message) {
  say.textContent = message;
}

function boardPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * BOARD_W,
    y: (event.clientY - rect.top) / rect.height * BOARD_H,
  };
}

function handleClick(point) {
  openAudio();
  const tool = toolAt(point.x, point.y);
  if (tool === 'hint') {
    if (hint(state)) flick();
    return;
  }
  if (tool === 'blink') {
    if (blink(state)) flick();
    return;
  }
  const hit = boardToScene(point.x, point.y);
  if (hit === null) {
    if (state.phase === PHASES.TITLE) begin(state);
    else if (state.phase === PHASES.CLEARED) nextPlate(state);
    else if (state.phase === PHASES.DAWN || state.phase === PHASES.WON) restart(state);
    return;
  }
  if (state.phase === PHASES.TITLE) {
    begin(state);
    announce('Plate one open. Seven slips to find.');
    return;
  }
  const result = clickScene(state, hit.x, hit.y);
  if (result.hit !== null) {
    bell(state.streak);
    announce(result.hit.name);
    if (result.outcome === 'cleared' || result.outcome === 'won') chime();
  } else if (result.refused !== true) {
    knock();
    announce(state.phase === PHASES.DAWN ? 'The dawn came first.' : 'Nothing there. Four seconds off the dawn meter.');
    if (state.phase === PHASES.DAWN) fall();
  }
}

function advance() {
  if (state.phase === PHASES.TITLE) begin(state);
  else if (state.phase === PHASES.CLEARED) nextPlate(state);
  else if (state.phase === PHASES.DAWN || state.phase === PHASES.WON) restart(state);
}

canvas.addEventListener('click', (event) => handleClick(boardPoint(event)));

canvas.addEventListener('mousemove', (event) => {
  const point = boardPoint(event);
  pointer.cx = point.x;
  pointer.cy = point.y;
  canvas.style.cursor = toolAt(point.x, point.y) !== null || boardToScene(point.x, point.y) !== null ? 'pointer' : 'default';
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === ' ' || key === 'enter' || key === 'n') {
    event.preventDefault();
    advance();
    return;
  }
  if (key === 'h') {
    if (hint(state)) flick();
    return;
  }
  if (key === 'b') {
    if (blink(state)) flick();
    return;
  }
  if (key === 'p') {
    if (toggleHold(state)) announce(state.phase === PHASES.HELD ? 'Plates held. The dawn meter is stopped.' : 'The plates run on.');
    return;
  }
  if (key === 'r') {
    restart(state);
    announce('A fresh night. Click or press Space to open the first plate.');
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && state.phase === PHASES.HUNT) toggleHold(state);
});

function runShot(name) {
  stageShot(name, state);
  let painted = 0;
  function paint() {
    drawBoard(ctx, state);
    painted += 1;
    // The marks' ages and the hint's pulse read from session.elapsed, which a
    // still does not move, so two paints give one stable frame.
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let last = performance.now();
  let accumulated = 0;
  announce('Second Light. Click or press Space to open the first plate.');
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    accumulated += dt;
    while (accumulated >= STEP) {
      step(state, STEP);
      accumulated -= STEP;
    }
    if (state.phase === PHASES.DAWN && state.announced !== true) {
      state.announced = true;
      fall();
      announce(`The dawn came first. ${state.foundTotal} of ${TOTAL_SLIPS} slips named.`);
    } else if (state.phase !== PHASES.DAWN) {
      state.announced = false;
    }
    drawBoard(ctx, state);
    if (pointer.cx >= 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(247,236,214,0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pointer.cx, pointer.cy, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
  requestAnimationFrame(frame);
}

// A read of the run's state for the play test and for anyone curious: it changes
// nothing, and a still keeps its window.__shotReady flag.
window.__state = () => snapshot(state);
window.__seed = seed;

if (shot !== null) runShot(shot);
else runGame();
