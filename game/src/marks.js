// marks.js — what the hunt draws over the photographs: the ring and its number
// badge on both prints, the dashed gold hint ring, the burst on a find and the
// red cross on a miss.

import { UI, FONTS, clockText } from './theme.js';
import { sceneRect } from './layout.js';

export function ringNumber(ctx, x, y, r, number, born, clock) {
  const grow = Math.min(1, (clock - born) / 0.22);
  const radius = r * (0.55 + 0.45 * grow);
  ctx.save();
  ctx.lineWidth = 3;
  ctx.strokeStyle = UI.red;
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 4;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = 'rgba(255,246,224,0.85)';
  ctx.beginPath();
  ctx.arc(x, y, radius + 3, 0, Math.PI * 2);
  ctx.stroke();
  // The badge sits on the ring's lower left, so it never hides the change.
  const bx = x - radius * 0.72;
  const by = y + radius * 0.78;
  ctx.shadowBlur = 0;
  ctx.fillStyle = UI.red;
  ctx.beginPath();
  ctx.arc(bx, by, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6e0';
  ctx.beginPath();
  ctx.arc(bx, by, 10.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '700 13px "Courier New", monospace';
  ctx.fillStyle = UI.red;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(number), bx, by + 0.5);
  ctx.restore();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

export function hintRing(ctx, x, y, r, glow, clock) {
  const wobble = 1 + 0.06 * Math.sin(clock * 7);
  ctx.save();
  ctx.globalAlpha = 0.45 + 0.55 * glow;
  ctx.strokeStyle = UI.gold;
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 6]);
  ctx.lineDashOffset = -clock * 26;
  ctx.beginPath();
  ctx.arc(x, y, (r + 13) * wobble, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineWidth = 1.2;
  ctx.globalAlpha = 0.8;
  ctx.beginPath();
  ctx.arc(x, y, (r + 20) * wobble, 0, Math.PI * 2);
  ctx.stroke();
  // A short arrow pointing in from above, so the ring is not the only cue.
  const ay = y - (r + 34);
  ctx.globalAlpha = 0.5 + 0.5 * glow;
  ctx.fillStyle = UI.gold;
  ctx.beginPath();
  ctx.moveTo(x, ay + 13);
  ctx.lineTo(x - 7, ay);
  ctx.lineTo(x + 7, ay);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function burst(ctx, x, y, age) {
  if (age < 0 || age > 0.9) return;
  const t = age / 0.9;
  ctx.save();
  ctx.globalAlpha = (1 - t) * 0.8;
  ctx.strokeStyle = '#ffe3a2';
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2 + age * 2;
    const r0 = 9 + t * 16;
    const r1 = r0 + 7 + t * 9;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0);
    ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
    ctx.stroke();
  }
  ctx.restore();
}

export function missCross(ctx, x, y, age) {
  if (age < 0 || age > 0.75) return;
  const t = age / 0.75;
  ctx.save();
  ctx.globalAlpha = 1 - t;
  ctx.strokeStyle = UI.red;
  ctx.lineWidth = 3;
  const s = 11 + t * 3;
  ctx.beginPath();
  ctx.moveTo(x - s, y - s);
  ctx.lineTo(x + s, y + s);
  ctx.moveTo(x + s, y - s);
  ctx.lineTo(x - s, y + s);
  ctx.stroke();
  ctx.restore();
}

// All the marks of one photograph, moved into its scene rectangle.
export function paintMarks(ctx, session, side, clock) {
  const rect = sceneRect(side);
  const { state } = session;
  ctx.save();
  ctx.translate(rect.x, rect.y);
  for (const mark of state.marks) {
    if (mark.plate !== state.plateIndex) continue;
    ringNumber(ctx, mark.x, mark.y, mark.r, mark.number, mark.at, clock);
  }
  if (session.hintOn() && state.hint && state.hint.plate === state.plateIndex) {
    const glow = 0.5 + 0.5 * Math.sin(clock * 6);
    hintRing(ctx, state.hint.x, state.hint.y, state.hint.r, glow, clock);
  }
  for (const b of state.bursts) burst(ctx, b.x, b.y, clock - b.at);
  for (const m of state.misses) {
    if (m.side !== side) continue;
    missCross(ctx, m.x, m.y, clock - (m.until - 0.7));
  }
  ctx.restore();
}

export function markCount(session) {
  const { state } = session;
  return state.marks.filter((m) => m.plate === state.plateIndex).length;
}

export function clockForMeter(seconds) {
  return clockText(seconds);
}
