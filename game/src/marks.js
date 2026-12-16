// The marks a hunt leaves: a numbered ring on both panels for every find, a dashed ring for the one a
// hint is showing, a cross where a click missed, and the sparkle a fresh find throws off. Everything
// here is drawn in panel coordinates and clipped to the panel, so a mark on the edge never spills.
import { INK, PAINT, SCENE, inkCircle, inkPath, inkText, FONT_SANS } from './theme.js';

/** A ring on a found difference: two arcs round the change and the find's number in a badge. */
export function paintFoundMark(ctx, change, number, age) {
  const grow = Math.min(1, age / 0.22);
  const radius = change.r * (0.62 + 0.38 * grow);
  ctx.save();
  ctx.lineCap = 'round';
  // A pale halo first, so the ring reads on both a light jar and a dark floor.
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.arc(change.x, change.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  // The ink edge, then the amber stroke inside it: two colours, so the ring survives a shrink.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(change.x, change.y, radius, -Math.PI * 0.62, Math.PI * 1.1);
  ctx.stroke();
  ctx.strokeStyle = PAINT.amber[0];
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(change.x, change.y, radius, -Math.PI * 0.62, Math.PI * 1.1);
  ctx.stroke();
  // The badge sits on the ring's lower right, and grows in with the ring.
  const bx = change.x + radius * 0.78;
  const by = change.y - radius * 0.78;
  inkCircle(ctx, bx, by, 14 * grow, PAINT.amber[0], 3);
  if (grow > 0.6) inkText(ctx, String(number), bx, by + 1, { font: FONT_SANS, size: 17, fill: INK, outline: false, weight: 'bold' });
  ctx.restore();
}

/** The hint's ring: dashed, pulsing inward, in the room's accent rather than the find's amber. */
export function paintHintMark(ctx, change, pulse) {
  const radius = change.r * (1.06 + 0.1 * Math.sin(pulse * 5));
  ctx.save();
  ctx.setLineDash([11, 8]);
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(change.x, change.y, radius, 0, Math.PI * 2);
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
  ctx.strokeStyle = PAINT.coral[0];
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 15, y - 15);
  ctx.lineTo(x + 15, y + 15);
  ctx.moveTo(x + 15, y - 15);
  ctx.lineTo(x - 15, y + 15);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();
}

/** Sparkles thrown outward from a find, the small reward for a click that was right. */
export function paintSparkle(ctx, change, age) {
  const life = 0.55;
  if (age >= life) return;
  const t = age / life;
  ctx.save();
  ctx.globalAlpha = (1 - t) * 0.95;
  for (let index = 0; index < 8; index += 1) {
    const angle = (index / 8) * Math.PI * 2 + change.id;
    const from = change.r * 0.5 + t * change.r * 0.9;
    const to = from + 12 * (1 - t);
    inkPath(
      ctx,
      (path) => {
        path.moveTo(change.x + Math.cos(angle) * from, change.y + Math.sin(angle) * from);
        path.lineTo(change.x + Math.cos(angle) * to, change.y + Math.sin(angle) * to);
      },
      null,
      4 - t * 2,
    );
    ctx.strokeStyle = index % 2 === 0 ? PAINT.amber[2] : '#ffffff';
    ctx.stroke();
  }
  ctx.restore();
}

/** Draws every mark for the current panel, clipped to the panel's own square. */
export function paintMarks(ctx, view) {
  const { finds, hint, misses } = view;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, SCENE.width, SCENE.height);
  ctx.clip();
  for (const find of finds) paintFoundMark(ctx, find.change, find.number, find.age);
  for (const find of finds) paintSparkle(ctx, find.change, find.age);
  if (hint) paintHintMark(ctx, hint.change, hint.pulse);
  for (const miss of misses) paintMissMark(ctx, miss.x, miss.y, miss.age);
  ctx.restore();
}
