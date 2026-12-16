// main.js — boot, input and the clock of Second Light. The board is one canvas
// drawn at its own 1280x800 and scaled by CSS; the pointer and the keys go
// through the same session the screenshots use, so a shot is a played state.

import { createSession } from './session.js';
import { createPrintCache, drawBoard } from './hud.js';
import { hitPrint, buttonAt, sceneRect } from './layout.js';
import { stageShot } from './shots.js';
import { createAudio } from './audio.js';
import { TOTAL_SLIPS, PLATES } from './content.js';

const canvas = document.getElementById('plate');
const ctx = canvas.getContext('2d');
const sayEl = document.getElementById('say');
const params = new URLSearchParams(location.search);
const seed = Number.parseInt(params.get('seed') || '1', 10) || 1;
const shot = params.get('shot');

const audio = createAudio();

const session = createSession({
  bell: (streak) => audio.bell(streak),
  knock: () => audio.knock(),
  flick: () => audio.flick(),
  chime: () => audio.chime(),
  fall: () => audio.fall(),
  say: (text) => {
    if (sayEl) sayEl.textContent = text;
  },
});

const prints = createPrintCache();
let clock = 0;

function boardPoint(event) {
  const box = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - box.left) / box.width) * canvas.width,
    y: ((event.clientY - box.top) / box.height) * canvas.height,
  };
}

function handleClick(point) {
  audio.open();
  if (shot) return;
  if (session.state.phase === 'title') {
    session.begin();
    return;
  }
  if (session.state.phase === 'won' || session.state.phase === 'dawn') return;
  const button = buttonAt(point.x, point.y);
  if (button === 'hint') {
    session.hint();
    return;
  }
  if (button === 'blink') {
    session.blink();
    return;
  }
  const hit = hitPrint(point.x, point.y);
  if (!hit) return;
  session.click(hit.x, hit.y, hit.side);
}

canvas.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  canvas.focus();
  handleClick(boardPoint(event));
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if ([' ', 'h', 'b', 'n', 'p', 'r', 'arrowright'].includes(key)) event.preventDefault();
  audio.open();
  if (shot) return;
  const { state } = session;
  if (key === 'r') {
    session.restart();
    return;
  }
  if (key === 'p') {
    session.toggleHold();
    return;
  }
  if (state.phase === 'title') {
    if (key === ' ' || key === 'enter') session.begin();
    return;
  }
  if (state.phase !== 'hunt') return;
  if (key === 'h') session.hint();
  else if (key === 'b') session.blink();
  else if (key === 'n' || key === 'arrowright') session.nextPlate();
});

// The test harness and the CDP play-through read this: a plain object of the
// run's numbers and of what every unmarked slip is called.
window.__state = () => {
  const { state } = session;
  return {
    phase: state.phase,
    plate: state.plateIndex,
    plateRoman: PLATES[state.plateIndex].numeral,
    found: state.found.map((keys) => keys.slice()),
    slipsLeft: session.unfound().length,
    named: state.named,
    total: TOTAL_SLIPS,
    score: state.score,
    streak: state.streak,
    secondsLeft: state.secondsLeft,
    held: state.held,
    hintsLeft: state.hintsLeft,
    blinksUsed: state.blinksUsed,
    cleared: state.cleared.slice(),
    casebook: state.casebook.map((entry) => `${entry.number}. ${entry.name}`),
    unfound: session.unfound().map((slip) => ({ key: slip.key, name: slip.name, x: slip.x, y: slip.y, r: slip.r })),
    scene: { side: 1, rect: sceneRect(1) },
  };
};
window.__session = session;
window.__shot = shot || null;

// A shot is staged once, before the first frame, and then left exactly as the
// rules left it: the loop only moves the clock the marks pulse on.
if (shot && stageShot(shot, session, 0)) clock = session.state.time;

let last = performance.now();
let carry = 0;
const STEP = 1 / 60;

function frame(now) {
  const dt = Math.min(0.25, Math.max(0, (now - last) / 1000));
  last = now;
  carry += dt;
  while (carry >= STEP) {
    clock += STEP;
    if (!shot) session.update(STEP);
    carry -= STEP;
  }
  drawBoard(ctx, session, clock, prints);
  requestAnimationFrame(frame);
}

drawBoard(ctx, session, clock, prints);
requestAnimationFrame(frame);
void seed;
