// The page's own entry: it builds the run, draws the frame sixty times a second, and turns mouse,
// keyboard and the screenshot queries into the same calls the rules module exposes.
import { FONT, PAL } from './theme.js';
import { fillRR } from './paint.js';
import { PULLS } from './content.js';
import { ART } from './scene.js';
import { SCREEN, createRun } from './session.js';
import { LAYOUT, artToPanel, drawBackdrop, drawFooter, drawHeader, drawNotice, drawPanel, panelToArt } from './hud.js';
import { chime, fail, fanfare, isMuted, setMuted, thud, tick } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('frame');
const ctx = canvas.getContext('2d');
const readOut = document.getElementById('read');

const params = new URLSearchParams(location.search);
const seed = Number.parseInt(params.get('seed') || '1', 10) || 1;
const shot = params.get('shot');

let run = createRun(seed);
let last = 0;
let lastTickSecond = -1;
const cursor = { ax: ART.w / 2, ay: ART.h * 0.66 };

/** Every frame: backdrop, header, the two prints, and the footer, whatever the screen is. */
function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  drawBackdrop(ctx);
  drawHeader(ctx, run);
  drawPanel(ctx, run, 1);
  drawPanel(ctx, run, 2);
  drawCursor(ctx, run);
  drawFooter(ctx, run);
  drawNotice(ctx, run);
  if (run.screen === SCREEN.CLEARED) drawClearedCard(ctx, run);
  if (run.screen === SCREEN.OVER) drawOverCard(ctx, run);
  if (run.paused) drawPaused(ctx);
  if (shot) drawShotBadge(ctx, shot);
}

/** The keyboard cursor, a pair of brackets in the focused print. */
function drawCursor(ctx, state) {
  if (shot) return;
  const p = artToPanel(state.focus, cursor.ax, cursor.ay);
  ctx.save();
  ctx.strokeStyle = 'rgba(242,181,63,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(p.x - 13, p.y - 5);
  ctx.lineTo(p.x - 13, p.y - 13);
  ctx.lineTo(p.x - 5, p.y - 13);
  ctx.moveTo(p.x + 13, p.y - 5);
  ctx.lineTo(p.x + 13, p.y - 13);
  ctx.lineTo(p.x + 5, p.y - 13);
  ctx.moveTo(p.x - 13, p.y + 5);
  ctx.lineTo(p.x - 13, p.y + 13);
  ctx.lineTo(p.x - 5, p.y + 13);
  ctx.moveTo(p.x + 13, p.y + 5);
  ctx.lineTo(p.x + 13, p.y + 13);
  ctx.lineTo(p.x + 5, p.y + 13);
  ctx.stroke();
  ctx.restore();
}

function card(ctx, w, h) {
  const x = LAYOUT.w / 2 - w / 2;
  const y = LAYOUT.h / 2 - h / 2;
  fillRR(ctx, x - 10, y - 10, w + 20, h + 20, 16, 'rgba(10,8,6,0.72)');
  fillRR(ctx, x, y, w, h, 12, '#171310');
  ctx.strokeStyle = PAL.amberDim;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  return { x, y };
}

function drawClearedCard(ctx, state) {
  const { y } = card(ctx, 760, 296);
  const cx = LAYOUT.w / 2;
  ctx.textAlign = 'center';
  ctx.fillStyle = PAL.good;
  ctx.font = '700 13px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('ALL THREE PULLS PROVED', cx, y + 44);
  ctx.fillStyle = PAL.cream;
  ctx.font = '700 40px Georgia, serif';
  ctx.fillText('THE NIGHT IS ACCOUNTED FOR', cx, y + 96);
  ctx.fillStyle = PAL.muted;
  ctx.font = FONT.body;
  ctx.fillText(`${state.totalSlips} slips marked in ${Math.round(state.totalTime)} seconds,`, cx, y + 134);
  ctx.fillText(`${state.misses} false marks, best streak ${state.bestStreak}.`, cx, y + 158);
  ctx.fillStyle = PAL.amber;
  ctx.font = FONT.caps;
  const grade = state.misses <= 3 ? 'A CLEAN PROOF: the baker signs it' : state.misses <= 8 ? 'A FAIR PROOF: the baker initials it' : 'A SCRAPPED PROOF: the baker keeps the loaves';
  ctx.fillText(grade, cx, y + 194);
  fillRR(ctx, cx - 140, y + 216, 280, 42, 21, PAL.amber);
  ctx.fillStyle = '#12100c';
  ctx.font = '700 15px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('R TO PULL ANOTHER NIGHT', cx, y + 242);
  ctx.textAlign = 'left';
}

function drawOverCard(ctx, state) {
  const { y } = card(ctx, 700, 268);
  const cx = LAYOUT.w / 2;
  ctx.textAlign = 'center';
  ctx.fillStyle = PAL.bad;
  ctx.font = '700 13px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('THE DAWN REACHED THE WINDOW', cx, y + 44);
  ctx.fillStyle = PAL.cream;
  ctx.font = '700 38px Georgia, serif';
  ctx.fillText('OUT OF LIGHT', cx, y + 94);
  ctx.fillStyle = PAL.muted;
  ctx.font = FONT.body;
  ctx.fillText(`You marked ${state.found.size} of ${state.current.length} slips in ${PULLS[state.pull].name},`, cx, y + 130);
  ctx.fillText('and the pulls before it are still on the board.', cx, y + 154);
  fillRR(ctx, cx - 140, y + 182, 280, 42, 21, PAL.amber);
  ctx.fillStyle = '#12100c';
  ctx.font = '700 15px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('R TO TRY THE NIGHT AGAIN', cx, y + 208);
  ctx.textAlign = 'left';
}

function drawPaused(ctx) {
  fillRR(ctx, 0, 0, LAYOUT.w, LAYOUT.h, 0, 'rgba(8,6,5,0.66)');
  ctx.textAlign = 'center';
  ctx.fillStyle = PAL.cream;
  ctx.font = '700 40px Georgia, serif';
  ctx.fillText('PAUSED', LAYOUT.w / 2, LAYOUT.h / 2);
  ctx.fillStyle = PAL.muted;
  ctx.font = FONT.body;
  ctx.fillText('P to go on. The oven waits.', LAYOUT.w / 2, LAYOUT.h / 2 + 32);
  ctx.textAlign = 'left';
}

/** The staged-frame stamp, kept in its own corner of the header where nothing else is drawn. */
function drawShotBadge(ctx, name) {
  fillRR(ctx, LAYOUT.w - 216, LAYOUT.h - 34, 194, 22, 4, 'rgba(12,9,7,0.8)');
  ctx.fillStyle = PAL.amber;
  ctx.font = FONT.caps;
  ctx.textAlign = 'left';
  ctx.fillText(`STAGED FRAME \u00b7 ${name.toUpperCase()}`, LAYOUT.w - 206, LAYOUT.h - 19);
}
/** What the status line reads to a screen reader after every mark. */
function announce() {
  readOut.textContent = `${PULLS[run.pull].name}: ${run.remaining()} slips still to find, ${Math.ceil(run.timeLeft)} seconds of light left.`;
}

// ---- input ----

function pointFrom(event) {
  const box = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - box.left) / box.width) * LAYOUT.w,
    y: ((event.clientY - box.top) / box.height) * LAYOUT.h,
  };
}

function handleClick(point) {
  if (run.screen === SCREEN.CLEARED || run.screen === SCREEN.OVER) return;
  const hit = panelToArt(point.x, point.y);
  if (hit === null) return;
  takeMark(hit.ax, hit.ay, hit.side);
}

function takeMark(ax, ay, side) {
  const before = run.found.size;
  const what = run.markAt(ax, ay);
  if (what === 'found') {
    run.focus = side;
    chime(before);
    if (run.remaining() === 0 && run.screen === SCREEN.CLEARED) fanfare();
  } else if (what === 'miss') {
    thud();
    if (run.screen === SCREEN.OVER) fail();
  }
  announce();
}

canvas.addEventListener('pointerdown', (event) => {
  canvas.setPointerCapture?.(event.pointerId);
  handleClick(pointFrom(event));
});

canvas.addEventListener('pointermove', (event) => {
  const p = pointFrom(event);
  const hit = panelToArt(p.x, p.y);
  if (hit !== null) {
    run.focus = hit.side;
    cursor.ax = hit.ax;
    cursor.ay = hit.ay;
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' ', 'tab'].includes(key)) event.preventDefault();
  if (key === 'r') {
    if (run.screen === SCREEN.CLEARED || run.screen === SCREEN.OVER) {
      run.restart();
      announce();
    }
    return;
  }
  if (key === 'p') {
    if (run.screen === SCREEN.PLAY) run.paused = !run.paused;
    return;
  }
  if (key === 'm') {
    setMuted(!isMuted());
    run.muted = isMuted();
    return;
  }
  if (key === 'h') {
    if (run.useHint()) {
      tick();
      announce();
    }
    return;
  }
  if (key === 'tab') {
    run.focus = run.focus === 1 ? 2 : 1;
    return;
  }
  if (key === ' ' || key === 'enter') {
    if (run.screen === SCREEN.CLEARED || run.screen === SCREEN.OVER) return;
    takeMark(cursor.ax, cursor.ay, run.focus);
    return;
  }
  const step = event.shiftKey ? 46 : 22;
  if (key === 'arrowleft') cursor.ax = Math.max(0, cursor.ax - step);
  if (key === 'arrowright') cursor.ax = Math.min(ART.w, cursor.ax + step);
  if (key === 'arrowup') cursor.ay = Math.max(0, cursor.ay - step);
  if (key === 'arrowdown') cursor.ay = Math.min(ART.h, cursor.ay + step);
});

// ---- the loop ----

function frame(now) {
  const dt = last === 0 ? 0 : Math.min(0.05, (now - last) / 1000);
  last = now;
  if (run.screen === SCREEN.PLAY && !run.paused) {
    const before = run.screen;
    run.tick(dt);
    if (run.screen !== before) fail();
    const second = Math.ceil(run.timeLeft);
    if (second !== lastTickSecond && second <= 10 && run.screen === SCREEN.PLAY) {
      lastTickSecond = second;
      tick();
    }
  } else {
    run.tick(0);
  }
  draw();
  requestAnimationFrame(frame);
}

// ---- boot ----

if (shot) {
  // A staged frame: play the real rules forward from a fresh run, then draw once and stop.
  run = stageShot(shot, seed).run;
  draw();
} else {
  run.muted = isMuted();
  draw();
  requestAnimationFrame(frame);
}
