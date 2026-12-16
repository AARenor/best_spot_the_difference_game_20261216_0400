// marks.js — what a find looks like: the ring, its number badge, the tick crown,
// the spark burst, the hint ring and arrow, the miss cross and the blink film.
//
// All of it is drawn in scene coordinates, so the same mark lands on both prints
// and the two copies never drift apart. Animations take the current time in
// seconds; nothing here reads or changes the session.

import { INK } from './theme.js';
import { SCENE } from './scene.js';

const GOLD = '#f4c15a';
const PAPER = '#fff6dd';

export function ringMark(ctx, x, y, number, at, born) {
  const age = Math.max(0, at - born);
  const grow = Math.min(1, age / 0.22);
  const pop = 1 + 0.35 * Math.sin(Math.min(1, age / 0.3) * Math.PI) * (1 - Math.min(1, age / 0.6));
  const r = 19 * grow * pop;
  ctx.save();
  ctx.lineWidth = 3.6;
  ctx.strokeStyle = GOLD;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.beginPath();
  ctx.arc(x, y, r + 1.9, 0, Math.PI * 2);
  ctx.stroke();
  // Tick crown above the ring.
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.6;
  for (let i = -2; i <= 2; i += 1) {
    const a = -Math.PI / 2 + i * 0.32;
    const ri = r + 3;
    const ro = r + 3 + (i === 0 ? 7 : 4.5) * grow;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * ri, y + Math.sin(a) * ri);
    ctx.lineTo(x + Math.cos(a) * ro, y + Math.sin(a) * ro);
    ctx.stroke();
  }
  // Number badge, hung below-right of the ring.
  const bx = x + r * 0.84;
  const by = y - r * 0.84;
  ctx.beginPath();
  ctx.arc(bx, by, 11.5, 0, Math.PI * 2);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = GOLD;
  ctx.stroke();
  ctx.fillStyle = PAPER;
  ctx.font = '700 13px "DejaVu Sans Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(number), bx, by + 0.5);
  ctx.restore();
}

export function burst(ctx, x, y, at, born) {
  const age = at - born;
  if (age < 0 || age > 0.6) return;
  const k = age / 0.6;
  ctx.save();
  ctx.globalAlpha = (1 - k) * 0.9;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    const r0 = 16 + k * 16;
    const r1 = 22 + k * 26;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0);
    ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
    ctx.stroke();
  }
  ctx.restore();
}

export function hintRing(ctx, x, y, at) {
  const pulse = 0.5 + 0.5 * Math.sin(at * 5.4);
  const r = 22 + pulse * 5;
  ctx.save();
  ctx.setLineDash([6, 5]);
  ctx.lineDashOffset = -at * 18;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 0.35 + 0.35 * pulse;
  ctx.strokeStyle = '#ffe9ad';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  // An arrow that leans in from the upper left.
  const ax = x - 40 - pulse * 4;
  const ay = y - 34;
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(ax + 15, ay + 4);
  ctx.lineTo(ax + 7, ay + 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

export function missCross(ctx, x, y, at, born) {
  const age = at - born;
  if (age < 0 || age > 0.75) return;
  const k = age / 0.75;
  ctx.save();
  ctx.globalAlpha = 1 - k * k;
  ctx.strokeStyle = '#f2604f';
  ctx.lineWidth = 3.2;
  const r = 10 + k * 6;
  ctx.beginPath();
  ctx.moveTo(x - r, y - r);
  ctx.lineTo(x + r, y + r);
  ctx.moveTo(x + r, y - r);
  ctx.lineTo(x - r, y + r);
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(20,10,14,0.7)';
  ctx.beginPath();
  ctx.arc(x, y, 15 + k * 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// The right print showing the left print's content during a blink: a cool wash
// and two scan bars, so the flicker reads as a comparator, not a glitch.
export function blinkFilm(ctx, at) {
  ctx.save();
  ctx.globalAlpha = 0.08 + 0.04 * Math.sin(at * 40);
  ctx.fillStyle = '#a8d6ff';
  ctx.fillRect(0, 0, SCENE.w, SCENE.h);
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#e8f4ff';
  const y = ((at * 260) % (SCENE.h + 60)) - 30;
  ctx.fillRect(0, y, SCENE.w, 10);
  ctx.restore();
}

// Hover/crosshair ring on whichever print the pointer is over.
export function cursorRing(ctx, x, y, at) {
  ctx.save();
  ctx.strokeStyle = 'rgba(244,193,90,0.75)';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([3, 4]);
  ctx.lineDashOffset = at * 10;
  ctx.beginPath();
  ctx.arc(x, y, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
