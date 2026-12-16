// The game: the three sweeps, the glasshouse clock, the pointer and the keys, and the three staged
// frames behind ?shot=start|play|end. The bench is built from a seed and the frame is drawn once per
// change, so a query and a seed always give the same photograph of the same game.

import { makeRng, seedFrom } from './rng.js';
import { SETS, TOTAL_CHANGES, setFor } from './sets.js';
import { buildScene, paintScene, SCENE_W, SCENE_H } from './scene.js';
import { makePass, slipAt, nearestUnfound } from './puzzle.js';
import {
  drawBoard, scenePoint, BOARD_W, BOARD_H, PLATE_AX, PLATE_BX, PLATE_Y, PLATE_W, PLATE_H, PLATE_SCALE,
} from './frame.js';
import { foundCue, missCue, hintCue, clearCue, tickCue, overCue, unlockAudio, setMuted, isMuted } from './audio.js';

const params = new URLSearchParams(globalThis.location?.search ?? '');
const SEED = Math.max(1, Math.floor(Number(params.get('seed') ?? 1)) || 1);
const SHOT = params.get('shot');

const canvas = document.getElementById('board');
canvas.width = BOARD_W;
canvas.height = BOARD_H;
const ctx = canvas.getContext('2d');
const live = document.getElementById('live');

function makePlateCanvas() {
  const plate = document.createElement('canvas');
  plate.width = SCENE_W;
  plate.height = SCENE_H;
  return plate;
}

const app = {
  seed: SEED,
  setIndex: 0,
  set: SETS[0],
  phase: 'title',
  timeLeft: SETS[0].seconds,
  maxTime: SETS[0].seconds,
  slips: [],
  plate: null,
  plates: [makePlateCanvas(), makePlateCanvas()],
  foundCount: 0,
  remaining: SETS[0].changes,
  score: 0,
  streak: 0,
  multiplier: 1,
  hints: 3,
  hint: null,
  miss: null,
  toast: null,
  card: null,
  hoverPlate: null,
  lens: { on: false, x: SCENE_W / 2, y: SCENE_H / 2, plate: 0 },
  paused: false,
  totalSeconds: 0,
};

function say(message) {
  if (live) live.textContent = message;
}

function recount() {
  let n = 0;
  for (const slip of app.slips) if (slip.found) n += 1;
  app.foundCount = n;
  app.remaining = app.slips.length - n;
}

// ------------------------------------------------------------------ building one sweep

function buildSweep(index) {
  const set = setFor(index);
  app.setIndex = index;
  app.set = set;
  const rng = makeRng(seedFrom(SEED, set.numeral, set.name));
  const built = buildScene(set, rng);
  const pass = makePass(built, set, rng, set.changes);

  paintScene(app.plates[0].getContext('2d'), built, { byProp: new Map(), extra: [], slips: [] });
  paintScene(app.plates[1].getContext('2d'), built, pass);

  app.slips = pass.slips;
  app.plate = pass;
  app.timeLeft = set.seconds;
  app.maxTime = set.seconds;
  app.hint = null;
  app.miss = null;
  app.streak = 0;
  app.multiplier = 1;
  recount();
}

function titleCard() {
  return {
    title: 'THE TWIN GLASSHOUSE',
    lines: [
      'Two photographs of one bench, ten minutes apart. Mark what changed.',
      `${SETS[0].changes} slips on the potting bench, then ${SETS[1].changes}, then ${SETS[2].changes} on the orchid table.`,
      'A wrong click costs five seconds. A hint costs eight.',
      'Arrows move the lens, Enter marks, Tab swaps plate, H hint, N next.',
      `${TOTAL_CHANGES} slips in all — the run is a win once every bench is swept.`,
    ],
    foot: 'Click or press Enter to start sweep one',
  };
}

function startRun() {
  app.score = 0;
  app.totalSeconds = 0;
  app.hints = 3;
  app.phase = 'hunt';
  app.card = null;
  app.toast = null;
  buildSweep(0);
  say(`Sweep one, ${app.set.name}. ${app.slips.length} slips to find.`);
}

function nextSweep() {
  const next = app.setIndex + 1;
  if (next >= SETS.length) {
    finishRun();
    return;
  }
  buildSweep(next);
  app.phase = 'hunt';
  app.card = null;
  say(`Sweep ${app.set.numeral}, ${app.set.name}. ${app.slips.length} slips to find.`);
}

function finishRun() {
  app.phase = 'over';
  app.card = {
    title: 'All three benches swept',
    lines: [
      `Score ${app.score} across ${SETS.length} sweeps`,
      `Every slip on ${TOTAL_CHANGES} in all, in ${Math.round(app.totalSeconds)} s on the clock`,
      `Each sweep hid more, and the last hid ${SETS[SETS.length - 1].changes}.`,
    ],
    foot: 'Press R to sweep them again',
  };
  overCue();
  say('Run complete.');
}

// ------------------------------------------------------------------ finding a slip

function toast(text) {
  app.toast = { text, life: 2.2 };
}

function markFound(slip) {
  slip.found = true;
  app.streak += 1;
  app.multiplier = Math.min(4, 1 + Math.floor(app.streak / 3));
  const gain = 100 * app.multiplier;
  app.score += gain;
  recount();
  foundCue(app.streak);
  toast(`Slip ${app.slips.indexOf(slip) + 1} marked · +${gain}${app.multiplier > 1 ? ` ×${app.multiplier}` : ''}`);
  if (app.remaining === 0) {
    clearCue();
    if (app.setIndex + 1 >= SETS.length) {
      finishRun();
    } else {
      app.phase = 'swept';
      toast(`All ${app.slips.length} marked — press N for the ${setFor(app.setIndex + 1).name}`);
      say(`Sweep ${app.set.numeral} complete. Score ${app.score}.`);
    }
  }
}

function tryMark(boardX, boardY, plateIndex) {
  if (app.phase !== 'hunt') return;
  const plateX = plateIndex === 0 ? PLATE_AX : PLATE_BX;
  const scene = scenePoint(boardX, boardY, plateX);
  if (!scene) return;
  const slip = slipAt(app.plate, scene.x, scene.y);
  if (slip) {
    markFound(slip);
    return;
  }
  app.streak = 0;
  app.multiplier = 1;
  app.timeLeft = Math.max(0, app.timeLeft - 5);
  app.miss = { x: scene.x, y: scene.y, plate: plateIndex, life: 0.9 };
  missCue();
  toast('No slip there · 5 s off the clock');
  say('No slip there.');
}

function spendHint() {
  if (app.phase !== 'hunt' || app.hints <= 0) return;
  const near = nearestUnfound(app.plate, app.lens.x, app.lens.y);
  if (!near) return;
  app.hints -= 1;
  app.timeLeft = Math.max(1, app.timeLeft - 8);
  app.hint = { slip: near, life: 2.6 };
  app.score = Math.max(0, app.score - 40);
  hintCue();
  toast('A hint · 8 s off the clock');
}

// ------------------------------------------------------------------ the clock

function advance(seconds) {
  if (app.phase !== 'hunt') return;
  app.timeLeft -= seconds;
  app.totalSeconds += seconds;

  const before = Math.ceil(app.timeLeft + seconds);
  if (app.timeLeft <= 10 && before !== Math.ceil(app.timeLeft) && app.timeLeft > 0) tickCue();

  if (app.timeLeft <= 0) {
    app.timeLeft = 0;
    app.phase = 'over';
    app.card = {
      title: 'The light has gone',
      lines: [
        `${app.foundCount} of ${app.slips.length} slips marked on ${app.set.name}`,
        `Score ${app.score} over ${SETS.length} sweeps`,
        'The clock runs to the minute; the last slips are always the costly ones.',
      ],
      foot: 'Press R to sweep again',
    };
    overCue();
    say('Out of time.');
  }
}

// ------------------------------------------------------------------ input

function boardPoint(event) {
  const box = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - box.left) / box.width) * BOARD_W,
    y: ((event.clientY - box.top) / box.height) * BOARD_H,
  };
}

function plateUnder(point) {
  const inBands = point.y >= PLATE_Y && point.y <= PLATE_Y + PLATE_H;
  if (!inBands) return null;
  if (point.x >= PLATE_AX && point.x <= PLATE_AX + PLATE_W) return 0;
  if (point.x >= PLATE_BX && point.x <= PLATE_BX + PLATE_W) return 1;
  return null;
}

canvas.addEventListener('mousemove', (event) => {
  const point = boardPoint(event);
  app.hoverPlate = plateUnder(point);
  const plateIndex = app.hoverPlate;
  if (plateIndex !== null) {
    const plateX = plateIndex === 0 ? PLATE_AX : PLATE_BX;
    const scene = scenePoint(point.x, point.y, plateX);
    if (scene) {
      app.lens.x = scene.x;
      app.lens.y = scene.y;
      app.lens.plate = plateIndex;
    }
  }
  canvas.style.cursor = app.hoverPlate === null ? 'default' : 'crosshair';
});

canvas.addEventListener('click', (event) => {
  unlockAudio();
  const point = boardPoint(event);
  const plateIndex = plateUnder(point);
  if (plateIndex === null) {
    if (app.phase === 'title') startRun();
    else if (app.phase === 'swept') nextSweep();
    else if (app.phase === 'over') { app.phase = 'title'; app.card = titleCard(); }
    return;
  }
  app.lens.on = false;
  tryMark(point.x, point.y, plateIndex);
});

globalThis.addEventListener('keydown', (event) => {
  unlockAudio();
  const key = event.key.toLowerCase();
  if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(key)) {
    event.preventDefault();
    app.lens.on = true;
    const step = event.shiftKey ? 2 : 7;
    if (key === 'arrowleft') app.lens.x = Math.max(4, app.lens.x - step);
    if (key === 'arrowright') app.lens.x = Math.min(SCENE_W - 4, app.lens.x + step);
    if (key === 'arrowup') app.lens.y = Math.max(4, app.lens.y - step);
    if (key === 'arrowdown') app.lens.y = Math.min(SCENE_H - 4, app.lens.y + step);
    return;
  }
  if (key === 'enter' || key === ' ') {
    event.preventDefault();
    if (app.phase === 'title') startRun();
    else if (app.phase === 'swept') nextSweep();
    else if (app.phase === 'over') { app.phase = 'title'; app.card = titleCard(); }
    else if (app.phase === 'hunt') {
      const plateX = app.lens.plate === 0 ? PLATE_AX : PLATE_BX;
      tryMark(plateX + app.lens.x * PLATE_SCALE, PLATE_Y + app.lens.y * PLATE_SCALE, app.lens.plate);
    }
    return;
  }
  if (key === 'tab') {
    event.preventDefault();
    app.lens.on = true;
    app.lens.plate = app.lens.plate === 0 ? 1 : 0;
    return;
  }
  if (key === 'h') spendHint();
  if (key === 'n' && app.phase === 'swept') nextSweep();
  if (key === 'm') setMuted(!isMuted());
  if (key === 'p') app.paused = !app.paused;
  if (key === 'r') startRun();
});

// ------------------------------------------------------------------ staged frames

function shootStart() {
  buildSweep(0);
  app.phase = 'title';
  app.card = titleCard();
}

/** Four finds into sweep two: rings on both plates, three ledger slots still empty, a hint showing. */
function shootPlay() {
  startRun();
  buildSweep(1);
  app.phase = 'hunt';
  app.hints = 2;
  app.streak = 4;
  app.multiplier = 2;
  app.score = 520;
  for (const slip of app.slips.slice(0, 4)) slip.found = true;
  recount();
  app.timeLeft = app.set.seconds - 41;
  app.hint = { slip: app.slips[4], life: 1.8 };
  app.toast = { text: 'Slip 4 marked · +100 ×2', life: 2.2 };
}

/** Sweep two cleared: every slot filled, the counter at zero, the next sweep named. */
function shootEnd() {
  buildSweep(1);
  app.phase = 'swept';
  for (const slip of app.slips) slip.found = true;
  recount();
  app.score = 1480;
  app.streak = 8;
  app.multiplier = 3;
  app.hints = 1;
  app.timeLeft = app.set.seconds - 58;
  app.toast = { text: `All ${app.slips.length} marked — press N for the ${setFor(2).name}`, life: 2.4 };
}

if (SHOT && SETS) {
  if (SHOT === 'start') shootStart();
  else if (SHOT === 'play') shootPlay();
  else if (SHOT === 'end') shootEnd();
  else shootStart();
  drawBoard(ctx, app);
} else {
  // The live game: a clock that ticks, then a frame drawn once a change or a fifth of a second.
  buildSweep(0);
  app.phase = 'title';
  app.card = titleCard();

  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    if (!app.paused) {
      advance(dt);
      if (app.hint && app.hint.life > 0) app.hint.life -= dt;
      if (app.miss && app.miss.life > 0) app.miss.life -= dt;
      if (app.toast && app.toast.life > 0) app.toast.life -= dt;
    }
    drawBoard(ctx, app);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
