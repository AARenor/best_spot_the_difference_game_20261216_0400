import { createRun, SCREEN } from './session.js';
import { LAYOUT, panelBox, artToPanel, drawBackdrop, drawHeader, drawPanel, drawFooter, drawLegend } from './hud.js';
import { ART } from './scene.js';
import { PULLS } from './content.js';
import * as sound from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('frame'), read = document.getElementById('read'), ctx = canvas.getContext('2d');
const q = new URLSearchParams(location.search), seed = Number(q.get('seed')) || 1, shot = q.get('shot');
const staged = shot ? stageShot(shot, seed) : null;
const run = staged ? staged.run : createRun(seed);
const cursor = { x: ART.w / 2, y: ART.h / 2 };
let lastScreen = run.screen, lastWhole = Math.ceil(run.timeLeft), usingKeys = false;

function announce(msg) { read.textContent = ''; read.textContent = msg; }

function ring(ctx, x, y, r, color, width) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
}

function at(e) {
  const r = canvas.getBoundingClientRect();
  const px = (e.clientX - r.left) * (LAYOUT.w / r.width), py = (e.clientY - r.top) * (LAYOUT.h / r.height);
  const clamp = (v, max) => Math.max(0, Math.min(max, v));
  for (const side of [1, 2]) {
    const b = panelBox(side);
    if (px < b.x || px > b.x + b.w || py < b.y || py > b.y + b.h) continue;
    const o = artToPanel(side, 0, 0);
    return { side, ax: clamp((px - o.x) / o.k, ART.w), ay: clamp((py - o.y) / o.k, ART.h) };
  }
  return null;
}

function statusLine(res) {
  if (res === 'found') {
    const tail = run.screen === SCREEN.CLEARED ? ' All three pulls proved.' : run.remaining().length === 0 ? ' That pull is clean.' : ` ${run.remaining().length} still hiding.`;
    return `Marked: ${run.lastStory}.${tail}`;
  }
  if (res === 'miss') return `Nothing changed there. ${run.misses} false marks, ${Math.ceil(run.timeLeft)} seconds of light left.`;
  return 'Already marked.';
}

function mark(ax, ay) {
  const res = run.markAt(ax, ay);
  if (res === 'again') return announce(run.paused ? 'Paused.' : run.screen === SCREEN.PLAY ? 'Already marked.' : run.message);
  if (res === 'found') sound.chime(Math.max(0, run.foundOrder.length - 1));
  if (res === 'miss') sound.thud();
  if (run.screen === SCREEN.CLEARED && lastScreen !== SCREEN.CLEARED) sound.fanfare();
  if (run.screen === SCREEN.OVER && lastScreen !== SCREEN.OVER) sound.fail();
  lastScreen = run.screen;
  announce(statusLine(res));
}

function moveCursor(dx, dy) {
  usingKeys = true;
  cursor.x = Math.max(0, Math.min(ART.w, cursor.x + dx));
  cursor.y = Math.max(0, Math.min(ART.h, cursor.y + dy));
}

function drawCursor() {
  if (!usingKeys || run.paused || run.screen !== SCREEN.PLAY) return;
  const c = artToPanel(run.focus, cursor.x, cursor.y), arm = 11, gap = 4;
  ctx.save(); ctx.strokeStyle = '#f2b53f'; ctx.lineWidth = 1.4; ctx.beginPath();
  ctx.moveTo(c.x - arm, c.y); ctx.lineTo(c.x - gap, c.y); ctx.moveTo(c.x + gap, c.y); ctx.lineTo(c.x + arm, c.y);
  ctx.moveTo(c.x, c.y - arm); ctx.lineTo(c.x, c.y - gap); ctx.moveTo(c.x, c.y + gap); ctx.lineTo(c.x, c.y + arm); ctx.stroke();
  ring(ctx, c.x, c.y, 16, 'rgba(242,181,63,0.35)', 1);
  ctx.restore();
}

function card(title, kicker, lines, foot) {
  const x = 360, y = 180, w = 560, h = 300, cx = x + w / 2;
  ctx.save(); ctx.fillStyle = 'rgba(6,5,4,0.62)'; ctx.fillRect(0, LAYOUT.panelY, LAYOUT.w, LAYOUT.panelH);
  ctx.fillStyle = '#171310'; ctx.strokeStyle = '#f2b53f'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, 8) : ctx.rect(x, y, w, h); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center'; ctx.fillStyle = '#a8927a'; ctx.font = '600 12px ui-sans-serif, sans-serif'; ctx.fillText(kicker, cx, y + 34);
  ctx.fillStyle = '#f0e3c8'; ctx.font = '600 27px Georgia, serif'; ctx.fillText(title, cx, y + 70);
  ctx.font = '14px ui-sans-serif, sans-serif';
  lines.forEach((l, i) => { ctx.fillStyle = i === lines.length - 1 ? '#f2b53f' : '#cbbba4'; ctx.fillText(l, cx, y + 112 + i * 26); });
  ctx.fillStyle = '#7c6a58'; ctx.font = '600 11px ui-sans-serif, sans-serif'; ctx.fillText(foot, cx, y + h - 24);
  ctx.restore();
}

function drawOverlays() {
  if (run.screen === SCREEN.CLEARED) {
    card('ALL THREE PULLS PROVED', 'THE SECOND PROOF', ['THE NIGHT IS ACCOUNTED FOR',
      `${run.totalSlips} slips marked · ${run.misses} false marks · best streak ${run.bestStreak}`,
      `PROOF TIME ${Math.round(run.totalTime)}s`, run.verdict()], 'R TO PULL ANOTHER NIGHT');
  } else if (run.screen === SCREEN.OVER) {
    card('OUT OF LIGHT', 'THE DAWN REACHED THE WINDOW', [
      `${run.marked} of ${run.totalSlips} slips marked before the light went`,
      `pull ${run.pull + 1} of 3 · ${run.misses} false marks`,
      `PROOF TIME ${Math.round(run.totalTime)}s`], 'R TO TRY THE NIGHT AGAIN');
  }
  if (!run.paused || run.screen !== SCREEN.PLAY) return;
  ctx.save(); ctx.fillStyle = 'rgba(8,7,5,0.66)'; ctx.fillRect(0, LAYOUT.panelY, LAYOUT.w, LAYOUT.panelH);
  ctx.textAlign = 'center'; ctx.fillStyle = '#f2b53f'; ctx.font = '600 30px Georgia, serif'; ctx.fillText('PAUSED', LAYOUT.w / 2, 330);
  ctx.fillStyle = '#a8927a'; ctx.font = '600 12px ui-sans-serif, sans-serif'; ctx.fillText('P TO GO ON · M FOR SOUND', LAYOUT.w / 2, 358);
  ctx.restore();
}

function drawFrame() {
  drawBackdrop(ctx); drawHeader(ctx, run);
  drawPanel(ctx, run, 1); drawPanel(ctx, run, 2);
  drawCursor(); drawFooter(ctx, run); drawLegend(ctx, run); drawOverlays();
}
function restart() {
  run.restart();
  lastScreen = run.screen; lastWhole = Math.ceil(run.timeLeft);
  announce(`${PULLS[0].hour}. A new night. ${run.current.length} slips in the first print.`);
}

function togglePause() {
  if (run.screen !== SCREEN.PLAY) return;
  run.paused = !run.paused;
  announce(run.paused ? 'Paused.' : 'Playing on.');
}
function toggleMute() {
  run.muted = !run.muted;
  sound.setMuted(run.muted);
  announce(run.muted ? 'Sound off.' : 'Sound on.');
}

function hint() {
  if (!run.useHint()) return announce(run.hints <= 0 ? 'No hints left.' : 'Nothing left to hint at.');
  sound.tick();
  announce(run.message);
  if (run.screen === SCREEN.OVER) { sound.fail(); lastScreen = run.screen; }
}

function track(e, fire) {
  const p = at(e);
  if (!p) return;
  run.focus = p.side; cursor.x = p.ax; cursor.y = p.ay; usingKeys = false;
  if (fire) mark(p.ax, p.ay);
}

canvas.addEventListener('pointerdown', (e) => track(e, true));
canvas.addEventListener('pointermove', (e) => track(e, false));

window.addEventListener('keydown', (e) => {
  const k = e.key, lower = k.toLowerCase();
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Tab', 'Enter'].includes(k)) e.preventDefault();
  if (lower === 'p') return togglePause();
  if (lower === 'm') return toggleMute();
  if (lower === 'r') { if (run.screen !== SCREEN.PLAY) restart(); return; }
  if (run.paused) return;
  if (k === 'Tab') { run.focus = run.focus === 1 ? 2 : 1; usingKeys = true; return; }
  if (lower === 'h') return hint();
  if (run.screen !== SCREEN.PLAY) return;
  const step = e.shiftKey ? 46 : 22;
  if (k === 'ArrowUp') moveCursor(0, -step);
  else if (k === 'ArrowDown') moveCursor(0, step);
  else if (k === 'ArrowLeft') moveCursor(-step, 0);
  else if (k === 'ArrowRight') moveCursor(step, 0);
  else if (k === ' ' || k === 'Enter') { usingKeys = true; mark(cursor.x, cursor.y); }
});

if (staged) {
  drawFrame();
  announce(`${PULLS[run.pull].hour}. Staged frame. ${run.remaining().length} slips still hiding.`);
} else {
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(50, Math.max(0, now - last));
    last = now;
    run.tick(dt);
    const whole = Math.ceil(run.timeLeft);
    if (whole !== lastWhole) {
      if (whole > 0 && whole <= 10 && run.screen === SCREEN.PLAY) sound.tick();
      lastWhole = whole;
    }
    if (run.screen !== lastScreen) {
      if (run.screen === SCREEN.OVER) { sound.fail(); announce('The light ran out. The dawn reached the window.'); }
      if (run.screen === SCREEN.CLEARED) { sound.fanfare(); announce('All three pulls proved. The night is accounted for.'); }
      lastScreen = run.screen;
    }
    drawFrame();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  announce(`${PULLS[0].hour}. The first print is on the table. ${run.current.length} slips to prove.`);
}
