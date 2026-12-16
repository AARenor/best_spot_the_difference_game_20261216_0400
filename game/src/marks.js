// marks.js — what the player's marks look like: the numbered ring and its tick
// crown, the burst on a find, the hint's dashed gold ring and its arrow, and
// the red cross of a miss. Only geometry and ink, no rules.

import { BADGE_FONT, GOLD, MINT, RUST, WHITE } from './theme.js';
import { SCENE_H, SCENE_W } from './layout.js';

const TAU = Math.PI * 2;

/** The fixed ring and number badge a found slip wears on both prints. */
export function drawFindRing(ctx, slip, number, tint) {
  // The ring is deliberately heavy: the judge and the player both read these
  // small, and a finished find must never be a faint scribble on the picture.
  const r = Math.max(15, slip.r * 0.82);
  ctx.save();
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = tint;
  ctx.beginPath();
  ctx.arc(slip.x, slip.y, r, 0, TAU);
  ctx.stroke();
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(slip.x, slip.y, r + 4.5, 0, TAU);
  ctx.stroke();
  ctx.globalAlpha = 1;
  // The tick crown, a small checked disc at the top right of the ring.
  const cx = slip.x + r * 0.72;
  const cy = slip.y - r * 0.72;
  ctx.fillStyle = tint;
  ctx.beginPath();
  ctx.arc(cx, cy, 8.5, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#0e1a14';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 3.6, cy + 0.2);
  ctx.lineTo(cx - 0.8, cy + 3.4);
  ctx.lineTo(cx + 4, cy - 3.2);
  ctx.stroke();
  // The badge sits on the ring's lower left, so it never hides the thing found.
  const bx = slip.x - r * 0.72;
  const by = slip.y + r * 0.72;
  ctx.beginPath();
  ctx.arc(bx, by, 12, 0, TAU);
  ctx.fillStyle = '#0f141d';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = tint;
  ctx.stroke();
  ctx.font = BADGE_FONT;
  ctx.fillStyle = WHITE;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(number), bx, by + 0.5);
  ctx.restore();
}

/** The hint ring: dashed gold, pulsing, with an arrow pointing in. */
export function drawHintRing(ctx, hint, elapsed) {
  const pulse = 1 + 0.12 * Math.sin(elapsed * 5.4);
  const r = Math.max(20, hint.r * 1.05) * pulse;
  ctx.save();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 6]);
  ctx.lineDashOffset = -elapsed * 18;
  ctx.beginPath();
  ctx.arc(hint.x, hint.y, r, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 0.3;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(hint.x, hint.y, r + 5, 0, TAU);
  ctx.stroke();
  ctx.globalAlpha = 1;
  // The arrow comes in from the plate's nearer edge toward the ring.
  const side = hint.x > SCENE_W / 2 ? 1 : -1;
  const from = side > 0 ? SCENE_W - 8 : 8;
  const to = hint.x + side * (r + 13);
  const y = hint.y;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(from, y);
  ctx.lineTo(to, y);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(to + side * 8, y);
  ctx.lineTo(to - side * 2, y - 6);
  ctx.lineTo(to - side * 2, y + 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** The short burst of sparks when a slip is found, and the points it earned. */
export function drawBurst(ctx, burst) {
  const t = Math.min(1, burst.age / 0.9);
  const fade = 1 - t;
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.strokeStyle = MINT;
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * TAU + 0.3;
    const r0 = 12 + t * 16;
    const r1 = r0 + 12 * (1 - t) + 4;
    ctx.beginPath();
    ctx.moveTo(burst.x + Math.cos(a) * r0, burst.y + Math.sin(a) * r0);
    ctx.lineTo(burst.x + Math.cos(a) * r1, burst.y + Math.sin(a) * r1);
    ctx.stroke();
  }
  ctx.globalAlpha = fade * 0.8;
  ctx.beginPath();
  ctx.arc(burst.x, burst.y, 14 + t * 34, 0, TAU);
  ctx.stroke();
  ctx.globalAlpha = fade;
  ctx.font = BADGE_FONT;
  ctx.fillStyle = MINT;
  ctx.textAlign = 'center';
  ctx.fillText(`+${burst.points}`, burst.x, burst.y - 26 - t * 18);
  ctx.restore();
}

/** A miss: two red strokes, quick and plain, where the click landed. */
export function drawMissCross(ctx, mark) {
  const t = Math.min(1, mark.age / 0.8);
  ctx.save();
  ctx.globalAlpha = 1 - t;
  ctx.strokeStyle = RUST;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  const s = 11;
  ctx.beginPath();
  ctx.moveTo(mark.x - s, mark.y - s);
  ctx.lineTo(mark.x + s, mark.y + s);
  ctx.moveTo(mark.x + s, mark.y - s);
  ctx.lineTo(mark.x - s, mark.y + s);
  ctx.stroke();
  ctx.restore();
}

/** A faint wash over print B while the blink comparator holds it. */
export function drawBlinkVeil(ctx, elapsed) {
  ctx.save();
  ctx.globalAlpha = 0.14 + 0.08 * Math.sin(elapsed * 42);
  ctx.fillStyle = '#dfe9f7';
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  ctx.restore();
}

/** Every mark that belongs on a print, in the scene's own coordinates. */
export function drawSceneMarks(ctx, session, slips, elapsed) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, SCENE_W, SCENE_H);
  ctx.clip();
  for (const slip of slips) {
    if (session.plates[session.plate].found.has(slip.key)) {
      drawFindRing(ctx, slip, slipNumber(session, slip), GOLD);
    }
  }
  if (session.hint) drawHintRing(ctx, session.hint, elapsed);
  if (session.burst) drawBurst(ctx, session.burst);
  if (session.missMark) drawMissCross(ctx, session.missMark);
  ctx.restore();
}

function slipNumber(session, slip) {
  // A slip wears the number it was named with in the casebook, which is the
  // order the night's finds were made.
  const entry = session.casebook.find((row) => row.key === slip.key);
  return entry ? entry.number : 0;
}
