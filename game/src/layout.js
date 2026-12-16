// layout.js — where everything sits on the 1280x800 board.
//
// The board is one canvas drawn at its own size: an 88 px header, two prints of
// 592x553 (a 10 px cream mount, 572x510 of painted scene, a 23 px label strip),
// and a footer band for the casebook, the tools and the spoken band. Every
// rectangle the input code tests comes from here.

export const BOARD = { w: 1280, h: 800 };

export const HEADER = { x: 0, y: 0, w: 1280, h: 88 };

export const PRINT = {
  w: 592,
  h: 553,
  mount: 10,
  sceneW: 572,
  sceneH: 510,
  labelH: 23,
};

export const PRINTS = [
  { x: 24, y: 98, tag: 'PRINT A', caption: 'AS PHOTOGRAPHED', align: 'left' },
  { x: 664, y: 98, tag: 'PRINT B', caption: 'THREE MINUTES LATER', align: 'right' },
];

// The painted scene inside print i, in board coordinates.
export function sceneRect(i) {
  const p = PRINTS[i];
  return { x: p.x + PRINT.mount, y: p.y + PRINT.mount, w: PRINT.sceneW, h: PRINT.sceneH };
}

export function printRect(i) {
  const p = PRINTS[i];
  return { x: p.x, y: p.y, w: PRINT.w, h: PRINT.h };
}

export const FOOTER = { x: 24, y: 656, w: 1232, h: 140 };

// The two tools, drawn on the footer band and clickable there.
export const TOOLS = {
  hint: { x: 900, y: 674, w: 154, h: 38 },
  blink: { x: 1064, y: 674, w: 154, h: 38 },
};

export const TOOL_PIPS = { x: 903, y: 738, gap: 18, r: 5 };

export const LEGEND = { x: 40, y: 788 };

export const CASEBOOK = { x: 40, y: 666, w: 820, rows: 4, rowH: 19 };

// Which print, if either, holds a board point, and the scene point inside it.
export function locatePrint(x, y) {
  for (let i = 0; i < PRINTS.length; i += 1) {
    const s = sceneRect(i);
    if (x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h) {
      return { print: i, sx: x - s.x, sy: y - s.y };
    }
  }
  return null;
}

export function inside(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}
