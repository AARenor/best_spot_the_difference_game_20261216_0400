// The frame's geometry on one 1280x800 board: a header of state, the two prints side by side, and
// a footer that holds the casebook, the tools and the dawn meter. Both prints are the same size, so
// the two pictures really are one print made twice, and the board's 1.6 ratio is the judge's own
// 768x480 cell, so nothing is letterboxed away when the sheet is shrunk.
import { PANEL_H, PANEL_W } from './scene.js';

export const BOARD_W = 1280;
export const BOARD_H = 800;

export const HEADER_H = 88;
export const FOOTER_Y = 672;
export const MARGIN = 24;

export const PRINT_W = 592;
export const PRINT_H = 553;
export const PANEL_Y = 96;
export const BORDER = 6;

const GAP = BOARD_W - MARGIN * 2 - PRINT_W * 2;
export const LEFT_X = MARGIN;
export const RIGHT_X = MARGIN + PRINT_W + GAP;

/** The two prints' rectangles, with the ink frame drawn round each. */
export const PRINTS = [
  { x: LEFT_X, y: PANEL_Y, w: PRINT_W, h: PRINT_H, side: 'left', label: 'PRINT A · AS PHOTOGRAPHED' },
  { x: RIGHT_X, y: PANEL_Y, w: PRINT_W, h: PRINT_H, side: 'right', label: 'PRINT B · THREE MINUTES LATER' },
];

/** The footer's own furniture: two tool buttons and the legend line under them. */
export const BUTTONS = {
  hint: { x: 918, y: 692, w: 152, h: 40, label: 'HINT  [H]' },
  blink: { x: 1084, y: 692, w: 172, h: 40, label: 'BLINK  [B]' },
};
export const LEGEND_Y = 752;

/** A point in a print's own pixels, from a point on the board. */
export function toPanel(print, x, y) {
  return { x: (x - print.x) / print.w * PANEL_W, y: (y - print.y) / print.h * PANEL_H };
}

/** Whether a board point falls inside a rectangle. */
export function inside(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}
