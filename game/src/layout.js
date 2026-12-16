// Layout: where everything sits on the one 1280x800 board.
//
// An 88 px header, two prints side by side, and a footer band for the casebook
// and the tools. Every rectangle the input tests comes from here, so a click and
// a drawing can never disagree about where a print is.

export const BOARD_W = 1280;
export const BOARD_H = 800;
export const HEAD_H = 88;
export const FOOT_Y = 656;

export const MOUNT = 10;
export const SCENE_W = 572;
export const SCENE_H = 510;
export const LABEL_H = 23;
export const PRINT_W = MOUNT * 2 + SCENE_W;
export const PRINT_H = MOUNT + SCENE_H + LABEL_H + MOUNT;

export const PRINTS = [
  { x: 24, y: 98, letter: 'A', caption: 'AS PHOTOGRAPHED', side: 'left' },
  { x: 664, y: 98, letter: 'B', caption: 'THREE MINUTES LATER', side: 'right' },
];

export const TOOLS = [
  { id: 'hint', x: 900, y: 674, w: 154, h: 38, label: 'HINT [H]' },
  { id: 'blink', x: 1064, y: 674, w: 154, h: 38, label: 'BLINK [B]' },
];

export const LADDER = { x: 486, y: 22, each: 104, gap: 6, h: 42 };
export const CASEBOOK = { x: 24, y: 662, w: 846 };
export const LEGEND_Y = 786;

/** The scene pixel under a board point, with which print it fell on, or null. */
export function boardToScene(bx, by) {
  for (let i = 0; i < PRINTS.length; i += 1) {
    const print = PRINTS[i];
    const sx = bx - (print.x + MOUNT);
    const sy = by - (print.y + MOUNT);
    if (sx >= 0 && sy >= 0 && sx < SCENE_W && sy < SCENE_H) {
      return { print: i, x: sx, y: sy };
    }
  }
  return null;
}

export function toolAt(bx, by) {
  for (const tool of TOOLS) {
    if (bx >= tool.x && bx < tool.x + tool.w && by >= tool.y && by < tool.y + tool.h) return tool.id;
  }
  return null;
}
