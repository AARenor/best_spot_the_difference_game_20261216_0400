// Small canvas helpers. Each saves and restores, so alpha and blend mode
// come back the way the caller left them.

// Rounded-rect subpath only; radius clamps to half the short side.
export function rr(ctx, x, y, w, h, r) {
  ctx.save();
  const k = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + k, y);
  ctx.arcTo(x + w, y, x + w, y + h, k);
  ctx.arcTo(x + w, y + h, x, y + h, k);
  ctx.arcTo(x, y + h, x, y, k);
  ctx.arcTo(x, y, x + w, y, k);
  ctx.closePath();
  ctx.restore();
}

// Rounded rect, built and filled with one colour.
export function fillRR(ctx, x, y, w, h, r, color) {
  ctx.save();
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

// Circle subpath, full turn from -x to +x.
export function circle(ctx, cx, cy, r) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(0, r), 0, Math.PI * 2);
  ctx.restore();
}

// Filled circle.
export function fillCircle(ctx, cx, cy, r, color) {
  ctx.save();
  circle(ctx, cx, cy, r);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

// Additive radial halo: gradient disc drawn with 'lighter'.
export function glow(ctx, cx, cy, r, color, alpha) {
  ctx.save();
  const rad = Math.max(0.5, r);
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, rad, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// A few wandering plank seams across the given box.
export function grain(ctx, x, y, w, h, color, rows = 4) {
  ctx.save();
  const n = Math.max(1, Math.round(rows));
  const amp = Math.min(2.5, h / (n + 1) / 4);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  for (let i = 1; i <= n; i++) {
    const b = y + (h * i) / (n + 1);
    ctx.beginPath();
    ctx.moveTo(x, b);
    ctx.bezierCurveTo(x + w * 0.33, b - amp, x + w * 0.66, b + amp, x + w, b);
    ctx.stroke();
  }
  ctx.restore();
}

// Dashed inset border, like stitching on cloth.
export function stitch(ctx, x, y, w, h, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.strokeRect(x + 0.5, y + 0.5, Math.max(0, w - 1), Math.max(0, h - 1));
  ctx.restore();
}
