// main.js — the night's state, the clock, the input and the loop.
//
// One watch is one pair of looks: the keeper's first sight of the headland, and a second sight
// forty minutes later. Prove every slip in a watch to move on; prove all fifteen to keep the
// night. The lamp is the clock and it is drawn into the picture, so a slow hunt goes dark.

import { drawBoard, BOARD, PANEL } from './frame.js';
import { deal, viewsFor, slipAt, hintSlip } from './puzzle.js';
import { WATCHES, CARRY } from './content.js';
import { BASE } from './painter.js';
import * as sound from './audio.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const said = document.getElementById('said');
const HINTS_A_NIGHT = 3;

/** Scales the 1280x800 board to whatever window it is given. A staged frame is never scaled:
 *  it is photographed at the board's own size, so no resampling can blur the two looks apart. */
function fit() {
  const scale = shotMode ? 1 : Math.min(window.innerWidth / BOARD.w, (window.innerHeight - 6) / BOARD.h, 1.4);
  document.getElementById('stage').style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fit);

function seedFromLocation() {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  const raw = Number(params.get('seed'));
  return { shot, seed: Number.isFinite(raw) && raw > 0 ? raw : 1 };
}

const { shot, seed } = seedFromLocation();
const shotMode = Boolean(shot);

/** A fresh night from a seed: three watches, fifteen slips, one lamp full of oil. */
function freshNight(seed) {
  const night = deal(seed);
  const number = {};
  let n = 1;
  for (const slips of night.watches) {
    for (const slip of slips) number[slip.id] = n++;
  }
  return {
    seed,
    night,
    number,
    watchIndex: 0,
    watchSlips: night.watches[0],
    watchLeft: WATCHES[0].seconds,
    found: new Set(),
    log: [],
    hintsLeft: HINTS_A_NIGHT,
    hint: null,
    hintLeft: 0,
    lens: null,
    pointer: null,
    misses: 0,
    hintCount: 0,
    missFlash: 0,
    missX: 0,
    missY: 0,
    won: false,
    lost: false,
    ended: false,
    elapsed: 0,
    elapsedNote: '0:00',
    views: viewsFor(night.watches[0]),
  };
}

const watchOf = (s) => WATCHES[s.watchIndex];
const lampOf = (s) => Math.max(0, Math.min(1, s.watchLeft / watchOf(s).seconds));

let state = freshNight(1);

/** Rebuilds the two views for the running watch, so a proved slip stops differing. */
function relight(s) {
  s.views = viewsFor(s.watchSlips);
}

/** Writes one proved slip into the log, newest first, with the number it will wear. */
function logFind(s, slip) {
  s.log.unshift({ n: s.number[slip.id], story: slip.story });
  s.log = s.log.slice(0, 3);
}

/** Moves the night on when a watch is settled, or ends it when the last one is. */
function settleWatch(s) {
  if (s.watchSlips.some((slip) => !s.found.has(slip.id))) return;
  s.hint = null;
  s.hintLeft = 0;
  if (s.watchIndex === WATCHES.length - 1) {
    s.won = true;
    s.ended = true;
    const secs = Math.round(s.elapsed);
    s.elapsedNote = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    sound.chime(muted, true);
    said.textContent = `All ${s.night.total} slips proved in ${s.elapsedNote}. Press R for another night.`;
    return;
  }
  // What is left of this watch's oil is carried over, up to the cap the night allows.
  const carried = Math.min(CARRY, Math.max(0, s.watchLeft));
  s.watchIndex += 1;
  s.watchSlips = s.night.watches[s.watchIndex];
  s.watchLeft = watchOf(s).seconds + carried;
  s.hint = null;
  s.hintLeft = 0;
  relight(s);
  sound.bell(muted);
  said.textContent = `Watch ${watchOf(s).roman}: ${s.watchSlips.length} slips, ${Math.round(s.watchLeft)} seconds of oil.`;
}

/** The point in base units a client point names, and which look it landed on. */
function pickAt(clientX, clientY) {
  const box = canvas.getBoundingClientRect();
  const sx = ((clientX - box.left) / box.width) * BOARD.w;
  const sy = ((clientY - box.top) / box.height) * BOARD.h;
  for (const [look, x0] of [
    [0, PANEL.x0],
    [1, PANEL.x1],
  ]) {
    if (sx >= x0 && sx <= x0 + PANEL.w && sy >= PANEL.y && sy <= PANEL.y + PANEL.h) {
      return {
        look,
        px: ((sx - x0) / PANEL.w) * BASE.w,
        py: ((sy - PANEL.y) / PANEL.h) * BASE.h,
        screenX: sx,
        screenY: sy,
      };
    }
  }
  return null;
}

canvas.addEventListener('pointermove', (event) => {
  state.pointer = pickAt(event.clientX, event.clientY);
});

canvas.addEventListener('pointerdown', (event) => {
  if (state.ended) return;
  sound.wake(muted);
  const hit = pickAt(event.clientX, event.clientY);
  if (!hit) return;
  state.pointer = hit;
  const slip = slipAt(state.watchSlips, state.found, hit.px, hit.py, hit.look);
  if (!slip) {
    state.misses += 1;
    state.missFlash = 1;
    state.missX = hit.screenX;
    state.missY = hit.screenY;
    sound.miss(muted);
    return;
  }
  state.found.add(slip.id);
  logFind(state, slip);
  // A find gives back a little oil: the hunt rewards attention, not just speed.
  state.watchLeft = Math.min(watchOf(state).seconds, state.watchLeft + 1.2);
  if (state.hint && state.hint.id === slip.id) state.hint = null;
  relight(state);
  sound.proved(muted);
  said.textContent = `${slip.story}. ${state.found.size} of ${state.night.total} proved tonight.`;
  settleWatch(state);
});

const keys = new Set();
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'g') keys.add('g');
  else if (key === 'r') {
    state = freshNight(state.seed);
    relight(state);
    sound.bell(muted);
    return;
  } else if (key === 'm') {
    muted = !muted;
    return;
  } else if (key === 'h' && !state.ended) {
    if (state.hintsLeft <= 0) return;
    const slip = hintSlip(state.watchSlips, state.found);
    if (!slip) return;
    state.hintsLeft -= 1;
    state.hintCount += 1;
    state.hint = slip;
    state.hintLeft = 12;
    sound.hint(muted);
    return;
  } else if (key >= '1' && key <= String(WATCHES.length) && !state.ended) {
    // A player may look back at any watch already reached.
    const index = Number(key) - 1;
    if (index <= state.watchIndex) {
      state.watchIndex = index;
      state.watchSlips = state.night.watches[index];
      state.watchLeft = watchOf(state).seconds;
      state.hint = null;
      relight(state);
    }
  }
  if (['1', '2', '3', 'h', 'r'].includes(key)) event.preventDefault();
});
window.addEventListener('keyup', (event) => {
  if (event.key.toLowerCase() === 'g') keys.delete('g');
});

/** Shows the lens over the place in the art the pointer names, on both looks at once. */
function lensFromKeys() {
  if (!keys.has('g') || !state.pointer) return null;
  return { bx: state.pointer.px / BASE.w, by: state.pointer.py / BASE.h };
}

let muted = false;
let running = true;
let last = performance.now();

function step(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (running && !state.ended) {
    state.elapsed += dt;
    state.watchLeft -= dt;
    if (state.hintLeft > 0) {
      state.hintLeft -= dt;
      if (state.hintLeft <= 0) state.hint = null;
    }
    if (state.watchLeft <= 0) {
      state.watchLeft = 0;
      state.lost = true;
      state.ended = true;
      state.lostWith = state.watchSlips.filter((slip) => !state.found.has(slip.id)).length;
      sound.fail(muted);
      said.textContent = `The lamp went out with ${state.lostWith} slips still hiding. Press R for another night.`;
    }
  }
  if (state.missFlash > 0) state.missFlash = Math.max(0, state.missFlash - dt * 1.6);
  state.lens = lensFromKeys();
  drawBoard(ctx, state);
  requestAnimationFrame(step);
}

// The three staged frames: this game's own pages, each a real state of the rules.
function stage(shot, seed) {
  const s = freshNight(seed);
  const all = s.night.watches.flat();
  if (shot === 'play') {
    s.watchIndex = 2;
    s.watchSlips = s.night.watches[2];
    for (const slip of [...s.night.watches[0], ...s.night.watches[1]]) s.found.add(slip.id);
    for (const slip of s.watchSlips.slice(0, 3)) {
      s.found.add(slip.id);
      s.log.unshift({ n: s.number[slip.id], story: slip.story });
    }
    s.log = s.log.slice(0, 2);
    s.watchLeft = WATCHES[2].seconds * 0.55;
    s.hintsLeft = 2;
    s.hintCount = 1;
    // The last watch, three slips of six proved: three rings on both looks, three still hiding and
    // the counter reading 3 of 6. This is the night at its fullest, so it is the cover.
    // The hint rings the middle unfound slip, so the help is visible in the still.
    s.hint = s.watchSlips[4] || null;
    s.hintLeft = 12;
    // The lens stands open over the empty water below the horizon in both looks, so the tool is in
    // the photograph without either magnifying a difference or hiding one.
    s.lens = { bx: 0.47, by: 0.37 };
    s.elapsed = 78;
    s.misses = 1;
    relight(s);
    return s;
  }
  if (shot === 'end') {
    s.watchIndex = 2;
    s.watchSlips = s.night.watches[2];
    for (const slip of all) s.found.add(slip.id);
    s.log = s.watchSlips
      .slice()
      .reverse()
      .slice(0, 3)
      .map((slip) => ({ n: s.number[slip.id], story: slip.story }));
    s.watchLeft = WATCHES[2].seconds * 0.4;
    s.hintsLeft = 1;
    s.hintCount = 2;
    s.won = true;
    s.ended = true;
    s.elapsed = 96;
    s.elapsedNote = '1:36';
    s.misses = 3;
    relight(s);
    return s;
  }
  // 'start': the first look, nothing proved, the lamp full.
  s.watchLeft = WATCHES[0].seconds * 0.96;
  s.elapsed = 3;
  relight(s);
  return s;
}

if (shot) {
  state = stage(shot, seed);
  running = false;
  drawBoard(ctx, state);
  // Keep the staged frame painted, so a resize or a repaint still shows it.
  setInterval(() => drawBoard(ctx, state), 400);
} else {
  requestAnimationFrame(step);
}

fit();
document.body.dataset.ready = '1';

// A seam for the maker's own play test: the running night, and a way to name a panel point, so a
// headless browser can click the same place the player would and read back what the rules did.
window.keeper = {
  night: () => state,
  watch: () => watchOf(state),
  left: () => state.watchSlips.filter((slip) => !state.found.has(slip.id)).map((slip) => slip.prop),
  at: (clientX, clientY) => pickAt(clientX, clientY),
};
