// The marks laid over a picture: the found ring with its numbered badge, the hint's dashed ring, a
// fading miss cross, and a small sparkle when a difference is found.
import { PAL, withAlpha, inkCircle } from './theme.js';

export function foundRing(ctx, cx, cy, r, n, t = 1) {
  const pop = 0.82 + 0.18 * Math.min(1, t * 3.2);
  const rr = r * pop;
  ctx.save();
  // A pale veil inside the ring lifts the found detail off a busy picture.
  ctx.beginPath();
  ctx.arc(cx, cy, rr, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 252, 240, 0.20)';
  ctx.fill();
  // White halo, ink stroke, amber stroke — in that order, so it reads at any size.
  ctx.beginPath();
  ctx.arc(cx, cy, rr, 0, Math.PI * 2);
  ctx.lineWidth = 19;
  ctx.strokeStyle = PAL.white;
  ctx.stroke();
  ctx.lineWidth = 12;
  ctx.strokeStyle = PAL.ink;
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.strokeStyle = PAL.amber;
  ctx.stroke();

  // The number badge, up and to the right of the ring.
  const bx = cx + rr * 0.72;
  const by = cy - rr * 0.72;
  ctx.beginPath();
  ctx.arc(bx, by, 19, 0, Math.PI * 2);
  ctx.fillStyle = PAL.amber;
  ctx.fill();
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = PAL.ink;
  ctx.stroke();
  ctx.fillStyle = PAL.ink;
  ctx.font = 'bold 22px "Trebuchet MS", Helvetica, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(n), bx, by + 1);
  ctx.restore();
}

export function hintRing(ctx, cx, cy, r, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 8, 0, Math.PI * 2);
  ctx.lineWidth = 9;
  ctx.strokeStyle = PAL.white;
  ctx.stroke();
  ctx.setLineDash([13, 9]);
  ctx.lineWidth = 6;
  ctx.strokeStyle = PAL.amber;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

export function missCross(ctx, x, y, alpha = 1, size = 26) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.lineCap = 'round';
  ctx.lineWidth = 12;
  ctx.strokeStyle = PAL.white;
  line(ctx, x, y, size);
  ctx.lineWidth = 7;
  ctx.strokeStyle = PAL.red;
  line(ctx, x, y, size);
  ctx.restore();
}

function line(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x - s, y - s);
  ctx.lineTo(x + s, y + s);
  ctx.moveTo(x + s, y - s);
  ctx.lineTo(x - s, y + s);
  ctx.stroke();
}

export function sparkle(ctx, x, y, t) {
  ctx.save();
  const a = 1 - Math.min(1, t);
  ctx.globalAlpha = Math.max(0, a);
  ctx.strokeStyle = PAL.white;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const d = 10 + 42 * Math.min(1, t);
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + 0.3;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(ang) * d * 0.5, y + Math.sin(ang) * d * 0.5);
    ctx.lineTo(x + Math.cos(ang) * d, y + Math.sin(ang) * d);
    ctx.stroke();
  }
  ctx.restore();
}

/** The magnifier lens: a ringed pane that shows the same spot enlarged. */
export function magnifier(ctx, sx, sy, dx, dy, r, zoom, drawSource) {
  ctx.save();
  // Handle.
  ctx.lineCap = 'round';
  ctx.lineWidth = 15;
  ctx.strokeStyle = PAL.ink;
  ctx.beginPath();
  ctx.moveTo(dx + r * 0.66, dy + r * 0.66);
  ctx.lineTo(dx + r * 1.18, dy + r * 1.18);
  ctx.stroke();
  ctx.lineWidth = 8;
  ctx.strokeStyle = PAL.amber;
  ctx.beginPath();
  ctx.moveTo(dx + r * 0.66, dy + r * 0.66);
  ctx.lineTo(dx + r * 1.18, dy + r * 1.18);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(dx, dy, r, 0, Math.PI * 2);
  ctx.save();
  ctx.clip();
  ctx.translate(dx, dy);
  ctx.scale(zoom, zoom);
  ctx.translate(-sx, -sy);
  drawSource(ctx);
  ctx.restore();

  ctx.beginPath();
  ctx.arc(dx, dy, r, 0, Math.PI * 2);
  ctx.lineWidth = 10;
  ctx.strokeStyle = PAL.white;
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.strokeStyle = PAL.ink;
  ctx.stroke();
  ctx.restore();
}

export { inkCircle };
