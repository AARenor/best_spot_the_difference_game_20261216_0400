// The program: it reads the seed and the shot from the URL, builds one hunt, runs a fixed-step
// clock, turns clicks and keys into finds and misses, and paints every frame through drawBoard.
// Screens, sound and the live region all follow the same state object, so the board and what a
// screen reader hears never disagree.
import {
  BOARD,
  LEFT,
  RIGHT,
  SCALE,
  SHEET,
  clockText,
  drawBoard,
} from './frame.js';
import {
  CLOCK_SECONDS,
  HINTS,
  HINT_COST,
  MISS_PENALTY,
  buildHunt,
  nextSlipless,
  slipAt,
  tally,
} from './puzzle.js';
import { createSound } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('board');
const stage = document.getElementById('stage');
const live = document.getElementById('live');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seedArg = params.get('seed');
const seed = seedArg !== null && seedArg.trim() !== ''
  ? (Number(seedArg) >>> 0)
  : (Math.floor(Math.random() * 4294967296) >>> 0);
const shot = params.get('shot');

/** The hunt at its door: print 0, the full clock, three lenses and nothing marked yet. */
function freshState() {
  const hunt = buildHunt(seed);
  const counts = tally(hunt, 0);
  counts.found = counts.total - counts.left;
  counts.foundBefore = counts.found - counts.foundHere;
  return {
    hunt,
    seed,
    printIndex: 0,
    status: 'intro',
    clock: CLOCK_SECONDS,
    clockTotal: CLOCK_SECONDS,
    clockText: clockText(CLOCK_SECONDS),
    prints: hunt.prints,
    hints: HINTS,
    hintsLeft: HINTS,
    hint: null,
    hintAt: 0,
    misses: [],
    ledger: [],
    found: 0,
    now: 0,
    tally: counts,
  };
}

let state = freshState();
const sound = createSound();
const warned = new Set();

/** The board is fixed; the stage around it is scaled whole so both prints fit any window. */
function fitStage() {
  const fit = Math.min(window.innerWidth / BOARD.w, window.innerHeight / BOARD.h);
  const k = Math.max(0.2, Math.min(1.4, fit));
  stage.style.transform = `scale(${k})`;
}

/** What a screen reader hears: the latest line replaces the last, politely. */
function say(text) {
  live.textContent = text;
}

/** Recount the hunt after a find, a print change or a restart. */
function refreshTally() {
  const counts = tally(state.hunt, state.printIndex);
  counts.found = counts.total - counts.left;
  counts.foundBefore = counts.found - counts.foundHere;
  state.tally = counts;
  state.found = counts.foundHere;
}

function begin() {
  state.status = 'play';
  state.now = 0;
  state.hint = null;
  warned.clear();
  say(`The hunt begins. ${state.clockText} on the clock.`);
}

function lose() {
  state.clock = 0;
  state.clockText = clockText(0);
  state.status = 'lost';
  sound.lost();
  const caught = state.tally.total - state.tally.left;
  say(`The light went out. ${caught} of ${state.tally.total} slips caught.`);
}

function nextPrint() {
  state.printIndex += 1;
  state.status = 'play';
  state.hint = null;
  warned.clear();
  refreshTally();
  say(`Print ${state.printIndex + 1}, ${state.prints[state.printIndex].name}. ${state.clockText} left on the clock.`);
}

function togglePause() {
  if (state.status === 'play') {
    state.status = 'paused';
    say('Paused.');
  } else if (state.status === 'paused') {
    state.status = 'play';
    say('The hunt carries on.');
  }
}

/** A reprint from the same plates: a new count of the same slips, a full clock. */
function reprint() {
  sound.unlock();
  state = freshState();
  state.status = 'play';
  warned.clear();
  say('Reprinted from the same plates. The clock is full again.');
}

/** One lens on the current print, at the price of five seconds. */
function spendLens() {
  if (state.status !== 'play') return;
  if (state.hintsLeft <= 0) {
    say('No lenses left.');
    return;
  }
  const slip = nextSlipless(state.prints[state.printIndex]);
  if (!slip) {
    say('Nothing left hiding on this print.');
    return;
  }
  state.hintsLeft -= 1;
  state.hint = slip;
  state.hintAt = state.now;
  state.clock = Math.max(0, state.clock - HINT_COST);
  state.clockText = clockText(state.clock);
  sound.lens();
  if (state.clock <= 0) lose();
  else say(`A lens sweeps the print; ${HINT_COST} seconds gone, ${state.clockText} left.`);
}

/** A false mark on the sheet that was clicked, at the price of three seconds. */
function miss(x, y, side) {
  state.misses.push({ x, y, at: state.now, side });
  state.clock = Math.max(0, state.clock - MISS_PENALTY);
  state.clockText = clockText(state.clock);
  sound.missed();
  if (state.clock <= 0) lose();
  else say(`Nothing there. ${MISS_PENALTY} seconds gone; ${state.clockText} left.`);
}

/** The sheet a board point lands on, with its corner, or null for the margins. */
function sheetAt(x, y) {
  if (x >= LEFT.x && x <= LEFT.x + SHEET.w && y >= LEFT.y && y <= LEFT.y + SHEET.h) {
    return { side: 'left', corner: LEFT };
  }
  if (x >= RIGHT.x && x <= RIGHT.x + SHEET.w && y >= RIGHT.y && y <= RIGHT.y + SHEET.h) {
    return { side: 'right', corner: RIGHT };
  }
  return null;
}

function catchSlip(slip) {
  slip.found = true;
  state.ledger.push(slip.note);
  state.hint = null;
  refreshTally();
  sound.caught(state.tally.foundHere);
  if (state.tally.leftHere === 0) {
    if (state.printIndex >= state.prints.length - 1) {
      state.status = 'won';
      sound.won();
      const falseMarks = state.misses.length;
      const word = falseMarks === 1 ? 'false mark' : 'false marks';
      say(`Every slip caught: ${state.tally.total} in all, ${state.clockText} on the clock, ${falseMarks} ${word}.`);
    } else {
      state.status = 'break';
      sound.swept();
      say(`Print swept. ${state.clockText} left on the clock. Press Space for the next print.`);
    }
    return;
  }
  say(`Caught: ${slip.note}. ${state.tally.leftHere} left on this print.`);
}

function onPointer(event) {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const x = (event.clientX - rect.left) * (BOARD.w / rect.width);
  const y = (event.clientY - rect.top) * (BOARD.h / rect.height);
  if (x < 0 || y < 0 || x > BOARD.w || y > BOARD.h) return;
  sound.unlock();

  if (state.status === 'intro') {
    begin();
    return;
  }
  if (state.status === 'paused') {
    togglePause();
    return;
  }
  if (state.status !== 'play') return;

  const hit = sheetAt(x, y);
  if (!hit) return;
  const px = (x - hit.corner.x) / SCALE;
  const py = (y - hit.corner.y) / SCALE;
  const slip = slipAt(state.prints[state.printIndex], px, py);
  if (slip) {
    if (!slip.found) catchSlip(slip);
    return;
  }
  miss(px, py, hit.side);
}

function advance() {
  if (state.status === 'intro') begin();
  else if (state.status === 'break') nextPrint();
  else if (state.status === 'paused') togglePause();
  else if (state.status === 'won' || state.status === 'lost') reprint();
}

function onKey(event) {
  if (event.repeat) {
    if (event.key === ' ' || event.key === 'Spacebar') event.preventDefault();
    return;
  }
  const key = event.key;
  if (key === ' ' || key === 'Spacebar' || key === 'Space' || key === 'Enter') {
    if (key === ' ' || key === 'Spacebar' || key === 'Space') event.preventDefault();
    sound.unlock();
    advance();
    return;
  }
  const lower = key.length === 1 ? key.toLowerCase() : key;
  sound.unlock();
  if (lower === 'h') spendLens();
  else if (lower === 'r') reprint();
  else if (lower === 'p') togglePause();
}

/** One fixed step of the world: the clock runs only while the hunt is in play, and a pause freezes
 *  everything the frame animates, so no ring, mark or lens ages behind the pause card. */
function step(dt) {
  if (state.status !== 'paused') state.now += dt * 1000;
  if (state.status === 'play') {
    state.clock -= dt;
    if (state.clock <= 0) {
      state.clock = 0;
      state.clockText = clockText(0);
      state.status = 'lost';
      sound.lost();
      const caught = state.tally.total - state.tally.left;
      say(`The light went out. ${caught} of ${state.tally.total} slips caught.`);
    } else {
      state.clockText = clockText(state.clock);
      if (state.clock <= 30 && !warned.has(30)) {
        warned.add(30);
        say(`Half a minute left: ${state.clockText} on the clock.`);
      } else if (state.clock <= 10 && !warned.has(10)) {
        warned.add(10);
        say(`The light is going: ${state.clockText} left.`);
      }
    }
  }
  if (state.hint && state.now - state.hintAt > 1400) state.hint = null;
}

const STEP = 1 / 60;
let last = 0;
let acc = 0;

function tick(nowMs) {
  if (!last) last = nowMs;
  let dt = (nowMs - last) / 1000;
  last = nowMs;
  if (dt > 0.25) dt = 0.25;
  acc += dt;
  while (acc >= STEP) {
    step(STEP);
    acc -= STEP;
  }
  drawBoard(ctx, state);
  window.requestAnimationFrame(tick);
}

canvas.width = BOARD.w;
canvas.height = BOARD.h;
fitStage();

window.addEventListener('resize', fitStage);

if (shot) {
  // A screenshot: the state is staged, painted on two successive frames, then held still so the
  // same shot and seed always give the very same frame. Input stays off so nothing can disturb it.
  state = stageShot(shot, seed);
  window.requestAnimationFrame(() => {
    drawBoard(ctx, state);
    window.requestAnimationFrame(() => {
      drawBoard(ctx, state);
      window.__shotReady = true;
    });
  });
} else {
  window.addEventListener('pointerdown', onPointer);
  window.addEventListener('keydown', onKey);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.status === 'play') {
      state.status = 'paused';
      say('Paused while the tab is hidden.');
    }
  });
  say('Twice the Attic. Two prints of one attic: spot every difference. Click a print or press Space to begin.');
  window.requestAnimationFrame(tick);
}
