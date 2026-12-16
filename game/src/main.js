// main.js — boot, input and the one animation loop.
//
// It builds the board's canvas, paints each plate's two prints once, hands the
// input to the session's rules, turns the session's events into sound, and lets
// hud.js draw the frame. `?shot=` hands the first frame to shots.js.

import { PALETTES } from './theme.js';
import { PLATES } from './content.js';
import { createSession } from './session.js';
import { paintPlate } from './scene.js';
import { drawFrame, toolAt } from './hud.js';
import { BOARD, PRINTS, sceneRect, locatePrint } from './layout.js';
import { shotFromQuery, stageShot } from './shots.js';
import { unlockAudio, bell, knock, flick, chime, fall, toolBlip } from './audio.js';

const canvas = document.getElementById('plate');
const ctx = canvas.getContext('2d');
const say = document.getElementById('say');

const shot = shotFromQuery(window.location.search);
const S = createSession();

// Every plate's left print is the scene as photographed, its right print with
// the plate's slips applied. Painted once, kept as bitmaps.
const plates = PLATES.map((plate, i) => {
  const pal = PALETTES[plate.palette];
  const keys = new Set(plate.slips.map((s) => s.key));
  return {
    left: paintPlate(pal, new Set(), i + 1),
    right: paintPlate(pal, keys, i + 1),
  };
});

// Screen point -> board point, using the canvas's CSS scale.
function toBoard(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * BOARD.w,
    y: ((event.clientY - rect.top) / rect.height) * BOARD.h,
  };
}

let hover = null;

function speak(text) {
  if (say) say.textContent = text;
}

function announce(event) {
  switch (event.type) {
    case 'find':
      bell(event.entry.streak);
      speak(`${event.entry.number} of 23, ${event.entry.name}. Plate ${PLATES[event.plate].numeral}, ${event.entry.gain} points.`);
      break;
    case 'miss':
      knock();
      speak('Nothing there. Four seconds off the meter.');
      break;
    case 'hint':
      toolBlip();
      speak('A hint ring on both prints for five seconds.');
      break;
    case 'blink':
      flick();
      speak('Blink: the later print shows the earlier one for a moment.');
      break;
    case 'plate':
      chime();
      speak(`Plate ${PLATES[event.plateIndex].numeral} cleared. Twenty more seconds. Press N.`);
      break;
    case 'win':
      chime();
      speak('All three plates cleared.');
      break;
    case 'dawn':
      fall();
      speak('The dawn came first.');
      break;
    default:
      break;
  }
}

function pump() {
  const events = S.state.events;
  if (!events.length) return;
  for (const event of events) {
    try {
      announce(event);
    } catch {
      // A missing sound or speech line must never stop the rules.
    }
  }
  S.state.events.length = 0;
}

function handleClick(x, y) {
  if (S.state.phase === 'title') {
    S.start();
    return;
  }
  const tool = toolAt(x, y);
  if (tool === 'hint') {
    S.hintNow();
    pump();
    return;
  }
  if (tool === 'blink') {
    S.blinkNow();
    pump();
    return;
  }
  const at = locatePrint(x, y);
  if (!at) return;
  // Either print takes the mark: the plate is the one on the table, and the
  // scene point is the same on both because the two prints are the same size.
  S.tap(S.state.plate, at.sx, at.sy);
  pump();
}

canvas.addEventListener('pointerdown', (event) => {
  unlockAudio();
  const p = toBoard(event);
  handleClick(p.x, p.y);
});

canvas.addEventListener('pointermove', (event) => {
  const p = toBoard(event);
  hover = locatePrint(p.x, p.y);
  canvas.style.cursor = toolAt(p.x, p.y) ? 'pointer' : hover ? 'crosshair' : 'default';
});

canvas.addEventListener('pointerleave', () => {
  hover = null;
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if ([' ', 'h', 'b', 'n', 'p', 'r'].includes(key)) {
    event.preventDefault();
    unlockAudio();
  }
  if (key === 'r') {
    S.start();
    pump();
    speak('A fresh case. One hundred and twenty seconds on the dawn meter.');
    return;
  }
  if (S.state.phase === 'title' && (key === ' ' || key === 'enter')) {
    S.start();
    return;
  }
  if (key === 'h') {
    S.hintNow();
    pump();
  } else if (key === 'b') {
    S.blinkNow();
    pump();
  } else if (key === 'n') {
    S.next();
    pump();
  } else if (key === 'p') {
    S.hold();
    pump();
  }
});

let last = performance.now();
let at = 0;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  at += dt;
  if (!shot.name) S.tick(dt);
  const snap = S.snapshot();
  drawFrame(ctx, { S: S.state, snap, plates: plates[S.state.plate], at, hover, session: S });
  requestAnimationFrame(frame);
}
// A small read-only view for the test harness and the CDP play-through.
window.__state = () => {
  const snap = S.snapshot();
  return {
    ...snap,
    hint: S.state.hint ? { slip: S.state.hint.slip, plate: S.state.hint.plate } : null,
    blinking: S.blinking(),
    plates: PLATES.map((p) => ({ numeral: p.numeral, slips: p.slips.length, x: p.slips.map((s) => s.x), y: p.slips.map((s) => s.y) })),
    scenes: [0, 1].map((i) => sceneRect(i)),
    tools: { hintX: 977, hintY: 695, blinkX: 1141, blinkY: 695 },
    shot: shot.name,
  };
};
window.__tap = (print, x, y) => S.tap(print, x, y);
window.__session = S;

if (shot.name) {
  stageShot(shot.name, S, shot.seed);
  // The staged photograph is a still: the frame clock starts where the staged
  // run's clock left off, so old rings hold their size and new marks stay fresh.
  at = S.state.elapsed;
}
requestAnimationFrame(frame);
