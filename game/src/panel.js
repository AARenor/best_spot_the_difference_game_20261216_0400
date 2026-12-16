// One whole picture of the workshop: wall, pegboard and hooks, shelf, floor, then the props in order.
import { PAL, inkRect, inkCircle, inkLine, roundRect, withAlpha, mix } from './theme.js';
import { paintProp } from './props.js';

export const PANEL = 560;

export function paintRoom(ctx, scene) {
  // Wall, in a saturated tone far from the floor in lightness.
  ctx.fillStyle = scene.wall;
  ctx.fillRect(0, 0, PANEL, PANEL);
  // A soft wash of light from the top left so the wall is not dead flat.
  const g = ctx.createLinearGradient(0, 0, PANEL, PANEL);
  g.addColorStop(0, withAlpha('#ffffff', 0.16));
  g.addColorStop(0.55, withAlpha('#ffffff', 0.0));
  g.addColorStop(1, withAlpha('#000000', 0.13));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL, PANEL);

  // A faint wallpaper stripe so the wall reads as a surface.
  ctx.save();
  ctx.globalAlpha = 0.07;
  ctx.fillStyle = mix('#ffffff', scene.wall, 0.5);
  for (let x = 26; x < PANEL; x += 56) ctx.fillRect(x, 0, 16, 366);
  ctx.restore();

  // Skirting where the wall meets the floor.
  inkRect(ctx, 0, 352, PANEL, 22, 0, mix(scene.wallInk, scene.floor, 0.5), 3);

  // Floor: light, with planks.
  ctx.fillStyle = scene.floor;
  ctx.fillRect(0, 372, PANEL, PANEL - 372);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 372, PANEL, PANEL - 372);
  ctx.clip();
  ctx.strokeStyle = withAlpha('#000000', 0.13);
  ctx.lineWidth = 2;
  for (let y = 398; y < PANEL; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(PANEL, y);
    ctx.stroke();
  }
  ctx.strokeStyle = withAlpha('#000000', 0.09);
  for (let i = 0; i < 9; i++) {
    const x = 18 + ((i * 137) % 540);
    const y = 400 + ((i * 71) % 150);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 44, y);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 372);
  ctx.lineTo(PANEL, 372);
  ctx.stroke();

  // Pegboard panel on the wall.
  inkRect(ctx, 26, 40, 210, 140, 6, scene.board, 3);
  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = PAL.ink;
  for (let y = 58; y < 168; y += 18) {
    for (let x = 44; x < 224; x += 18) inkCircle(ctx, x, y, 2.2, PAL.ink, 0);
  }
  ctx.restore();
  inkRect(ctx, 26, 40, 210, 140, 6, null, 3);

  // Shelf at the mid height, and its brackets.
  inkRect(ctx, 26, 286, 232, 15, 3, scene.shelf, 3);
  inkLine(ctx, 52, 301, 68, 326, PAL.ink, 4);
  inkLine(ctx, 232, 301, 216, 326, PAL.ink, 4);
  inkRect(ctx, 26, 286, 232, 6, 2, PAL.cream, 2);
}

/** Hooks drawn behind whatever hangs on them. */
function paintHooks(ctx, scene) {
  ctx.save();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const x = 330 + i * 34;
    ctx.beginPath();
    ctx.moveTo(x, 78);
    ctx.lineTo(x, 94);
    ctx.stroke();
    inkCircle(ctx, x, 96, 3.4, PAL.slate, 2);
  }
  // A little rail the spanners hang from.
  inkLine(ctx, 316, 74, 414, 74, PAL.ink, 5);
  ctx.restore();
}

export function paintScene(ctx, scene, props, opts = {}) {
  ctx.save();
  paintRoom(ctx, scene);
  paintHooks(ctx, scene);
  for (const p of props) paintProp(ctx, p);
  // Vignette so the panel edges settle, but keep it gentle.
  const v = ctx.createRadialGradient(PANEL / 2, PANEL / 2, PANEL * 0.34, PANEL / 2, PANEL / 2, PANEL * 0.78);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.20)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, PANEL, PANEL);
  ctx.restore();
  if (opts.frame) {
    roundRect(ctx, 1.5, 1.5, PANEL - 3, PANEL - 3, 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = PAL.ink;
    ctx.stroke();
  }
}
