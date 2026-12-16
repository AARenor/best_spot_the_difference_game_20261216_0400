// The marks that land on a find: a ring on both prints with its case number beside it, a short
// burst of ticks where the click fell, a lens ring for the hint, and a red cross for a miss. Every
// mark is drawn in plate coordinates so it sits on the picture at any board size.
import { INK, LAMP, PAPER, text } from './theme.js';
import { PANEL_H, PANEL_W } from './scene.js';

const FIND_INK = '#f7ecd6';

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
  ctx.strokeStyle = FIND_INK;
  ctx.beginPath();
  ctx.arc(slip.x, slip.y, r - 5, 0, Math.PI * 2);
  ctx.stroke();
  // Tick crown, so a ring still reads as a ring when the sheet is shrunk.
  ctx.strokeStyle = LAMP;
  ctx.lineWidth = 5;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    ctx.beginPath();
    ctx.moveTo(slip.x + Math.cos(a) * (r + 3), slip.y + Math.sin(a) * (r + 3));
    ctx.lineTo(slip.x + Math.cos(a) * (r + 14), slip.y + Math.sin(a) * (r + 14));
    ctx.stroke();
  }
  // The number badge, up and to the left of the ring, kept inside the print.
  const bx = Math.max(26, Math.min(PANEL_W - 26, slip.x - r * 0.8));
  const by = Math.max(28, slip.y - r * 0.8);
  ctx.beginPath();
  ctx.arc(bx, by, 19, 0, Math.PI * 2);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.lineWidth = 3.6;
  ctx.strokeStyle = LAMP;
  ctx.stroke();
  text(ctx, String(order), bx, by + 1, { size: 23, weight: '700', color: LAMP, align: 'center', baseline: 'middle' });
  ctx.restore();
}

/** The hint's ring: a dashed gold circle, pulsing, with a wedge pointing in from the print's edge. */
export function drawHintRing(ctx, hint, phase) {
  const pulse = 1 + 0.06 * Math.sin(phase * 6);
  const r = hint.r * 1.7 * pulse;
  ctx.save();
  ctx.lineWidth = 9;
  ctx.strokeStyle = 'rgba(27,16,38,0.55)';
  ctx.beginPath();
  ctx.arc(hint.x, hint.y, r + 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([14, 10]);
  ctx.lineWidth = 6;
  ctx.strokeStyle = LAMP;
  ctx.beginPath();
  ctx.arc(hint.x, hint.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // A short arrow from the nearest edge, so the ring is findable on a busy plate.
  const fromTop = hint.y > PANEL_H * 0.5;
  const ax = hint.x;
  const ay = fromTop ? Math.max(18, hint.y - r - 46) : Math.min(PANEL_H - 18, hint.y + r + 46);
  const dir = fromTop ? 1 : -1;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(ax, ay + dir * 26);
  ctx.lineWidth = 6;
  ctx.strokeStyle = LAMP;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(ax - 11, ay + dir * 22);
  ctx.lineTo(ax, ay + dir * 38);
  ctx.lineTo(ax + 11, ay + dir * 22);
  ctx.closePath();
  ctx.fillStyle = LAMP;
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
}

/** The burst at a find: short spokes flying out from the point, for the first third of a second. */
export function drawBurst(ctx, x, y, age) {
  if (age > 0.5) return;
  const t = age / 0.5;
  const r0 = 16 + t * 26;
  const r1 = r0 + 12 * (1 - t);
  ctx.save();
  ctx.globalAlpha = 1 - t;
  ctx.strokeStyle = PAPER;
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
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - r, y - r);
  ctx.lineTo(x + r, y + r);
  ctx.moveTo(x + r, y - r);
  ctx.lineTo(x - r, y + r);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x - r, y - r);
  ctx.lineTo(x + r, y + r);
  ctx.moveTo(x + r, y - r);
  ctx.lineTo(x - r, y + r);
  ctx.stroke();
  ctx.restore();
}

/** The points that float up from a find, drifting and fading. */
export function drawGain(ctx, x, y, label, age) {
  if (age > 0.85) return;
  const t = age / 0.85;
  const dy = -18 - t * 34;
  ctx.save();
  ctx.globalAlpha = 1 - t * t;
  text(ctx, label, x, y + dy, { size: 26, weight: '700', color: LAMP, align: 'center', baseline: 'middle' });
  text(ctx, label, x, y + dy, { size: 26, weight: '700', color: INK, align: 'center', baseline: 'middle' });
  ctx.restore();
}
