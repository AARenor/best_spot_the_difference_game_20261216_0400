// Draws one picture of the room into a 600x600 panel: the wall, the wainscot, the floor, the shelf and
// every prop in the order the room lists them. The left and right pictures are the same function over
// two prop lists, so the pair is identical except where a change was applied — never a second artist.
import { PAINT, ROOM_TINT, SCENE, inkRect } from './theme.js';
import { paintProp } from './props.js';

/** The painted shell of the room, always the same, so both panels share it stroke for stroke. */
function paintRoom(ctx, scene) {
  const tint = ROOM_TINT[scene.tint] ?? ROOM_TINT.morning;
  const { width, height } = SCENE;

  // Wall, with a soft band of light from the left.
  ctx.fillStyle = tint.wall[0];
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = tint.wall[2];
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(width * 0.62, 0);
  ctx.lineTo(width * 0.28, 372);
  ctx.lineTo(0, 372);
  ctx.closePath();
  ctx.fill();

  // Dado rail and wainscot.
  const railY = 372;
  ctx.fillStyle = tint.wall[1];
  ctx.fillRect(0, railY, width, 26);
  ctx.strokeStyle = '#22303a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, railY + 0.5);
  ctx.lineTo(width, railY + 0.5);
  ctx.moveTo(0, railY + 26.5);
  ctx.lineTo(width, railY + 26.5);
  ctx.stroke();
  // Panel mouldings along the wainscot.
  ctx.strokeStyle = tint.wall[1];
  ctx.lineWidth = 5;
  for (let index = 0; index < 5; index += 1) {
    ctx.strokeRect(26 + index * 118, railY + 6, 96, 14);
  }

  // Floor boards.
  ctx.fillStyle = tint.floor[0];
  ctx.fillRect(0, railY + 28, width, height - railY - 28);
  ctx.strokeStyle = tint.floor[1];
  ctx.lineWidth = 2.5;
  for (let index = 0; index < 9; index += 1) {
    const x = -60 + index * 82;
    ctx.beginPath();
    ctx.moveTo(x, railY + 28);
    ctx.lineTo(x + 44, height);
    ctx.stroke();
  }
  ctx.strokeStyle = '#22303a';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, railY + 28.5);
  ctx.lineTo(width, railY + 28.5);
  ctx.stroke();

  // The shelf the small things stand on.
  const shelf = scene.shelf;
  ctx.fillStyle = tint.floor[2];
  ctx.fillRect(shelf.from, shelf.y, shelf.to - shelf.from, 15);
  inkRect(ctx, shelf.from, shelf.y, shelf.to - shelf.from, 15, null, 3.5, 2);
  // Its two brackets.
  ctx.fillStyle = PAINT.wood[1];
  for (const bx of [shelf.from + 24, shelf.to - 34]) {
    ctx.beginPath();
    ctx.moveTo(bx, shelf.y + 15);
    ctx.lineTo(bx + 10, shelf.y + 15);
    ctx.lineTo(bx + 4, shelf.y + 40);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#22303a';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // The light that makes the room a room: a warm wash from the top left corner.
  const wash = ctx.createLinearGradient(0, 0, width * 0.9, height);
  wash.addColorStop(0, tint.wash);
  wash.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, width, height);

  // A vignette, so the panel has edges the eye can feel.
  const vignette = ctx.createRadialGradient(width / 2, height / 2, height * 0.36, width / 2, height / 2, height * 0.8);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, tint.vignette);
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}

/** Paints one whole picture: the shell, then each prop, back to front as the room lists them. */
export function paintPanel(ctx, scene, props) {
  paintRoom(ctx, scene);
  for (const prop of props) paintProp(ctx, prop);
}
