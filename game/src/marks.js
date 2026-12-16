// The marks a hunt leaves: a numbered ring on both prints for every find, a dashed ring for the one a
// hint is showing, and a cross where a click missed. All drawn in picture coordinates and clipped.
import { INK, PAINT, PANEL_SIZE, inkCircle, inkPath, inkText, FONT_SANS } from './theme.js';

/** A ring on a found difference: white halo, ink stroke, amber stroke, and the find's number. */
export function paintFoundMark(ctx, ring, number, age) {
  const grow = Math.min(1, Math.max(0, age) / 0.22);
  const radius = ring.r * (0.64 + 0.36 * grow);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,255,255,0.82)';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.arc(ring.cx, ring.cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(ring.cx, ring.cy, radius, -Math.PI * 0.62, Math.PI * 1.1);
  ctx.stroke();
  ctx.strokeStyle = PAINT.amber[0];
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(ring.cx, ring.cy, radius, -Math.PI * 0.62, Math.PI * 1.1);
  ctx.stroke();
  // The badge sits on the ring's lower left, kept inside the print.
  const bx = Math.min(PANEL_SIZE - 18, Math.max(18, ring.cx - radius * 0.76));
  const by = Math.max(18, ring.cy - radius * 0.76);
  inkCircle(ctx, bx, by, 15 * grow, PAINT.amber[0], 3);
  if (grow > 0.6) inkText(ctx, String(number), bx, by + 1, { font: FONT_SANS, size: 18, fill: INK, outline: false });
  ctx.restore();
}

/** The hint's ring: dashed, pulsing inward, in teal so it never reads as a find. */
export function paintHintMark(ctx, ring, pulse) {
  const radius = ring.r * (1.06 + 0.1 * Math.sin(pulse * 5));
  ctx.save();
  ctx.setLineDash([11, 8]);
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.arc(ring.cx, ring.cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PAINT.teal[0];
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();
}

/** A miss: two crossed strokes and a fading wash, drawn where the click landed. */
export function paintMissMark(ctx, x, y, age) {
  const fade = Math.max(0, 1 - age / 0.7);
  if (fade <= 0) return;
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 16);
  ctx.lineTo(x + 16, y + 16);
  ctx.moveTo(x + 16, y - 16);
  ctx.lineTo(x - 16, y + 16);
  ctx.stroke();
  ctx.strokeStyle = PAINT.coral[0];
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.restore();
}

/** Sparkles thrown outward from a find: the small reward for a click that was right. */
export function paintSparkle(ctx, ring, age) {
  const life = 0.5;
  if (age >= life || age < 0) return;
  const t = age / life;
  ctx.save();
  ctx.globalAlpha = (1 - t) * 0.95;
  ctx.lineCap = 'round';
  for (let index = 0; index < 8; index += 1) {
    const angle = (index / 8) * Math.PI * 2;
    const from = ring.r * 0.55 + t * ring.r * 0.9;
    const to = from + 12 * (1 - t);
    inkPath(
      ctx,
      (path) => {
        path.moveTo(ring.cx + Math.cos(angle) * from, ring.cy + Math.sin(angle) * from);
        path.lineTo(ring.cx + Math.cos(angle) * to, ring.cy + Math.sin(angle) * to);
      },
      null,
      4 - t * 2,
    );
    ctx.strokeStyle = index % 2 === 0 ? PAINT.amber[2] : '#ffffff';
    ctx.stroke();
  }
  ctx.restore();
}

/** Draws every mark for the current print, clipped to its own square. */
export function paintMarks(ctx, view) {
  const { finds, hint, misses } = view;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, PANEL_SIZE, PANEL_SIZE);
  ctx.clip();
  for (const find of finds) paintFoundMark(ctx, find.ring, find.n, find.age);
  for (const find of finds) paintSparkle(ctx, find.ring, find.age);
  if (hint) paintHintMark(ctx, hint.ring, hint.pulse);
  for (const miss of misses) paintMissMark(ctx, miss.x, miss.y, miss.age);
  ctx.restore();
}
