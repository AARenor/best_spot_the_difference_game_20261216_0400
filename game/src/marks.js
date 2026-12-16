// The marks laid over a picture: the found ring with its numbered badge, the
// hint's dashed ring, a fading miss cross, and a sparkle for a fresh find.
// All of these draw in panel coordinates and are called once per panel, so a
// find shows on both prints in the same place.

import { PALETTE, INK, inkCircle, inkLine, inkPath, rr, FONT_SANS } from './theme.js';

export function foundRing(ctx, cx, cy, r, n, pulse = 0) {
  ctx.save();
  const rr2 = r + pulse;
  // white halo
  ctx.beginPath();
  ctx.arc(cx, cy, rr2 + 5, 0, Math.PI * 2);
  ctx.lineWidth = 9;
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.stroke();
  // ink stroke
  ctx.beginPath();
  ctx.arc(cx, cy, rr2 + 5, 0, Math.PI * 2);
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  // amber stroke inside it
  ctx.beginPath();
  ctx.arc(cx, cy, rr2, 0, Math.PI * 2);
  ctx.lineWidth = 4.2;
  ctx.strokeStyle = PALETTE.amber;
  ctx.stroke();
  ctx.restore();

  // number badge, up and to the right of the ring, kept on the print so a ring
  // near a corner never pushes its number off the paper
  const pad = 16;
  const bx = Math.min(560 - pad, Math.max(pad, cx + rr2 * 0.72));
  const by = Math.min(560 - pad, Math.max(pad, cy - rr2 * 0.78));
  ctx.save();
  ctx.beginPath();
  ctx.arc(bx, by, 13, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.amber;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = `bold 15px ${FONT_SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(n), bx, by + 0.5);
  ctx.restore();
}

export function hintRing(ctx, cx, cy, r, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.beginPath();
  ctx.arc(cx, cy, r + 8, 0, Math.PI * 2);
  ctx.setLineDash([9, 7]);
  ctx.lineWidth = 9;
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r + 8, 0, Math.PI * 2);
  ctx.setLineDash([9, 7]);
  ctx.lineWidth = 4;
  ctx.strokeStyle = PALETTE.sky;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

export function missCross(ctx, x, y, life) {
  const a = Math.max(0, Math.min(1, life));
  const s = 15 + (1 - a) * 7;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.beginPath();
  ctx.arc(x, y, 19, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.strokeStyle = PALETTE.red;
  ctx.lineCap = 'round';
  inkLine(ctx, x - s, y - s, x + s, y + s, 5, PALETTE.red);
  inkLine(ctx, x + s, y - s, x - s, y + s, 5, PALETTE.red);
  ctx.restore();
}

export function sparkle(ctx, x, y, t) {
  // t goes 1 -> 0 as the sparkle lives out.
  const a = Math.max(0, Math.min(1, t));
  ctx.save();
  ctx.globalAlpha = a;
  ctx.translate(x, y);
  const r = 10 + (1 - a) * 16;
  for (let i = 0; i < 4; i += 1) {
    ctx.save();
    ctx.rotate((i / 4) * Math.PI * 2 + (1 - a));
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(2.6, -2.6);
    ctx.lineTo(0, 0);
    ctx.lineTo(-2.6, -2.6);
    ctx.closePath();
    ctx.fillStyle = PALETTE.amber;
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// A little magnifier lens showing a zoomed patch of the picture under it.
export function lens(ctx, drawUnder, x, y, r, scale) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.translate(-x, -y);
  drawUnder();
  ctx.restore();
  // glass tint and rim
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(210,235,255,0.12)';
  ctx.fill();
  ctx.lineWidth = 9;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
  // handle
  ctx.save();
  const hx = x + r * 0.7;
  const hy = y + r * 0.7;
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.lineTo(hx + 26, hy + 26);
  ctx.lineCap = 'round';
  ctx.lineWidth = 15;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.stroke();
  ctx.lineWidth = 10;
  ctx.strokeStyle = PALETTE.amber;
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
}
