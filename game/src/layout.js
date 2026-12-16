// layout.js — where every part of the plate room sits on the 1280x800 board:
// the header, the two prints with their mounts and label strips, the footer
// band and its two tools, and the hit tests the pointer needs.

export const BOARD = { w: 1280, h: 800, header: 88, footerTop: 656, footerHeight: 140 };

export const PRINT_W = 592;
export const PRINT_H = 553;
export const MOUNT = 10;
export const LABEL_H = 23;
export const SCENE_W = 572;
export const SCENE_H = 510;

export const PRINTS = [
  { x: 24, y: 98 },
  { x: 664, y: 98 },
];

export const BUTTONS = {
  hint: { x: 900, y: 674, w: 154, h: 38 },
  blink: { x: 1064, y: 674, w: 154, h: 38 },
};

export function printRect(side) {
  const at = PRINTS[side];
  return { x: at.x, y: at.y, w: PRINT_W, h: PRINT_H };
}

export function sceneRect(side) {
  const at = PRINTS[side];
  return { x: at.x + MOUNT, y: at.y + MOUNT, w: SCENE_W, h: SCENE_H };
}

export function labelRect(side) {
  const at = PRINTS[side];
  return { x: at.x + MOUNT, y: at.y + MOUNT + SCENE_H, w: SCENE_W, h: LABEL_H };
}

export function inside(rect, x, y) {
  return x >= rect.x && y >= rect.y && x <= rect.x + rect.w && y <= rect.y + rect.h;
}

// Board point over a photograph becomes that photograph's own coordinates.
export function hitPrint(x, y) {
  for (let side = 0; side < PRINTS.length; side += 1) {
    const rect = sceneRect(side);
    if (inside(rect, x, y)) return { side, x: x - rect.x, y: y - rect.y };
  }
  return null;
}

export function buttonAt(x, y) {
  if (inside(BUTTONS.hint, x, y)) return 'hint';
  if (inside(BUTTONS.blink, x, y)) return 'blink';
  return null;
}
