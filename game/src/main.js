// Boot, input and the one loop. The night advances in real time; a click in either print marks a
// slip, a key drives the tools. ?seed=N fixes the deal, ?shot=start|play|end stages a frame.
import { createNight, SCREEN } from './hunt.js';
import { drawFrame, LAYOUT, panelBox, panelToArt } from './frame.js';
import { ART } from './scene.js';
import { stageShot } from './shots.js';
import * as sound from './audio.js';

const canvas = document.getElementById('frame');
const read = document.getElementById('read');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 1;
const shot = params.get('shot');
const staged = shot ? stageShot(shot, seed) : null;
const night = staged ? staged.night : createNight(seed);

const cursor = { side: 1, ax: ART.w / 2, ay: ART.h / 2 };
const glass = { on: false };
let keysOn = false;
let lastScreen = night.screen;

function announce(text) {
  read.textContent = '';
  read.textContent = text;
}

// Which print the pointer is over, and where in that print's art it points.
function atPoint(clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  const px = (clientX - r.left) * (LAYOUT.w / r.width);
  const py = (clientY - r.top) * (LAYOUT.h / r.height);
  for (const side of [1, 2]) {
    const b = panelBox(side);
    if (px < b.ix || px > b.ix + b.w - 12 || py < b.iy || py > b.iy + b.h - 12) continue;
    const p = panelToArt(side, px, py);
    return { side, ax: p.ax, ay: p.ay };
  }
  return null;
}

function soundFor(result) {
  if (result === 'found') sound.chime(Math.min(6, night.streak - 1));
  if (result === 'miss') sound.thud();
  if (night.screen !== lastScreen) {
    if (night.screen === SCREEN.PROVED) sound.fanfare();
    if (night.screen === SCREEN.OVER) sound.fail();
    lastScreen = night.screen;
  }
}

function say(result) {
  if (result === 'found') {
    const left = night.remaining().length;
    announce(left === 0 ? `${night.message} The print is clean.` : `${night.message} ${left} still hiding.`);
  } else if (result === 'miss') {
    announce(night.message);
  }
}

function mark(ax, ay) {
  const result = night.markAt(ax, ay);
  if (result === 'again') {
    announce(night.paused ? 'Paused.' : 'Already marked.');
    return;
  }
  soundFor(result);
  say(result);
}

function togglePause() {
  if (night.screen !== SCREEN.PLAY) return;
  night.paused = !night.paused;
  announce(night.paused ? 'Paused.' : 'Watching again.');
}

function toggleMute() {
  night.muted = !night.muted;
  sound.setMuted(night.muted);
  announce(night.muted ? 'Sound off.' : 'Sound on.');
}

function takeHint() {
  if (!night.useHint()) {
    announce(night.hints <= 0 ? 'No hints left tonight.' : 'Nothing left to hint at.');
    return;
  }
  sound.blip();
  announce(night.message);
  if (night.screen === SCREEN.OVER) lastScreen = night.screen;
}

function toggleGlass() {
  glass.on = !glass.on;
  announce(glass.on ? 'The glass is out: it follows the pointer.' : 'The glass is put away.');
}

function restart() {
  night.restart();
  lastScreen = night.screen;
  cursor.side = 1;
  announce('A new night. Five slips between the two prints.');
}

function drawCursor() {
  if (!keysOn || glass.on || night.paused || night.screen !== SCREEN.PLAY) return;
  const b = panelBox(cursor.side);
  const x = b.ix + cursor.ax * b.k;
  const y = b.iy + cursor.ay * b.k;
  ctx.save();
  ctx.strokeStyle = '#f2b53f'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 15, y); ctx.lineTo(x - 5, y); ctx.moveTo(x + 5, y); ctx.lineTo(x + 15, y);
  ctx.moveTo(x, y - 15); ctx.lineTo(x, y - 5); ctx.moveTo(x, y + 5); ctx.lineTo(x, y + 15);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(242,181,63,0.35)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x, y, 19, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function paint() {
  const ui = glass.on && night.screen === SCREEN.PLAY && !night.paused
    ? { glass: { side: cursor.side, ax: cursor.ax, ay: cursor.ay } }
    : {};
  drawFrame(ctx, night, ui);
  drawCursor();
}

canvas.addEventListener('pointermove', (e) => {
  const p = atPoint(e.clientX, e.clientY);
  if (!p) return;
  keysOn = false;
  cursor.side = p.side; cursor.ax = p.ax; cursor.ay = p.ay;
  if (glass.on && !staged) paint();
});

canvas.addEventListener('pointerdown', (e) => {
  const p = atPoint(e.clientX, e.clientY);
  if (!p) return;
  keysOn = false;
  cursor.side = p.side; cursor.ax = p.ax; cursor.ay = p.ay;
  // With the glass out, the first click lifts it to look rather than marks the print, so a
  // player can hunt with it and then click a change once they see it.
  if (glass.on && e.button === 0) { if (!staged) paint(); return; }
  mark(p.ax, p.ay);
});

window.addEventListener('keydown', (e) => {
  const k = e.key;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Tab', 'Enter'].includes(k)) e.preventDefault();
  const lower = k.toLowerCase();
  if (lower === 'p') { togglePause(); if (!staged) paint(); return; }
  if (lower === 'm') { toggleMute(); if (!staged) paint(); return; }
  if (lower === 'g') { toggleGlass(); if (!staged) paint(); return; }
  if (lower === 'r') { if (night.screen !== SCREEN.PLAY || night.paused) { restart(); if (!staged) paint(); } return; }
  if (night.paused) return;
  if (k === 'Tab') { keysOn = true; cursor.side = cursor.side === 1 ? 2 : 1; if (!staged) paint(); return; }
  if (lower === 'h') { takeHint(); if (!staged) paint(); return; }
  if (night.screen !== SCREEN.PLAY) return;
  const step = e.shiftKey ? 44 : 20;
  if (k === 'ArrowUp') cursor.ay = Math.max(0, cursor.ay - step);
  else if (k === 'ArrowDown') cursor.ay = Math.min(ART.h, cursor.ay + step);
  else if (k === 'ArrowLeft') cursor.ax = Math.max(0, cursor.ax - step);
  else if (k === 'ArrowRight') cursor.ax = Math.min(ART.w, cursor.ax + step);
  else if (k === ' ' || k === 'Enter') { keysOn = true; mark(cursor.ax, cursor.ay); }
  else return;
  keysOn = true;
  if (!staged) paint();
});

if (staged) {
  if (staged.glass) { glass.on = true; cursor.side = staged.glass.side; cursor.ax = staged.glass.ax; cursor.ay = staged.glass.ay; }
  paint();
  window.__shotReady = true;
  announce(night.message);
} else {
  // A handle for tests and for a curious player: the night behind the frame, read-only in practice.
  window.__lantern = night;
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(60, Math.max(0, now - last));
    last = now;
    night.tick(dt);
    if (night.screen !== lastScreen) {
      if (night.screen === SCREEN.PROVED) { sound.fanfare(); announce('All three prints proved. The harbour is accounted for.'); }
      if (night.screen === SCREEN.OVER) { sound.fail(); announce('The oil ran out. The harbour goes dark.'); }
      lastScreen = night.screen;
    }
    paint();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  announce(`${night.message} ${night.current.length} slips between the two prints.`);
}

window.__lantern = null;
boot();
