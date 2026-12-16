// The hunt itself: one loop, fixed 60 Hz steps, and the two sheets you click between. The board is
// rebuilt from the hunt's state every frame, so a shot scene and a played frame go through exactly
// the same drawing code.
import { BOARD, LEFT, RIGHT, SCALE, SHEET, clockText, drawBoard } from './frame.js';
import { HINTS, HINT_COST, MISS_PENALTY, CLOCK_SECONDS, buildHunt, nextSlipless, slipAt, tally } from './puzzle.js';
import { createSound } from './audio.js';
import { stageShot } from './shots.js';

const STEP = 1 / 60;
const CLOCK_TOTAL = CLOCK_SECONDS;
// The two sheets on the board, matching the frame's own layout, and the size a click is measured in.
const SHEETS = [LEFT, RIGHT];

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') || '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('board');
const live = document.getElementById('live');
const stage = document.getElementById('stage');
// The board is one fixed picture, so the page never reflows: it is scaled whole to whatever window it
// meets, and the pointer is mapped back through the same rectangle on every click.
canvas.width = BOARD.w;
canvas.height = BOARD.h;
canvas.style.width = `${BOARD.w}px`;
canvas.style.height = `${BOARD.h}px`;
function fit() {
  const scale = Math.min((window.innerWidth - 24) / BOARD.w, (window.innerHeight - 24) / BOARD.h, 1.4);
  stage.style.transform = `scale(${Math.max(0.2, scale)})`;
}
window.addEventListener('resize', fit);
fit();
const ctx = canvas.getContext('2d');
const sound = createSound();

/** A fresh hunt, set on its first print and waiting at the door. */
function freshState() {
  const hunt = buildHunt(seed);
  return {
    hunt,
    seed,
    printIndex: 0,
    status: 'intro',
    clock: CLOCK_TOTAL,
    clockTotal: CLOCK_TOTAL,
    clockText: clockText(CLOCK_TOTAL),
    prints: hunt.prints,
    hints: HINTS,
    hintsLeft: HINTS,
    hint: null,
    hintAt: 0,
    misses: [],
    ledger: [],
    found: 0,
    now: 0,
    tally: tally(hunt, 0),
  };
}

let state = freshState();

/** Say it once for a screen reader; the board says it for everyone else. */
function announce(text) {
  live.textContent = text;
}

/** The counters and the clock's words, recomputed whenever the hunt moves. */
function refresh() {
  state.tally = tally(state.hunt, state.printIndex);
  state.tally.found = state.tally.total - state.tally.left;
  state.tally.foundBefore = state.tally.found - state.tally.foundHere;
  state.clockText = clockText(state.clock);
}

/** A click on a sheet: a slip caught, or a false mark that costs seconds. */
function clickSheet(sx, sy) {
  if (state.status !== 'play') return;
  const sheet = SHEETS.find((s) => sx >= s.x && sx <= s.x + SHEET.w && sy >= s.y && sy <= s.y + SHEET.h);
  if (!sheet) return;
  // Into the plate's own units, which is what the slips' boxes are measured in.
  const px = (sx - sheet.x) / SCALE;
  const py = (sy - sheet.y) / SCALE;
  const print = state.hunt.prints[state.printIndex];
  const slip = slipAt(print, px, py);
  if (slip && !slip.found) {
    slip.found = true;
    state.ledger.push(slip.note);
    sound.caught(state.ledger.length);
    refresh();
    announce(`${slip.note}. ${state.tally.left} left.`);
    if (state.tally.leftHere === 0) {
      if (state.printIndex === state.hunt.prints.length - 1) {
        state.status = 'won';
        sound.won();
        announce('Every slip caught.');
      } else {
        state.status = 'break';
        sound.swept();
      }
    }
    return;
  }
  // A miss: the seconds go, and the sheet keeps a crossed mark where it was clicked.
  state.clock = Math.max(0, state.clock - MISS_PENALTY);
  state.misses.push({ x: px, y: py, at: state.now, side: sheet.x === SHEETS[0].x ? 'left' : 'right' });
  sound.missed();
  refresh();
  announce(`Nothing there. ${MISS_PENALTY} seconds gone.`);
  if (state.clock <= 0) {
    state.status = 'lost';
    sound.lost();
  }
}

/** A lens: it sweeps around a slip still hidden, on both sheets, for five seconds of the clock. */
function spendLens() {
  if (state.status !== 'play' || state.hintsLeft <= 0) return;
  const slip = nextSlipless(state.hunt.prints[state.printIndex]);
  if (!slip) return;
  state.hintsLeft -= 1;
  state.clock = Math.max(0, state.clock - HINT_COST);
  state.hint = slip;
  state.hintAt = state.now;
  sound.lens();
  refresh();
  announce(`A lens sweeps near a hidden slip. ${HINT_COST} seconds gone.`);
  if (state.clock <= 0) state.status = 'lost';
}

/** Advance the clock by one fixed step, and end the hunt when it runs out. */
function tick() {
  if (state.status !== 'play') return;
  state.clock -= STEP;
  if (state.clock <= 0) {
    state.clock = 0;
    state.status = 'lost';
    sound.lost();
  }
  refresh();
}

/** The scene's own time, for the fades a mark and a lens run on. */
function advance(wallClock) {
  state.now = wallClock;
}

function onDown(event) {
  const rect = canvas.getBoundingClientRect();
  const sx = ((event.clientX - rect.left) / rect.width) * BOARD.w;
  const sy = ((event.clientY - rect.top) / rect.height) * BOARD.h;
  sound.unlock();
  if (state.status === 'intro') {
    begin();
    return;
  }
  clickSheet(sx, sy);
}

function onMove(event) {
  const rect = canvas.getBoundingClientRect();
  const sx = ((event.clientX - rect.left) / rect.width) * BOARD.w;
  const sy = ((event.clientY - rect.top) / rect.height) * BOARD.h;
  const over = SHEETS.some((s) => sx >= s.x && sx <= s.x + SHEET.w && sy >= s.y && sy <= s.y + SHEET.h);
  canvas.style.cursor = state.status === 'play' && over ? 'crosshair' : 'default';
}

/** From the door (or a break) into the hunt. */
function begin() {
  state.status = 'play';
  sound.unlock();
  announce(`${clockText(state.clock)} on the clock. Find every slip on this print.`);
}

function nextPrint() {
  state.printIndex += 1;
  refresh();
  state.status = 'play';
  announce(`Print ${state.printIndex + 1}. One more slip than the last.`);
}

function restart() {
  state = freshState();
  begin();
}

function onKey(event) {
  const key = event.key.toLowerCase();
  if (key === ' ' || key === 'enter') {
    event.preventDefault();
    sound.unlock();
    if (state.status === 'intro') begin();
    else if (state.status === 'break') nextPrint();
    return;
  }
  if (key === 'h') spendLens();
  else if (key === 'r') restart();
  else if (key === 'p') {
    if (state.status === 'play') {
      state.status = 'paused';
      announce('Paused.');
    } else if (state.status === 'paused') {
      state.status = 'play';
      announce('Playing.');
    }
  }
}

// ---- the loop: fixed steps, one paint, and a scene that runs itself when a shot is asked for ----

let last = 0;
let carry = 0;
let running = true;

function frame(now) {
  if (!running) return;
  requestAnimationFrame(frame);
  const dt = last === 0 ? STEP : Math.min(0.25, (now - last) / 1000);
  last = now;
  advance(now);
  carry += dt;
  while (carry >= STEP) {
    tick();
    carry -= STEP;
  }
  drawBoard(ctx, state);
}

/** ?shot=start|play|end: stage that scene from the seed, paint it twice, and flag it for the camera. */
function runShot(name) {
  running = false;
  state = stageShot(name, seed);
  refresh();
  let painted = 0;
  function paint() {
    drawBoard(ctx, state);
    painted += 1;
    // The fades the stage left behind are drawn as finished, so the frame is the same every time.
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

canvas.addEventListener('pointerdown', onDown);
canvas.addEventListener('pointermove', onMove);
window.addEventListener('keydown', onKey);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state.status === 'play') {
    state.status = 'paused';
    announce('Paused.');
  }
});

refresh();
if (shot) runShot(shot);
else {
  announce('Twice the Attic. Click a print or press Space to begin.');
  requestAnimationFrame(frame);
}
