// Boot, input and the one animation loop. Everything else lives in the modules it pulls in.

import { Night, SCREEN } from './hunt.js';
import { paintBoard, fromBoard, LAYOUT } from './frame.js';
import { ART } from './scene.js';
import { stageShot } from './shots.js';
import { chime, thud, blip, fanfare, fail, setMuted } from './audio.js';

const canvas = document.getElementById('frame');
const ctx = canvas.getContext('2d');
const readOut = document.getElementById('read');

const params = new URLSearchParams(location.search);
const seedParam = Number(params.get('seed'));
const seed = params.get('seed') !== null && Number.isFinite(seedParam) ? seedParam : 1;
const shotName = params.get('shot');

let night = null;
let view = { glass: null };
let cursor = { side: 0, ax: ART.w / 2, ay: ART.h / 2 };
let lastSpoke = '';

function say(text) {
  if (text === lastSpoke) return;
  lastSpoke = text;
  if (readOut) readOut.textContent = text;
}

function announce() {
  const left = night.remaining().length;
  if (night.screen === SCREEN.PROVED) {
    say(`Proved. All ${night.slipsTotal} slips found with ${night.misses} wrong clicks.`);
  } else if (night.screen === SCREEN.OVER) {
    say(`Out of oil with ${left} slips still hiding. ${night.marked} of ${night.slipsTotal} marked.`);
  } else {
    say(`${night.printName}: ${left} of ${night.current.length} slips still hiding. ${Math.ceil(night.oil)} seconds of oil.`);
  }
}

// ---------------------------------------------------------------- pointer

function boardPoint(event) {
  const box = canvas.getBoundingClientRect();
  return [
    ((event.clientX - box.left) / box.width) * LAYOUT.w,
    ((event.clientY - box.top) / box.height) * LAYOUT.h,
  ];
}

// One mark, from the pointer or from a key, with the sounds and the bell that follows a cleared print.
function markAtArt(ax, ay, side) {
  if (night.screen !== SCREEN.PLAY || night.paused) return 'again';
  const result = night.markAt(ax, ay, side);
  if (result === 'found') {
    chime(Math.min(7, night.marked - 1));
    if (night.found.size === night.current.length) {
      // Every slip in this print is marked: the bell turns the page, or the night is proved.
      const proved = night.print >= night.deal.prints.length - 1;
      night.clearPrint();
      if (!proved) blip();
      fanfare();
    }
  } else if (result === 'miss') {
    thud();
    if (night.screen === SCREEN.OVER) fail();
  }
  announce();
  return result;
}

canvas.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  canvas.focus();
  if (shotName !== null) return;
  const [bx, by] = boardPoint(event);
  const hit = fromBoard(bx, by);
  if (hit === null) return;
  // A click on either print moves the key cursor and, if the glass is up, the lens.
  cursor = { side: hit.side, ax: hit.ax, ay: hit.ay };
  if (view.glass !== null) view.glass = { side: hit.side, ax: hit.ax, ay: hit.ay };
  markAtArt(hit.ax, hit.ay, hit.side);
});

// ---------------------------------------------------------------- keyboard

const ARROW = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

window.addEventListener('keydown', (event) => {
  if (shotName !== null) return;
  const key = event.key;

  if (ARROW[key]) {
    event.preventDefault();
    const [dx, dy] = ARROW[key];
    cursor = {
      side: cursor.side,
      ax: Math.max(4, Math.min(ART.w - 4, cursor.ax + dx * 14)),
      ay: Math.max(4, Math.min(ART.h - 4, cursor.ay + dy * 12)),
    };
    view.glass = { side: cursor.side, ax: cursor.ax, ay: cursor.ay };
    return;
  }

  switch (key) {
    case ' ':
    case 'Spacebar': {
      event.preventDefault();
      markAtArt(cursor.ax, cursor.ay, cursor.side);
      return;
    }
    case 'Tab': {
      event.preventDefault();
      cursor = { side: cursor.side === 0 ? 1 : 0, ax: cursor.ax, ay: cursor.ay };
      view.glass = { side: cursor.side, ax: cursor.ax, ay: cursor.ay };
      say(`Looking at the ${cursor.side === 0 ? 'first' : 'second'} print.`);
      return;
    }
    case 'h':
    case 'H': {
      const slip = night.useHint();
      if (slip !== null) {
        blip();
        view.glass = { side: 1, ax: slip.rect[0] + slip.rect[2] / 2, ay: slip.rect[1] + slip.rect[3] / 2 };
      }
      announce();
      return;
    }
    case 'g':
    case 'G': {
      view.glass = view.glass === null ? { side: cursor.side, ax: cursor.ax, ay: cursor.ay } : null;
      blip();
      return;
    }
    case 'p':
    case 'P': {
      if (night.screen === SCREEN.PLAY) night.paused = !night.paused;
      say(night.paused ? 'Paused.' : 'Watching again.');
      return;
    }
    case 'm':
    case 'M': {
      night.muted = setMuted(!night.muted);
      say(night.muted ? 'Sound off.' : 'Sound on.');
      return;
    }
    case 'r':
    case 'R': {
      night.restart(seed);
      view.glass = null;
      cursor = { side: 0, ax: ART.w / 2, ay: ART.h / 2 };
      announce();
      return;
    }
    default:
  }
});

// ---------------------------------------------------------------- the loop

function draw() {
  paintBoard(ctx, night, view);
}

function advance(ms) {
  const wasPlaying = night.screen === SCREEN.PLAY;
  night.tick(ms);
  if (wasPlaying && night.screen === SCREEN.OVER) {
    fail();
    announce();
  }
}

function frame(now) {
  const dt = Math.min(120, now - (frame.last === undefined ? now : frame.last));
  frame.last = now;
  if (shotName === null) advance(dt);
  draw();
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- boot

function boot() {
  if (shotName !== null) {
    // A staged frame: build the night, paint once, and let the shooter know it can be taken.
    const staged = stageShot(shotName, seed);
    night = staged.night;
    view = { glass: staged.glass };
    if (staged.glass !== null) cursor = { side: staged.glass.side, ax: staged.glass.ax, ay: staged.glass.ay };
    window.__lantern = night;
    draw();
    announce();
    window.__shotReady = true;
    return;
  }

  night = new Night(seed);
  window.__lantern = night;
  announce();
  canvas.focus();
  requestAnimationFrame(frame);
}

window.__lantern = null;
boot();
