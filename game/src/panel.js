// Draws one whole print of the workshop: the wall with its pegboard, the dado rail, the floor boards,
// the shelf the small things stand on, and then every prop in the order the bench lists them. The left
// and right prints are this same function over two prop lists, so the pair is identical except where
// a change was applied — never a second artist.
import { PAINT, ROOM_TINT, inkRect, roundRectPath } from './theme.js';
import { paintProp } from './props.js';

/** The painted shell of the workshop, always the same, so both prints share it stroke for stroke. */
function paintRoom(ctx, scene) {
  const tint = ROOM_TINT[scene.tint] ?? ROOM_TINT.seven;
  const size = 600;
  const railY = 366;

  ctx.fillStyle = tint.wall[0];
  ctx.fillRect(0, 0, size, size);
  // A band of light falling from the upper left.
  ctx.fillStyle = tint.wall[2];
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(size * 0.66, 0);
  ctx.lineTo(size * 0.3, railY);
  ctx.lineTo(0, railY);
  ctx.closePath();
  ctx.fill();

  // The pegboard: a lighter panel of holes where the tools hang.
  ctx.beginPath();
  roundRectPath(ctx, 226, 60, 300, 200, 10);
  ctx.fillStyle = tint.wall[1];
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#22303a';
  ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  for (let row = 0; row < 6; row += 1) {
    for (let column = 0; column < 10; column += 1) {
      ctx.beginPath();
      ctx.arc(244 + column * 29, 80 + row * 30, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Dado rail, then the floor boards.
  ctx.fillStyle = tint.trim;
  ctx.fillRect(0, railY, size, 24);
  ctx.strokeStyle = '#22303a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, railY + 0.5);
  ctx.lineTo(size, railY + 0.5);
  ctx.moveTo(0, railY + 24.5);
  ctx.lineTo(size, railY + 24.5);
  ctx.stroke();

  ctx.fillStyle = tint.floor[0];
  ctx.fillRect(0, railY + 26, size, size - railY - 26);
  ctx.strokeStyle = tint.floor[1];
  ctx.lineWidth = 2.5;
  for (let index = 0; index < 9; index += 1) {
    const x = -60 + index * 82;
    ctx.beginPath();
    ctx.moveTo(x, railY + 26);
    ctx.lineTo(x + 44, size);
    ctx.stroke();
  }
  ctx.strokeStyle = '#22303a';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, railY + 26.5);
  ctx.lineTo(size, railY + 26.5);
  ctx.stroke();

  // The shelf the small things stand on, with its two brackets.
  const shelf = scene.shelf;
  ctx.fillStyle = tint.floor[2];
  ctx.fillRect(shelf.from, shelf.y, shelf.to - shelf.from, 15);
  inkRect(ctx, shelf.from, shelf.y, shelf.to - shelf.from, 15, null, 3.5, 2);
  ctx.fillStyle = PAINT.wood[1];
  for (const bx of [shelf.from + 26, shelf.to - 34]) {
    ctx.beginPath();
    ctx.moveTo(bx, shelf.y + 15);
    ctx.lineTo(bx + 10, shelf.y + 15);
    ctx.lineTo(bx + 3, shelf.y + 40);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#22303a';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // The light that makes it a room, and a vignette so the print has edges the eye can feel.
  const wash = ctx.createLinearGradient(0, 0, size * 0.9, size);
  wash.addColorStop(0, tint.wash);
  wash.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, size, size);
  const vignette = ctx.createRadialGradient(size / 2, size / 2, size * 0.36, size / 2, size / 2, size * 0.8);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, tint.vignette);
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, size, size);
}

/** Paints one whole print: the shell, then each prop, back to front as the bench lists them. */
export function paintPanel(ctx, scene, props) {
  paintRoom(ctx, scene);
  for (const prop of props) paintProp(ctx, prop);
}
