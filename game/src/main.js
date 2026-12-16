// The controller for The Twin Glasshouse: it builds each sweep from the seed, paints the two
// photographs, and turns clicks, keys and the draining clock into a run. frame.js paints `app`.

import { makeRng, seedFrom } from './rng.js';
import { SETS, setFor } from './sets.js';
import { SCENE_W, SCENE_H, buildScene, paintScene } from './scene.js';
import { KINDS, makePass, slipAt, nearestUnfound } from './puzzle.js';
import { BOARD_W, BOARD_H, PLATE_AX, PLATE_BX, scenePoint, clockText, drawBoard } from './frame.js';
import { unlockAudio, setMuted, isMuted, foundCue, missCue, hintCue, clearCue, tickCue, overCue } from './audio.js';

const HINT_SECONDS = 8;
const HINT_POINTS = 40;
const WRONG_SECONDS = 5;
const HINTS_PER_RUN = 3;
const HINT_LIFE = 2.6;
const MISS_LIFE = 0.55;
const TOAST_LIFE = 3.4;
const SWEPT_TOAST_LIFE = 8;
const LENS_STEP = 14;
const LENS_FINE = 4;

const params = new URLSearchParams(window.location.search);
const askedSeed = Number.parseInt(params.get('seed') ?? '', 10);
const SEED = Number.isSafeInteger(askedSeed) && askedSeed > 0 ? askedSeed : 1;
const STAGED = params.has('shot');
const shot = params.get('shot');

const canvas = document.querySelector('#board');
const live = document.querySelector('#live');
if (!canvas || typeof canvas.getContext !== 'function') {
  throw new Error('The Twin Glasshouse: the page has no #board canvas');
}
canvas.width = BOARD_W;
canvas.height = BOARD_H;
const ctx = canvas.getContext('2d');

function sceneCanvas() {
  const plate = document.createElement('canvas');
  plate.width = SCENE_W;
  plate.height = SCENE_H;
  return plate;
}

const plates = [sceneCanvas(), sceneCanvas()];
const EMPTY_PLATE = { byProp: new Map(), extra: [], slips: [] };
const EYE = { x: SCENE_W / 2, y: Math.round(SCENE_H * 0.6) };

const app = {
  seed: SEED, setIndex: 0, set: SETS[0], phase: 'title',
  timeLeft: SETS[0].seconds, maxTime: SETS[0].seconds,
  totalSeconds: SETS.reduce((sum, set) => sum + set.seconds, 0),
  slips: [], plate: null, plates,
  foundCount: 0, remaining: 0, score: 0, streak: 0, multiplier: 1,
  hints: HINTS_PER_RUN, hint: null, miss: null, toast: null, card: null,
  hoverPlate: null, pointer: null, paused: false,
  lens: { on: false, x: EYE.x, y: EYE.y, plate: 0 },
};

// Four short lines so the card's shrink rule leaves them all at one size. Measured in DejaVu Sans,
// the widest face present on a bare Linux box and the one the SANS stack resolves to: the longest is
// 92.1% of the 476px band at 18px, and still fits at 18px on a face 8% wider. An earlier wording drew
// its last line at 14px beside 18px neighbours.
const TITLE_CARD = {
  title: 'The Twin Glasshouse',
  lines: [
    'A bench photographed twice, ten minutes apart.',
    'Click a change on either plate to mark it.',
    'Arrows steer the lens; Enter marks; Tab swaps.',
    `Sweeps: ${SETS.map((set) => sweepName(set)).join(', ')}.`,
  ],
  foot: 'Click or press Enter to begin the first sweep.',
};

function say(line) {
  if (live) live.textContent = line;
}

// Every action speaks twice: a line on the message band, and a sentence for the live region.
function note(text, sentence, life = TOAST_LIFE) {
  app.toast = { text, life };
  say(sentence);
}

function kindOf(slip) {
  return KINDS[slip.type].label.toLowerCase();
}

function plateX(plate) {
  return plate === 0 ? PLATE_AX : PLATE_BX;
}

// set.name may carry its own article or capitals; every sentence here wants a plain common noun
// ("the seed arch"), so the article comes off and title-case words come down.
function sweepName(set = app.set) {
  return set.name
    .replace(/^the\s+/i, '')
    .replace(/\b[A-Z][a-z]+\b/g, (word) => word.toLowerCase());
}

// set.note is the sweep's one-clause hardness line: used raw after a dash, capped as a sentence.
function rampOf(set = app.set) {
  return String(set.note || '').trim().replace(/\.$/, '');
}

const STEPS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

// The transient overlays all belong to one sweep: a reset, a clear or a finish ends them together,
// so frame.js never draws a ring or cross from a sweep the player has already left.
function clearOverlays() {
  app.hint = null;
  app.miss = null;
  app.lens.on = false;
}

// A sweep is seeded from the run's seed and the set's own name, so ?seed=N alone reproduces it.
function buildSweep(index) {
  const set = setFor(index);
  const rng = makeRng(seedFrom(SEED, set.numeral, set.name));
  const built = buildScene(set, rng);
  const pass = makePass(built, set, rng, set.changes);
  const slips = pass.slips;
  paintScene(plates[0].getContext('2d'), built, EMPTY_PLATE);
  paintScene(plates[1].getContext('2d'), built, pass);

  app.set = set;
  app.setIndex = index;
  app.plate = pass;
  app.slips = slips;
  app.foundCount = 0;
  app.remaining = slips.length;
  app.timeLeft = set.seconds;
  app.maxTime = set.seconds;
  app.phase = 'hunt';
  app.toast = null;
  app.card = null;
  app.hoverPlate = null;
  app.paused = false;
  clearOverlays();
  app.lens.x = EYE.x;
  app.lens.y = EYE.y;
  return set;
}

// The sweep's hardness clause rides the message band. The slip count is left off the band on purpose:
// the caption strip and the STILL TO FIND card both carry it, and at the band's 15px the count pushed
// the longest line to 92% of the width, where a wider fallback face would shrink it. The count does
// stay in the spoken sentence, since a screen reader can see neither of those.
function announceSweep() {
  const ramp = rampOf();
  const clause = ramp ? ` ${ramp.charAt(0).toUpperCase()}${ramp.slice(1)}.` : '';
  const name = sweepName();
  note(`Sweep ${app.set.numeral} - the ${name}.${clause}`,
    `Sweep ${app.set.numeral}, the ${name}: ${app.slips.length} slips. Click a change on either plate.`, 4);
}

// Only ever called with an unfound slip from slipAt(), so no found guard is needed.
function mark(slip) {
  slip.found = true;
  const points = 100 * app.multiplier;
  app.score += points;
  app.streak += 1;
  app.multiplier = Math.min(4, 1 + Math.floor(app.streak / 3));
  app.foundCount += 1;
  app.remaining = app.slips.length - app.foundCount;
  app.miss = null;
  if (app.hint && app.hint.slip === slip) app.hint = null;
  foundCue(app.streak);
  const label = kindOf(slip);
  const number = app.slips.indexOf(slip) + 1;
  note(`Slip ${number} marked - ${label}, ${points} points, streak ${app.streak}.`,
    `Marked slip ${number} (${label}) for ${points} points; ${app.remaining} still hidden.`);
  if (app.remaining === 0) sweepCleared();
}

// The same line ends a sweep in play and in the staged end frame.
function sweptNote(next) {
  const nextSet = SETS[next];
  note(`Sweep ${app.set.numeral} swept - press N or click off the plates for sweep ${nextSet.numeral}, the ${sweepName(nextSet)}.`,
    `Sweep ${app.set.numeral} swept. Press N for sweep ${nextSet.numeral}, the ${sweepName(nextSet)}.`, SWEPT_TOAST_LIFE);
}

function sweepCleared() {
  clearCue();
  clearOverlays();
  const next = app.setIndex + 1;
  if (next >= SETS.length) {
    finish('Every sweep is swept', `${app.slips.length} slips named; the ledger is full.`);
    return;
  }
  app.phase = 'swept';
  sweptNote(next);
}

function finish(reason, detail) {
  app.phase = 'over';
  clearOverlays();
  app.card = {
    title: `Run over - ${app.score} points`,
    lines: [reason, detail],
    foot: 'Press R, or click, to photograph the bench again.',
  };
  overCue();
  say(`Run over at ${app.score} points: ${reason.toLowerCase()}.`);
}

function timeUp() {
  if (app.phase !== 'hunt') return;
  app.timeLeft = 0;
  finish('The clock ran out', `Sweep ${app.set.numeral} ended with ${app.remaining} of ${app.slips.length} slips unmarked.`);
}

function wrong(x, y, plate) {
  const broke = app.streak > 0;
  app.timeLeft = Math.max(0, app.timeLeft - WRONG_SECONDS);
  app.streak = 0;
  app.multiplier = 1;
  app.miss = { x, y, plate, life: MISS_LIFE };
  missCue();
  note(`Nothing changed there - five seconds gone${broke ? ', the streak broken' : ''}. ${clockText(app.timeLeft)} left.`,
    `Nothing changed there; five seconds gone, ${clockText(app.timeLeft)} on the clock.`);
  if (app.timeLeft <= 0) timeUp();
}

function hintOrigin() {
  if (app.hoverPlate !== null && app.pointer) return app.pointer;
  if (app.lens.on) return { x: app.lens.x, y: app.lens.y };
  return EYE;
}

function takeHint() {
  if (app.phase !== 'hunt' || app.paused) return;
  if (app.hints <= 0) {
    note('No hints left this run.', 'No hints left this run.');
    return;
  }
  const from = hintOrigin();
  const slip = nearestUnfound(app.plate, from.x, from.y);
  if (!slip) return;
  app.hints -= 1;
  app.timeLeft = Math.max(0, app.timeLeft - HINT_SECONDS);
  app.score = Math.max(0, app.score - HINT_POINTS);
  app.hint = { slip, life: HINT_LIFE };
  hintCue();
  const label = kindOf(slip);
  note(`Hint - ${label}: eight seconds and forty points spent.`,
    `A hint rings on both plates around the change; ${app.hints} ${app.hints === 1 ? 'hint' : 'hints'} left.`);
  if (app.timeLeft <= 0) timeUp();
}

function startRun() {
  app.score = 0;
  app.streak = 0;
  app.multiplier = 1;
  app.hints = HINTS_PER_RUN;
  app.paused = false;
  buildSweep(0);
  announceSweep();
}

// Only called from 'swept', which is only set when another sweep follows.
function nextSweep() {
  buildSweep(app.setIndex + 1);
  announceSweep();
}

function beginHunt() {
  app.phase = 'hunt';
  app.card = null;
  announceSweep();
}

// Only a hunt has a clock to stop: pausing after a sweep would cost the player the "press N" line
// on the band and buy nothing, so P is ignored outside 'hunt'.
function togglePause() {
  if (app.phase !== 'hunt') return;
  app.paused = !app.paused;
  note(app.paused ? 'Paused - the glasshouse clock waits.' : 'The clock is running again.', app.paused ? 'Paused.' : 'Playing on.');
}

// The pause word must survive on the band: frame.js ignores `paused`, so a mute toast that replaced
// "Paused" would leave a frozen game looking live.
function toggleMute() {
  const off = !isMuted();
  setMuted(off);
  const line = off ? 'sound off' : 'sound on';
  note(app.paused ? `Paused - ${line}.` : `${line.charAt(0).toUpperCase()}${line.slice(1)}.`, app.paused ? `Paused, ${line}.` : `${line.charAt(0).toUpperCase()}${line.slice(1)}.`);
}

function swapPlate() {
  if (app.phase !== 'hunt') return;
  app.lens.on = true;
  app.lens.plate = 1 - app.lens.plate;
  say(`The lens is on plate ${app.lens.plate === 0 ? 'A' : 'B'}; Enter marks under it.`);
}

// The frame draws the lens only while hunting, so the keys that steer it only work then.
function moveLens(key, fine) {
  if (app.phase !== 'hunt' || !Object.hasOwn(STEPS, key)) return;
  const step = STEPS[key];
  if (!app.lens.on) {
    app.lens.on = true;
    say(`The lens is on plate ${app.lens.plate === 0 ? 'A' : 'B'}; arrows move it, Tab swaps plate.`);
  }
  const by = fine ? LENS_FINE : LENS_STEP;
  app.lens.x = Math.min(Math.max(app.lens.x + step[0] * by, 6), SCENE_W - 6);
  app.lens.y = Math.min(Math.max(app.lens.y + step[1] * by, 6), SCENE_H - 6);
}

function pressEnter() {
  if (app.phase === 'title') return beginHunt();
  if (app.phase === 'over') return startRun();
  if (app.phase === 'swept') return nextSweep();
  if (app.paused) return;
  if (!app.lens.on) {
    app.lens.on = true;
    say(`The lens is on plate ${app.lens.plate === 0 ? 'A' : 'B'}; press Enter again to mark.`);
    return;
  }
  const slip = slipAt(app.plate, app.lens.x, app.lens.y);
  if (slip) mark(slip);
  else if (markedAt(app.plate, app.lens.x, app.lens.y)) say('That slip is already named in the ledger.');
  else wrong(app.lens.x, app.lens.y, app.lens.plate);
}

function boardPoint(event) {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  return { x: (event.clientX - rect.left) * (BOARD_W / rect.width), y: (event.clientY - rect.top) * (BOARD_H / rect.height) };
}

function plateUnder(x, y) {
  if (scenePoint(x, y, PLATE_AX)) return 0;
  if (scenePoint(x, y, PLATE_BX)) return 1;
  return null;
}

// A slip already in the ledger, so clicking its ring again is a reminder, not a mistake.
function markedAt(plate, x, y) {
  for (const slip of plate.slips) {
    const box = slip.box;
    if (slip.found && x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) return slip;
  }
  return null;
}

function act(point) {
  const plate = plateUnder(point.x, point.y);
  if (app.phase === 'title') return beginHunt();
  if (app.phase === 'over') return startRun();
  if (app.phase === 'swept') {
    if (plate === null) nextSweep();
    else say('Press N, or click off the plates, to start the next sweep.');
    return;
  }
  if (app.paused) return;
  if (plate === null) {
    note('Click on one of the two plates to mark a slip.', 'Click on one of the two plates to mark a slip.');
    return;
  }
  const scene = scenePoint(point.x, point.y, plateX(plate));
  if (!scene) return;
  const slip = slipAt(app.plate, scene.x, scene.y);
  if (slip) mark(slip);
  else if (markedAt(app.plate, scene.x, scene.y)) say('That slip is already named in the ledger.');
  else wrong(scene.x, scene.y, plate);
}

function bindInput() {
  canvas.addEventListener('mousemove', (event) => {
    const point = boardPoint(event);
    if (!point) return;
    const plate = plateUnder(point.x, point.y);
    app.hoverPlate = plate;
    const scene = plate === null ? null : scenePoint(point.x, point.y, plateX(plate));
    if (scene) app.pointer = { x: scene.x, y: scene.y };
  });

  canvas.addEventListener('mouseleave', () => {
    app.hoverPlate = null;
  });

  canvas.addEventListener('click', (event) => {
    unlockAudio();
    const point = boardPoint(event);
    if (point) act(point);
  });

  window.addEventListener('keydown', (event) => {
    unlockAudio();
    const key = event.key;
    if (key === 'Tab') {
      event.preventDefault();
      return swapPlate();
    }
    if (key === 'Enter') {
      event.preventDefault();
      return pressEnter();
    }
    if (Object.hasOwn(STEPS, key)) {
      event.preventDefault();
      return moveLens(key, event.shiftKey);
    }
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const letter = key.toLowerCase();
    if (letter !== 'r' && letter !== 'h' && letter !== 'n' && letter !== 'm' && letter !== 'p') return;
    event.preventDefault();
    if (letter === 'r') startRun();
    else if (letter === 'h') takeHint();
    else if (letter === 'm') toggleMute();
    else if (letter === 'p') togglePause();
    else if (app.phase === 'swept') nextSweep();
  });
}

let lastFrame = 0;
let lastTick = 0;

function advance(dt) {
  if (dt <= 0 || app.paused) return;
  if (app.toast) {
    app.toast.life -= dt;
    if (app.toast.life <= 0) app.toast = null;
  }
  if (app.miss) {
    app.miss.life -= dt;
    if (app.miss.life <= 0) app.miss = null;
  }
  if (app.hint) {
    app.hint.life -= dt;
    if (app.hint.life <= 0) app.hint = null;
  }
  if (app.phase !== 'hunt') return;
  app.timeLeft = Math.max(0, app.timeLeft - dt);
  if (app.timeLeft <= 0) {
    timeUp();
    return;
  }
  const second = app.timeLeft <= 10 ? Math.ceil(app.timeLeft) : 0;
  if (second === lastTick) return;
  lastTick = second;
  if (second > 0) tickCue();
}

function tick(now) {
  const dt = lastFrame === 0 ? 0 : Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  advance(dt);
  drawBoard(ctx, app);
  window.requestAnimationFrame(tick);
}

function markFirst(n) {
  const count = Math.min(n, app.slips.length);
  for (let i = 0; i < count; i += 1) app.slips[i].found = true;
  app.foundCount = count;
  app.remaining = app.slips.length - count;
}

// ?shot=play: the second sweep mid-hunt, four slips marked, three hints, 520 points, a ring showing.
function stagePlay() {
  buildSweep(1);
  markFirst(4);
  app.score = 520;
  app.streak = 4;
  app.multiplier = 2;
  app.hints = HINTS_PER_RUN;
  app.timeLeft = Math.round(app.maxTime * 0.55);
  app.hint = { slip: app.slips[4], life: HINT_LIFE * 0.7 };
  note(`Four slips marked - ${app.remaining} still hidden on the ${sweepName()}.`,
    'Second sweep, mid-hunt: four slips marked, three hints in hand, a hint ringing.', 4);
}

// ?shot=end: the second sweep fully marked, 1480 points, the toast naming the next sweep.
function stageEnd() {
  buildSweep(1);
  markFirst(app.slips.length);
  app.score = 1480;
  app.streak = app.slips.length;
  app.multiplier = Math.min(4, 1 + Math.floor(app.streak / 3));
  app.timeLeft = Math.round(app.maxTime * 0.88);
  app.phase = 'swept';
  sweptNote(2);
}

// The title frame stands over the first sweep, which is the one a click begins.
function showTitle() {
  buildSweep(0);
  app.phase = 'title';
  app.card = TITLE_CARD;
  say('The Twin Glasshouse: click or press Enter to begin the first sweep.');
}

// The staged frames are the hand-in's proof sheets, so they assert their own state rather than
// letting a broken build ship a frame of empty chrome.
function assertStagedFrame() {
  const want = shot === 'start' ? 'card' : 'slips';
  if (!app[want] || (want === 'slips' && app.slips.length === 0)) {
    throw new Error(`The Twin Glasshouse: ?shot=${shot} staged no ${want}`);
  }
  if (app.phase === 'hunt' && app.slips.every((slip) => slip.found)) {
    throw new Error(`The Twin Glasshouse: ?shot=${shot} staged a hunt with every slip marked`);
  }
}

if (STAGED) {
  if (shot === 'play') stagePlay();
  else if (shot === 'end') stageEnd();
  else showTitle();
  assertStagedFrame();
  drawBoard(ctx, app);
} else {
  showTitle();
  bindInput();
  window.requestAnimationFrame(tick);
}
