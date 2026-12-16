// main.js — boot the board, feed it the mouse and the keys, and run one clock.

import { PRINTS } from './content.js';
import { Night, SCREEN } from './hunt.js';
import { drawFrame, screenToArt, LAYOUT } from './frame.js';
import { ART } from './scene.js';
import { stageShot } from './shots.js';
import { chime, thud, blip, fanfare, fail, setMuted } from './audio.js';

const canvas = document.getElementById('frame');
const ctx = canvas.getContext('2d');
const readOut = document.getElementById('read');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const shotName = params.get('shot');

let night = new Night(seed);
let glass = null;
let cursor = { side: 1, ax: 450, ay: 330 };
let muted = false;

function say(message) {
  if (readOut) readOut.textContent = message;
}

function paint() {
  drawFrame(ctx, night, { glass, cursor: shotName ? null : cursor });
}

/** Fit the 1280x800 board to the window without ever distorting it. */
function fitStage() {
  const stage = document.getElementById('stage');
  if (!stage) return;
  const scale = Math.min(1, window.innerWidth / LAYOUT.w, window.innerHeight / LAYOUT.h);
  stage.style.transform = `scale(${scale})`;
  stage.dataset.scale = String(scale);
}

window.addEventListener('resize', fitStage);

function stage(name) {
  const staged = stageShot(name, seed);
  night = staged.night;
  glass = staged.glass;
  paint();
  window.__lantern = night;
  window.__shotReady = true;
  say(`${PRINTS[night.print].name}. ${night.line}`);
}

function afterMark(result) {
  if (result === 'found') {
    const slip = night.proof[0];
    chime(Math.min(5, night.streak));
    say(`Found: ${slip.story} ${night.hiding} still hiding.`);
    if (night.screen === SCREEN.PROVED) {
      fanfare();
      say(`All three prints proved. ${night.marked} marked, ${night.misses} missed. Press R for another watch.`);
    } else if (night.screen === SCREEN.PLAY && night.hiding === night.current.length) {
      blip();
      say(`${PRINTS[night.print].name} began with ${Math.floor(night.oil / 4)} seconds carried over.`);
    }
  } else if (result === 'miss') {
    thud();
    say(`Nothing there. Five seconds of oil gone, ${Math.ceil(night.oil)} left.`);
  } else {
    blip();
  }
  if (night.screen === SCREEN.OVER) {
    fail();
    say(`The oil is out after ${night.marked} marks. Press R to try the night again.`);
  }
}

function clickAt(sx, sy) {
  const hit = screenToArt(sx, sy);
  if (!hit) return;
  cursor = { side: hit.side, ax: hit.ax, ay: hit.ay };
  const result = night.markAt(hit.ax, hit.ay);
  afterMark(result);
  paint();
}

canvas.addEventListener('pointerdown', (event) => {
  if (shotName) return;
  const rect = canvas.getBoundingClientRect();
  const sx = ((event.clientX - rect.left) / rect.width) * LAYOUT.w;
  const sy = ((event.clientY - rect.top) / rect.height) * LAYOUT.h;
  clickAt(sx, sy);
});

function toggleGlass() {
  glass = glass ? null : { side: cursor.side, ax: cursor.ax, ay: cursor.ay };
  blip();
  say(glass ? 'Lens up. G to put it down.' : 'Lens down.');
  paint();
}

function useHint() {
  const slip = night.useHint();
  if (!slip) {
    blip();
    say(`No hints left. ${night.hints} of 3 remaining.`);
    return;
  }
  chime(1);
  say(`Hint: a ${slip.kindWord.toLowerCase()} still hiding, four seconds of oil spent.`);
  paint();
}

function restart() {
  night = new Night(seed);
  window.__lantern = night;
  glass = null;
  cursor = { side: 1, ax: 450, ay: 330 };
  say('A new watch. The first bell strikes; five slips in the first print.');
  paint();
}

window.addEventListener('keydown', (event) => {
  if (shotName) return;
  const key = event.key;
  const lower = key.length === 1 ? key.toLowerCase() : key;
  if (lower === 'h') {
    event.preventDefault();
    useHint();
    return;
  }
  if (lower === 'g') {
    event.preventDefault();
    toggleGlass();
    return;
  }
  if (lower === 'p') {
    event.preventDefault();
    if (night.screen === SCREEN.PLAY) {
      night.paused = !night.paused;
      say(night.paused ? 'Paused.' : 'Watching again.');
      paint();
    }
    return;
  }
  if (lower === 'm') {
    event.preventDefault();
    muted = !muted;
    night.muted = muted;
    setMuted(muted);
    say(muted ? 'Sound off.' : 'Sound on.');
    paint();
    return;
  }
  if (lower === 'r') {
    event.preventDefault();
    restart();
    return;
  }
  if (key === 'Tab') {
    event.preventDefault();
    cursor = { ...cursor, side: cursor.side === 0 ? 1 : 0 };
    if (glass) glass = { ...glass, side: cursor.side };
    blip();
    paint();
    return;
  }
  if (key.startsWith('Arrow')) {
    event.preventDefault();
    const step = event.shiftKey ? 24 : 8;
    if (key === 'ArrowLeft') cursor.ax = Math.max(0, cursor.ax - step);
    if (key === 'ArrowRight') cursor.ax = Math.min(ART.w, cursor.ax + step);
    if (key === 'ArrowUp') cursor.ay = Math.max(0, cursor.ay - step);
    if (key === 'ArrowDown') cursor.ay = Math.min(ART.h, cursor.ay + step);
    if (glass) glass = { ...glass, ax: cursor.ax, ay: cursor.ay };
    paint();
    return;
  }
  if (key === ' ' || key === 'Spacebar') {
    event.preventDefault();
    const result = night.markAt(cursor.ax, cursor.ay);
    afterMark(result);
    paint();
  }
});

function frame(now) {
  const dt = Math.min(80, now - (frame.last ?? now));
  frame.last = now;
  if (shotName) return;
  const before = night.screen;
  night.tick(dt);
  if (night.screen !== before && night.screen === SCREEN.OVER) {
    fail();
    say(`The oil is out after ${night.marked} marks. Press R to try the night again.`);
  }
  paint();
  requestAnimationFrame(frame);
}

if (shotName) {
  fitStage();
  stage(shotName);
} else {
  fitStage();
  window.__lantern = night;
  say('Lantern Watch. Two prints, one night. Find the changes.');
  paint();
  requestAnimationFrame(frame);
}
