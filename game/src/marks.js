// Marks: what lands on a find, on a hint, and on a miss.
//
// Every mark is drawn in the scene's own 572x510 coordinates, so it sits on the
// picture at any board size: a ring with a number badge, a tick crown, a burst of
// spokes, the hint's dashed gold ring with an arrow, and the red cross of a miss.

import { CREAM, GOLD, INK, letter, line } from './theme.js';
import { SCENE_H, SCENE_W } from './layout.js';

/** A found slip: two rings, an outward tick crown and its number, on one print. */
export function drawFindRing(ctx, slip, order, age) {
  const grow = Math.min(1, age / 0.22);
  const r = slip.r * (0.55 + 0.45 * grow);
  ctx.save();
  ctx.lineWidth = 8;
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.arc(slip.x, slip.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.strokeStyle = CREAM;
  ctx.beginPath();
  ctx.arc(slip.x, slip.y, r - 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 5;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    ctx.beginPath();
    ctx.moveTo(slip.x + Math.cos(a) * (r + 3), slip.y + Math.sin(a) * (r + 3));
    ctx.lineTo(slip.x + Math.cos(a) * (r + 13), slip.y + Math.sin(a) * (r + 13));
    ctx.stroke();
  }
  const bx = Math.max(20, Math.min(SCENE_W - 20, slip.x - r * 0.8));
  const by = Math.max(22, slip.y - r * 0.8);
  ctx.beginPath();
  ctx.arc(bx, by, 16, 0, Math.PI * 2);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = GOLD;
  ctx.stroke();
  letter(ctx, String(order), bx, by + 1, { size: 20, color: GOLD, align: 'center', baseline: 'middle' });
  ctx.restore();
}

/** The hint's ring: a dashed gold circle, pulsing, with an arrow in from the edge. */
export function drawHintRing(ctx, hint, phase) {
  const pulse = 1 + 0.06 * Math.sin(phase * 6);
  const r = hint.r * 1.7 * pulse;
  ctx.save();
  ctx.lineWidth = 9;
  ctx.strokeStyle = 'rgba(27,16,38,0.5)';
  ctx.beginPath();
  ctx.arc(hint.x, hint.y, r + 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([14, 10]);
  ctx.lineWidth = 6;
  ctx.strokeStyle = GOLD;
  ctx.beginPath();
  ctx.arc(hint.x, hint.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  const fromTop = hint.y > SCENE_H * 0.5;
  const ax = hint.x;
  const ay = fromTop ? Math.max(18, hint.y - r - 44) : Math.min(SCENE_H - 18, hint.y + r + 44);
  const dir = fromTop ? 1 : -1;
  line(ctx, ax, ay, ax, ay + dir * 26, GOLD, 6);
  ctx.beginPath();
  ctx.moveTo(ax - 11, ay + dir * 22);
  ctx.lineTo(ax, ay + dir * 38);
  ctx.lineTo(ax + 11, ay + dir * 22);
  ctx.closePath();
  ctx.fillStyle = GOLD;
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
}

/** The burst at a find: short spokes flying out from the point. */
export function drawBurst(ctx, x, y, age) {
  if (age > 0.5) return;
  const t = age / 0.5;
  const r0 = 16 + t * 26;
  const r1 = r0 + 12 * (1 - t);
  ctx.save();
  ctx.globalAlpha = 1 - t;
  ctx.strokeStyle = CREAM;
  ctx.lineWidth = 3.4;
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0);
    ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
    ctx.stroke();
  }
  ctx.restore();
}

/** A miss: two red strokes crossed where the click landed, fading out. */
export function drawMiss(ctx, x, y, age) {
  if (age > 0.7) return;
  const t = age / 0.7;
  const r = 15 + t * 10;
  ctx.save();
  ctx.globalAlpha = 1 - t;
  ctx.strokeStyle = '#ff5a4a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - r, y - r);
  ctx.lineTo(x + r, y + r);
  ctx.moveTo(x + r, y - r);
  ctx.lineTo(x - r, y + r);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

/** The points that float up from a find. */
export function drawGain(ctx, x, y, label, age) {
  if (age > 0.85) return;
  const t = age / 0.85;
  const dy = -18 - t * 34;
  ctx.save();
  ctx.globalAlpha = 1 - t * t;
  letter(ctx, label, x, y + dy, { size: 26, color: GOLD, align: 'center', baseline: 'middle' });
  ctx.restore();
}
