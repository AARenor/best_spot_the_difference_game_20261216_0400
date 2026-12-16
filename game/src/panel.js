// One whole picture of the workshop: wall, pegboard with hooks, wainscot, floor,
// shelf, then the props in their list order. 560x560 logical panel coordinates;
// the caller has already translated and clipped.

import { PALETTE, INK, plate, inkPath, inkCircle, inkLine, shade } from './theme.js';
import { paintProp } from './props.js';
import { FURNITURE } from './scenes.js';

export const PANEL_SIZE = 560;

export function paintRoom(ctx, scene) {
  const S = PANEL_SIZE;
  // Wall, with a soft vertical wash so it is not a dead flat field.
  const g = ctx.createLinearGradient(0, 0, 0, FURNITURE.floorY);
  g.addColorStop(0, scene.wall);
  g.addColorStop(1, scene.wallLow || scene.wall);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);

  // Wall boards: faint vertical seams, ink-light.
  ctx.save();
  ctx.globalAlpha = 0.16;
  for (let x = 56; x < S; x += 56) inkLine(ctx, x, 0, x, FURNITURE.floorY, 2, PALETTE.white);
  ctx.restore();

  // Skirting board where wall meets floor.
  ctx.fillStyle = shade(scene.wall, -0.35);
  ctx.fillRect(0, FURNITURE.floorY - 16, S, 16);
  inkLine(ctx, 0, FURNITURE.floorY - 16, S, FURNITURE.floorY - 16, 3, INK);
  inkLine(ctx, 0, FURNITURE.floorY, S, FURNITURE.floorY, 3, INK);

  // Pegboard.
  const pg = FURNITURE.peg;
  plate(ctx, pg.x, pg.y, pg.w, pg.h, scene.peg, 8, 3);
  ctx.save();
  ctx.globalAlpha = 0.55;
  for (let y = pg.y + 22; y < pg.y + pg.h - 10; y += 26) {
    for (let x = pg.x + 20; x < pg.x + pg.w - 10; x += 26) {
      inkCircle(ctx, x, y, 3.4, scene.pegHole, 0);
    }
  }
  ctx.restore();
  // Hooks along a rail.
  inkLine(ctx, pg.x + 12, pg.y + 44, pg.x + pg.w - 12, pg.y + 44, 3, INK);
  for (const hx of [pg.x + 52, pg.x + 116, pg.x + 180]) {
    inkPath(ctx, (c) => {
      c.moveTo(hx, pg.y + 44);
      c.lineTo(hx, pg.y + 58);
      c.quadraticCurveTo(hx, pg.y + 66, hx + 8, pg.y + 64);
    }, null, 3);
  }

  // Shelf plank with two brackets.
  const sh = FURNITURE.shelf;
  ctx.fillStyle = shade(scene.floor, -0.42);
  for (const bx of [sh.x + 30, sh.x + sh.w - 44]) {
    inkPath(ctx, (c) => {
      c.moveTo(bx, sh.y + sh.h);
      c.lineTo(bx + 8, sh.y + sh.h);
      c.lineTo(bx + 8, sh.y + sh.h + 20);
      c.lineTo(bx, sh.y + sh.h + 30);
      c.closePath();
    }, shade(scene.shelf, -0.4), 2);
  }
  plate(ctx, sh.x, sh.y, sh.w, sh.h, scene.shelf, 3, 3);
  inkLine(ctx, sh.x + 4, sh.y + 4, sh.x + sh.w - 4, sh.y + 4, 2, shade(scene.shelf, 0.35));

  // Floor boards.
  ctx.fillStyle = scene.floor;
  ctx.fillRect(0, FURNITURE.floorY, S, S - FURNITURE.floorY);
  ctx.save();
  ctx.globalAlpha = 0.75;
  for (let y = FURNITURE.floorY + 34; y < S; y += 34) inkLine(ctx, 0, y, S, y, 2, scene.floorLine);
  ctx.restore();
  // A floor shadow band under the props, keeping the floor from floating.
  const fg = ctx.createLinearGradient(0, FURNITURE.floorY, 0, S);
  fg.addColorStop(0, 'rgba(0,0,0,0.10)');
  fg.addColorStop(0.35, 'rgba(0,0,0,0)');
  fg.addColorStop(1, 'rgba(0,0,0,0.08)');
  ctx.fillStyle = fg;
  ctx.fillRect(0, FURNITURE.floorY, S, S - FURNITURE.floorY);
}

// Contact shadows, drawn once under everything on the floor so props sit down.
function paintFloorShadows(ctx, props) {
  ctx.save();
  ctx.fillStyle = 'rgba(34,48,58,0.20)';
  for (const prop of props) {
    if (prop.hidden) continue;
    if (prop.y < FURNITURE.floorY + 60) continue;
    if (prop.kind === 'lamp' || prop.kind === 'clock' || prop.kind === 'poster') continue;
    const w = prop.kind === 'stand' ? 62 : prop.kind === 'wheel' ? 54 : 44;
    ctx.beginPath();
    ctx.ellipse(prop.x + (prop.shift || 0), prop.y - 2, w * (prop.scale || 1), 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function paintScene(ctx, scene, props) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, PANEL_SIZE, PANEL_SIZE);
  ctx.clip();
  paintRoom(ctx, scene);
  paintFloorShadows(ctx, props);
  for (const prop of props) paintProp(ctx, prop);
  // A vignette to hold the eye in, very light.
  const v = ctx.createRadialGradient(PANEL_SIZE / 2, PANEL_SIZE / 2, PANEL_SIZE * 0.34, PANEL_SIZE / 2, PANEL_SIZE / 2, PANEL_SIZE * 0.78);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(20,28,36,0.30)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, PANEL_SIZE, PANEL_SIZE);
  ctx.restore();
}
