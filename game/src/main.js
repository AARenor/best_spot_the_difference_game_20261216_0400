// main.js -- the loop, the clock, the input and the DOM. The world advances in real seconds; the
// frame only paints what the state holds. Four screens: the door, a hunt, a pause and a result.
//
// ?seed=N fixes the hunt. ?shot=start|play|end|early (with &seed=N) stages that frame instead of
// running, paints it twice and sets window.__shotReady for a screenshot.
import { BOARD, LEFT, RIGHT, SHEET, drawBoard } from './frame.js';
import { createAudio } from './audio.js';
import {
  CLOCK_SECONDS,
  HINT_COST,
  HINTS,
  MISS_PENALTY,
  SITTING_BONUS,
  buildHunt,
  nextSlipless,
  slipAt,
  tally,
} from './puzzle.js';
import { stageShot } from './shots.js';

const STEP = 1 / 60;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const audio = createAudio();

/** The board is drawn at its own size and fitted to the window once a frame: it shrinks to fit a
 *  small window and never grows past its own 1280x764, so the painted frame is the same everywhere. */
function fit() {
  const scale = Math.min(1, window.innerWidth / BOARD.w, window.innerHeight / BOARD.h);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(BOARD.w * scale * dpr);
  canvas.height = Math.round(BOARD.h * scale * dpr);
  canvas.style.width = `${Math.round(BOARD.w * scale)}px`;
  canvas.style.height = `${Math.round(BOARD.h * scale)}px`;
  ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
}

/** A point in client coordinates as a point on the board. */
function toBoard(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * BOARD.w,
    y: ((event.clientY - rect.top) / rect.height) * BOARD.h,
  };
}

/** Which print a board point falls on, and where it is inside that print. */
function onSheet(point) {
  const inside = (corner) =>
    point.x >= corner.x && point.x <= corner.x + SHEET.w && point.y >= corner.y && point.y <= corner.y + SHEET.h;
  if (inside(LEFT)) return { side: 'left', x: point.x - LEFT.x, y: point.y - LEFT.y };
  if (inside(RIGHT)) return { side: 'right', x: point.x - RIGHT.x, y: point.y - RIGHT.y };
  return null;
}

/** A whole game: one hunt, its clock and the marks it has taken. */
function newGame() {
  const hunt = buildHunt(seed);
  hunt.prints = hunt.sittings.map((s, i) => ({ seed: seed + i * 977, sitting: i }));
  return {
    hunt,
    seed,
    status: 'intro',
    sittingIndex: 0,
    clock: CLOCK_SECONDS,
    spent: 0,
    hintsLeft: HINTS,
    hint: null,
    hintAt: 0,
    misses: [],
    ledger: [],
    foundAt: new Map(),
    now: 0,
    bonus: SITTING_BONUS,
    cursor: { x: 260, y: 210, onRight: true },
    flash: 0,
  };
}

const game = newGame();

/** The state object the frame reads: the game plus a fresh tally for the sitting in play. */
function frameState(now) {
  const sitting = game.hunt.sittings[game.sittingIndex];
  return {
    status: game.status,
    sittingIndex: game.sittingIndex,
    sitting,
    sittings: game.hunt.sittings,
    prints: game.hunt.prints,
    clock: game.clock,
    clockTotal: CLOCK_SECONDS,
    hints: HINTS,
    hintsLeft: game.hintsLeft,
    hint: game.hint,
    hintAt: game.hintAt,
    misses: game.misses,
    ledger: game.ledger,
    tally: tally(game.hunt, game.sittingIndex),
    foundAt: game.foundAt,
    cursor: game.status === 'play' ? game.cursor : null,
    now,
    spent: game.spent,
    bonus: game.bonus,
  };
}

function say(text) {
  status.textContent = text;
}

/** Move on from a cleared print, or finish the day when the last one is cleared. */
function afterSitting() {
  const total = tally(game.hunt, game.sittingIndex).total;
  if (game.sittingIndex >= game.hunt.sittings.length - 1) {
    game.status = 'won';
    audio.clear();
    say(`Every print matches again: all ${total} slips found.`);
    return;
  }
  game.status = 'break';
  const before = game.clock;
  game.clock = Math.min(CLOCK_SECONDS, game.clock + SITTING_BONUS);
  game.bonus = Math.max(0, Math.round(game.clock - before));
  game.hint = null;
  audio.clear();
  say(`Sitting cleared. ${game.bonus} seconds added. Press Enter for the next sitting.`);
}

/** Mark a slip found at a board point; returns what happened. */
function tryMark(x, y) {
  const sitting = game.hunt.sittings[game.sittingIndex];
  const slip = slipAt(sitting, x, y);
  if (!slip) {
    game.misses.push({ x, y, at: game.now });
    game.clock = Math.max(0, game.clock - MISS_PENALTY);
    audio.miss();
    say(`Nothing there. ${MISS_PENALTY} seconds gone.`);
    return;
  }
  slip.found = true;
  game.foundAt.set(slip, game.now);
  game.ledger.push({ n: game.ledger.length + 1, note: slip.note });
  game.hint = null;
  game.misses = [];
  audio.find(tally(game.hunt, game.sittingIndex).leftHere === 0);
  say(`Found: ${slip.note}.`);
  if (tally(game.hunt, game.sittingIndex).leftHere === 0) afterSitting();
}

/** Spend a lens on the first slip still hiding: it costs time and shows for a moment. */
function useHint() {
  if (game.status !== 'play' || game.hintsLeft <= 0) return;
  const sitting = game.hunt.sittings[game.sittingIndex];
  const slip = nextSlipless(sitting);
  if (!slip) return;
  game.hintsLeft -= 1;
  game.clock = Math.max(0, game.clock - HINT_COST);
  game.hint = slip;
  game.hintAt = game.now;
  game.cursor = { x: slip.x, y: slip.y, onRight: true };
  audio.lens();
  say(`The lens found one: ${HINT_COST} seconds gone.`);
}

/** The keyboard crosshair, moved by the arrows; it can be nudged onto either print. */
function moveCursor(dx, dy) {
  const c = game.cursor;
  c.x = Math.max(12, Math.min(508, c.x + dx));
  c.y = Math.max(14, Math.min(456, c.y + dy));
}

/** A click or a tap on either print. */
function markAt(point) {
  const hit = onSheet(point);
  if (!hit) return;
  tryMark(hit.x, hit.y);
  if (hit.side === 'right') game.cursor = { x: hit.x, y: hit.y, onRight: true };
  else game.cursor = { x: hit.x, y: hit.y, onRight: false };
}

canvas.addEventListener('pointerdown', (event) => {
  audio.wake();
  if (game.status === 'intro') {
    begin();
    return;
  }
  if (game.status !== 'play') return;
  markAt(toBoard(event));
});

canvas.addEventListener('pointermove', (event) => {
  if (game.status !== 'play') return;
  const hit = onSheet(toBoard(event));
  if (hit) game.cursor = { x: hit.x, y: hit.y, onRight: hit.side === 'right' };
});

function begin() {
  game.status = 'play';
  game.clock = CLOCK_SECONDS;
  audio.wake();
  say('Find every difference between the two prints.');
}

function restart() {
  const fresh = newGame();
  for (const key of Object.keys(fresh)) game[key] = fresh[key];
  game.status = 'play';
  audio.wake();
  say('A new day at the cafe.');
}

window.addEventListener('keydown', (event) => {
  const key = event.key;
  if (key === 'Enter') {
    if (game.status === 'intro') begin();
    else if (game.status === 'break') {
      game.sittingIndex += 1;
      game.status = 'play';
      say(`Sitting ${game.sittingIndex + 1}.`);
    }
    else if (game.status === 'won' || game.status === 'lost') restart();
    else if (game.status === 'play') tryMark(game.cursor.x, game.cursor.y);
    event.preventDefault();
    return;
  }
  if (key === 'r' || key === 'R') {
    if (game.status === 'won' || game.status === 'lost') restart();
    else {
      game.hint = null;
      game.hintAt = 0;
      say('Print again from seed ' + seed + '.');
    }
    return;
  }
  if (key === 'p' || key === 'P' || key === 'Escape') {
    if (game.status === 'play') game.status = 'paused';
    else if (game.status === 'paused') game.status = 'play';
    return;
  }
  if (key === 'h' || key === 'H') {
    useHint();
    return;
  }
  if (key === 'Tab') {
    game.cursor.onRight = !game.cursor.onRight;
    event.preventDefault();
    return;
  }
  const step = event.shiftKey ? 2 : 7;
  if (key === 'ArrowLeft') moveCursor(-step, 0);
  else if (key === 'ArrowRight') moveCursor(step, 0);
  else if (key === 'ArrowUp') moveCursor(0, -step);
  else if (key === 'ArrowDown') moveCursor(0, step);
  else return;
  event.preventDefault();
});

window.addEventListener('resize', fit);

/** Advance the clock and the fades by the seconds that really passed. */
function advance(dt) {
  game.now += dt * 1000;
  game.misses = game.misses.filter((m) => game.now - m.at < 1100);
  if (game.hint && game.now - game.hintAt > 1600) game.hint = null;
  if (game.status !== 'play') return;
  game.clock -= dt;
  game.spent += dt;
  if (game.clock <= 0) {
    game.clock = 0;
    game.status = 'lost';
    audio.fade();
    say('The light went out. Press R to try another day.');
  }
}

/** The staged frames the camera asks for: paint twice, then say the frame is ready. */
function runShot(name) {
  fit();
  const state = stageShot(name, seed);
  let painted = 0;
  function paint() {
    drawBoard(ctx, state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  fit();
  let last = performance.now();
  let acc = 0;
  function tick(now) {
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= STEP) {
      advance(STEP);
      acc -= STEP;
    }
    drawBoard(ctx, frameState(performance.now()));
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

if (shot) runShot(shot);
else runGame();
