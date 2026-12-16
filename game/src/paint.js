// The few canvas primitives every other painter shares: rounded rectangles, circles,
// soft light, wood grain and the stitched edge a print has. No drawing of its own.

export function rr(ctx, x, y, w, h, r) {
  const k = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + k, y);
  ctx.lineTo(x + w - k, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + k);
  ctx.lineTo(x + w, y + h - k);
  ctx.quadraticCurveTo(x + w, y + h, x + w - k, y + h);
  ctx.lineTo(x + k, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - k);
  ctx.lineTo(x, y + k);
  ctx.quadraticCurveTo(x, y, x + k, y);
  ctx.closePath();
}

export function fillRR(ctx, x, y, w, h, r, color) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

export function circle(ctx, cx, cy, r) {
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.closePath();
}

export function fillCircle(ctx, cx, cy, r, color) {
  circle(ctx, cx, cy, r);
  ctx.fillStyle = color;
  ctx.fill();
}

/** A soft lamp or firelight: concentric discs fading out, drawn additively over the scene. */
export function glow(ctx, cx, cy, r, color, alpha) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Grain lines along a plank face, so wide flat wood does not read as a plastic block. */
export function grain(ctx, x, y, w, h, color, rows = 5) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.5;
  for (let i = 1; i <= rows; i += 1) {
    const yy = y + (h * i) / (rows + 1) + ((i % 2) * 2 - 1);
    ctx.beginPath();
    ctx.moveTo(x + 2, yy);
    for (let k = 1; k <= 4; k += 1) {
      ctx.lineTo(x + (w * k) / 4, yy + ((k % 2) * 2 - 1) * 1.6);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** The dark stitched border that makes a painted panel read as a print on card. */
export function stitch(ctx, x, y, w, h, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.setLineDash([6, 5]);
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.restore();
}
