// The frame: everything painted around the two prints — the masthead, the paper, the find rings,
// the false marks, the lens, the foot and the overlay screens. It only paints a state object; the
// clock, the input and the DOM live in main.js. Nothing here loads a font, an image or a request.
import { caps, disc, line, ring, rr, type } from './palette.js';
import { PLATE, drawPapier, drawPlate } from './scene.js';
import { HINT_COST, slipsBySlot } from './puzzle.js';

/** The board's fixed size: every measurement below is in these board pixels. */
export const BOARD = { w: 1314, h: 640 };
/** How much the 476x470 plate is enlarged to fill one sheet on the board. */
export const SCALE = 1.11;
/** One printed sheet on the board, after scaling. */
export const SHEET = { w: Math.round(PLATE.w * SCALE), h: Math.round(PLATE.h * SCALE) };

const GUTTER = 24;
/** The top-left corner of each plate: the pair centred on the board, a gutter between. */
export const LEFT = { x: Math.round((BOARD.w - (SHEET.w * 2 + GUTTER)) / 2), y: 58 };
export const RIGHT = { x: LEFT.x + SHEET.w + GUTTER, y: 58 };

const SANS = '"Trebuchet MS", "DejaVu Sans", "Segoe UI", system-ui, sans-serif';
const SERIF = 'Georgia, "DejaVu Serif", "Times New Roman", serif';
const CREAM = '#f4ecda';
const BRASS = '#d9b783';
const CAPTION = '#8fa3a9';
const FOOT_Y = 592;

/** The clock as minutes and seconds, rounded up and never below zero. */
export function clockText(seconds) {
  const total = Math.max(0, Math.ceil(seconds || 0));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** One counter: a rounded dark box, an 11px caption over a 34px bold figure. */
function chip(ctx, x, y, caption, figure, fill) {
  rr(ctx, x, y, 96, 48, 9);
  ctx.fillStyle = '#16222b';
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(244, 236, 218, 0.2)';
  ctx.stroke();
  caps(ctx, caption, x + 12, y + 17, 11, BRASS);
  type(ctx, figure, x + 12, y + 45, 34, fill, { weight: 700, font: SANS });
}

/** Type that shrinks until it fits `maxW`, so a long name never runs under its neighbours. */
function fitSize(ctx, text, size, maxW, font, weight) {
  let s = size;
  while (s > 9) {
    ctx.font = `${weight || 400} ${s}px ${font}`;
    if (ctx.measureText(text).width <= maxW) break;
    s -= 0.5;
  }
  return s;
}

/** The strip along the top: the game's name, the print in play, the counters and the pass bar. */
function masthead(ctx, state) {
  const clock = state.clock;
  const shown = state.clockText || clockText(clock);
  const print = state.prints[state.printIndex] || state.prints[0];
  const t = state.tally || { foundHere: 0, leftHere: 0 };

  ctx.fillStyle = '#0e181e';
  ctx.fillRect(0, 0, BOARD.w, 54);

  type(ctx, 'TWICE THE ATTIC', 34, 26, 27, CREAM, { weight: 800, spacing: 2, font: SANS });
  caps(ctx, 'SPOT THE DIFFERENCES', 34, 44, 9.5, BRASS);

  caps(ctx, `PRINT ${state.printIndex + 1} OF ${state.prints.length}`, 344, 22, 10, BRASS);
  const name = print ? print.name : '';
  const nameSize = fitSize(ctx, name, 17, 232, SERIF, 400);
  type(ctx, name, 344, 44, nameSize, CREAM, { weight: 400, font: SERIF });

  chip(ctx, 590, 3, 'FOUND', String(t.foundHere), '#a8d6b0');
  chip(ctx, 696, 3, 'LEFT', String(t.leftHere), '#f5c273');
  chip(ctx, 802, 3, 'CLOCK', shown, clock < 20 ? '#ef7d6a' : CREAM);

  caps(ctx, 'PASSES LEFT', 916, 21, 10, BRASS);
  rr(ctx, 916, 27, 270, 9, 4.5);
  ctx.fillStyle = 'rgba(244, 236, 218, 0.12)';
  ctx.fill();
  const ratio = Math.max(0, Math.min(1, state.clockTotal ? clock / state.clockTotal : 0));
  if (ratio > 0) {
    ctx.save();
    rr(ctx, 916, 27, 270, 9, 4.5);
    ctx.clip();
    const bar = ctx.createLinearGradient(916, 0, 1186, 0);
    if (ratio < 0.25) {
      bar.addColorStop(0, '#a72f27');
      bar.addColorStop(1, '#ef7d6a');
    } else {
      bar.addColorStop(0, '#f5c273');
      bar.addColorStop(1, '#c98f52');
    }
    ctx.fillStyle = bar;
    ctx.fillRect(916, 27, 270 * ratio, 9);
    ctx.restore();
  }
  for (let i = 0; i < state.prints.length; i += 1) {
    const x = 1214 + i * 26;
    const current = i === state.printIndex;
    disc(ctx, x, 31.5, 5.5, i < state.printIndex ? BRASS : current ? '#f5c273' : 'rgba(244, 236, 218, 0.18)');
    if (current) ring(ctx, x, 31.5, 9.5, 1.8, '#f5c273');
    else ring(ctx, x, 31.5, 5.5, 1, 'rgba(10, 6, 4, 0.5)');
  }

  ctx.fillStyle = 'rgba(217, 183, 131, 0.5)';
  ctx.fillRect(0, 53, BOARD.w, 1.2);
}

/** The two mats, both drawn before either plate so the paper's shadow never crosses a print. */
function papers(ctx) {
  drawPapier(ctx, LEFT.x, LEFT.y, SHEET.w, SHEET.h, 10);
  drawPapier(ctx, RIGHT.x, RIGHT.y, SHEET.w, SHEET.h, 10);
}

/** One plate, clipped to its sheet and drawn through the shared plate painter. */
function sheet(ctx, corner, print, slips) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(corner.x, corner.y, SHEET.w, SHEET.h);
  ctx.clip();
  ctx.translate(corner.x, corner.y);
  ctx.scale(SCALE, SCALE);
  drawPlate(ctx, print.print, slips);
  ctx.restore();
}

/** Every find on the print in play gets one number, counted in slate order, so the two sheets keep
 *  the same numbers and the counter on each ring matches the count in the masthead. */
function findNumbers(print) {
  const numbers = new Map();
  let n = 0;
  for (const slip of print.slips || []) {
    if (!slip.found) continue;
    n += 1;
    numbers.set(slip, n);
  }
  return numbers;
}

/** The numbered ring around one caught slip, drawn on a sheet at its board position. */
function drawFind(ctx, corner, slip, number) {
  const cx = corner.x + slip.x * SCALE;
  const cy = corner.y + slip.y * SCALE;
  const rx = (slip.hw + 6) * SCALE;
  const ry = (slip.hh + 6) * SCALE;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.lineWidth = 11;
  ctx.strokeStyle = 'rgba(8, 5, 3, 0.5)';
  ctx.stroke();
  ctx.lineWidth = 3.6;
  ctx.strokeStyle = 'rgba(12, 8, 6, 0.95)';
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(4, rx - 4.4), Math.max(4, ry - 4.4), 0, 0, Math.PI * 2);
  ctx.lineWidth = 6.4;
  ctx.strokeStyle = '#ffeec2';
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(3, rx - 8.4), Math.max(3, ry - 8.4), 0, 0, Math.PI * 2);
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = 'rgba(12, 8, 6, 0.9)';
  ctx.stroke();
  const bx = cx + rx * 0.72;
  const by = cy - ry * 0.72;
  disc(ctx, bx, by, 11.5, '#c0402a');
  ring(ctx, bx, by, 11.5, 2, '#ffeec2');
  type(ctx, String(number), bx, by + 0.5, 13, '#ffeec2', {
    weight: 700,
    align: 'center',
    baseline: 'middle',
  });
  ctx.restore();
}

/** A false mark: two red strokes, fading over the second after the click. */
function drawMiss(ctx, corner, miss, now) {
  const age = Math.max(0, now - miss.at);
  if (age >= 1000) return;
  const x = corner.x + miss.x * SCALE;
  const y = corner.y + miss.y * SCALE;
  ctx.save();
  ctx.globalAlpha = 1 - age / 1000;
  ctx.strokeStyle = '#e0503a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  line(ctx, x - 15, y - 15, x + 15, y + 15);
  line(ctx, x - 15, y + 15, x + 15, y - 15);
  ctx.restore();
}

/** A lens sweeping outward round the hinted slip: a dashed ellipse that grows and fades. */
function drawLens(ctx, corner, hint, hintAt, now) {
  const age = now - hintAt;
  if (age < 0 || age > 1400) return;
  const p = Math.min(1, age / 1400);
  const grow = 0.65 + p * 0.8;
  const cx = corner.x + hint.x * SCALE;
  const cy = corner.y + hint.y * SCALE;
  const rx = (hint.hw + 10) * SCALE * grow;
  const ry = (hint.hh + 10) * SCALE * grow;
  ctx.save();
  ctx.globalAlpha = 0.85 * (1 - p);
  ctx.setLineDash([7, 6]);
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = '#8fc7b6';
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(4, rx), Math.max(4, ry), 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** Two small brass chevrons in the gutter between the sheets, pointing at one another. The mats
 *  leave only a sliver of dark between the two prints, so the marks read against the paper margin,
 *  the way a printer would set a registration mark between two impressions of one plate.
 *  One chevron faces right on the left sheet, one faces left on the right sheet. */
function chevrons(ctx) {
  const gx = (LEFT.x + SHEET.w + RIGHT.x) / 2;
  const gy = LEFT.y + SHEET.h / 2;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#7a4f1e';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(gx - 9, gy - 7);
  ctx.lineTo(gx - 2, gy);
  ctx.lineTo(gx - 9, gy + 7);
  ctx.moveTo(gx + 9, gy - 7);
  ctx.lineTo(gx + 2, gy);
  ctx.lineTo(gx + 9, gy + 7);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 232, 180, 0.5)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(gx - 8, gy - 7);
  ctx.lineTo(gx - 1.6, gy);
  ctx.moveTo(gx + 8, gy - 7);
  ctx.lineTo(gx + 1.6, gy);
  ctx.stroke();
  ctx.restore();
}

/** One lamp for the lens rack: lit ones glow, spent ones stay a dark socket. */
function lamp(ctx, x, y, lit) {
  if (lit) {
    ctx.save();
    ctx.shadowColor = 'rgba(255, 217, 138, 0.9)';
    ctx.shadowBlur = 10;
    disc(ctx, x, y, 5.5, '#ffd98a');
    ctx.restore();
    return;
  }
  disc(ctx, x, y, 5.5, 'rgba(244, 236, 218, 0.1)');
  ring(ctx, x, y, 5.5, 1.2, 'rgba(244, 236, 218, 0.25)');
}

/** A key cap and its word, on the foot's right; returns the x after it. */
function keyCap(ctx, x, y, key, name) {
  rr(ctx, x, y, 24, 22, 5);
  ctx.fillStyle = '#182630';
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = 'rgba(244, 236, 218, 0.32)';
  ctx.stroke();
  type(ctx, key, x + 12, y + 15, 12, CREAM, { weight: 700, font: SANS, align: 'center' });
  caps(ctx, name, x + 32, y + 15.5, 10, '#c3ccc8');
  ctx.font = `600 10px ${SANS}`;
  ctx.letterSpacing = '1.4px';
  const wide = ctx.measureText(name).width;
  ctx.letterSpacing = '0px';
  return x + 24 + 8 + wide + 18;
}

/** The foot: the ledger's last two notes, the lens rack, the keys and the warning pulse. */
function foot(ctx, state) {
  ctx.fillStyle = '#0b141a';
  ctx.fillRect(0, FOOT_Y, BOARD.w, BOARD.h - FOOT_Y);
  ctx.fillStyle = 'rgba(244, 236, 218, 0.08)';
  ctx.fillRect(0, FOOT_Y, BOARD.w, 1);

  caps(ctx, 'LEDGER', 34, FOOT_Y + 24, 10, CAPTION);
  const notes = (state.ledger || []).slice(-2);
  if (notes.length === 0) {
    type(ctx, 'no marks yet', 104, FOOT_Y + 27, 13, 'rgba(244, 236, 218, 0.35)', {
      weight: 400,
      font: SERIF,
    });
  }
  notes.forEach((note, i) => {
    const x = 104 + i * 226;
    disc(ctx, x + 3, FOOT_Y + 22, 3, '#4fb3a0');
    const size = fitSize(ctx, note, 13, 208, SERIF, 400);
    type(ctx, note, x + 13, FOOT_Y + 27, size, CREAM, { weight: 400, font: SERIF });
  });

  caps(ctx, 'LENSES', 576, FOOT_Y + 24, 10, CAPTION);
  for (let i = 0; i < 3; i += 1) lamp(ctx, 644 + i * 24, FOOT_Y + 22, i < state.hintsLeft);

  let kx = 740;
  kx = keyCap(ctx, kx, FOOT_Y + 11, 'H', 'LENS');
  kx = keyCap(ctx, kx, FOOT_Y + 11, 'R', 'REPRINT');
  keyCap(ctx, kx, FOOT_Y + 11, 'P', 'PAUSE');
  if (state.status === 'play' && state.clock < 30) {
    ctx.save();
    ctx.globalAlpha = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(state.now / 240));
    caps(ctx, 'THE LIGHT IS GOING', BOARD.w - 34, FOOT_Y + 27, 12, '#ef7d6a', 'right');
    ctx.restore();
  }
}

const EDGE = {
  intro: '#d9b783',
  paused: '#8fc7b6',
  break: '#f5c273',
  won: '#a8d6b0',
  lost: '#ef7d6a',
};

/** The words each overlay carries, or null while the hunt is in play. */
function overlayWords(state) {
  const t = state.tally || { total: 0, left: 0, foundHere: 0, here: 0, leftHere: 0 };
  const shown = state.clockText || clockText(state.clock);
  const misses = (state.misses || []).length;
  switch (state.status) {
    case 'intro':
      return {
        title: 'TWICE THE ATTIC',
        lines: [
          'the attic was printed three times, and each run let a few details slip',
          'catch every slip on both sheets by clicking it once on either print',
          'a slip you miss costs three seconds, and the light runs out in under two minutes',
          'click a print or press Space to begin',
        ],
      };
    case 'paused':
      return {
        title: 'PAUSED',
        lines: ['the attic waits where you left it', 'press P, or click a print, to carry on'],
      };
    case 'break':
      return {
        title: 'PRINT SWEPT',
        lines: [
          `${shown} left on the clock`,
          'the next print is darker and carries one more slip',
        ],
      };
    case 'won':
      return {
        title: 'EVERY SLIP CAUGHT',
        lines: [
          `all ${t.total} slips caught on both sheets`,
          `the clock stopped at ${shown}`,
          `${misses} false ${misses === 1 ? 'mark' : 'marks'} on the prints`,
        ],
      };
    case 'lost':
      return {
        title: 'THE LIGHT WENT OUT',
        lines: [
          `${t.total - t.left} of ${t.total} slips caught`,
          `${t.left} still hiding on the plates`,
          `the lens cost ${HINT_COST} seconds apiece`,
        ],
      };
    default:
      return null;
  }
}

/** The dim wash and the card: one screen per status that is not play. */
function overlay(ctx, state) {
  const words = overlayWords(state);
  if (!words) return;
  const edge = EDGE[state.status] || BRASS;

  ctx.fillStyle = 'rgba(9, 15, 19, 0.8)';
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);

  const w = 800;
  const lineH = 28;
  const h = 150 + (words.lines.length - 1) * lineH;
  const x = Math.round((BOARD.w - w) / 2);
  const y = Math.round((BOARD.h - h) / 2);
  rr(ctx, x, y, w, h, 18);
  ctx.fillStyle = '#132029';
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = edge;
  ctx.stroke();

  type(ctx, words.title, BOARD.w / 2, y + 64, 32, CREAM, {
    weight: 800,
    spacing: 2.8,
    font: SANS,
    align: 'center',
  });
  ctx.strokeStyle = 'rgba(217, 183, 131, 0.35)';
  ctx.lineWidth = 1.2;
  line(ctx, x + 70, y + 86, x + w - 70, y + 86);
  words.lines.forEach((text, i) => {
    const size = fitSize(ctx, text, 16.5, w - 120, SERIF, 400);
    type(ctx, text, BOARD.w / 2, y + 120 + i * lineH, size, '#e9e0cd', {
      weight: 400,
      font: SERIF,
      align: 'center',
    });
  });
}

/** Paint one whole state on the board: the only drawing entry point main.js needs. */
export function drawBoard(ctx, state) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'miter';
  ctx.setLineDash([]);
  ctx.clearRect(0, 0, BOARD.w, BOARD.h);
  ctx.fillStyle = '#0b1418';
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);

  // The paper goes down before the masthead, so neither mat's shadow can fall on the strip and the
  // strip's edge runs clean across the top of both mats. Both mats precede both plates.
  papers(ctx);
  masthead(ctx, state);

  const print = state.prints[state.printIndex] || state.prints[0];
  sheet(ctx, LEFT, print, new Map());
  sheet(ctx, RIGHT, print, slipsBySlot(print));

  const numbers = findNumbers(print);
  for (const slip of print.slips || []) {
    if (!slip.found) continue;
    const n = numbers.get(slip) || 0;
    drawFind(ctx, LEFT, slip, n);
    drawFind(ctx, RIGHT, slip, n);
  }

  for (const miss of state.misses || []) {
    drawMiss(ctx, miss.side === 'right' ? RIGHT : LEFT, miss, state.now);
  }

  if (state.hint) {
    drawLens(ctx, LEFT, state.hint, state.hintAt, state.now);
    drawLens(ctx, RIGHT, state.hint, state.hintAt, state.now);
  }

  chevrons(ctx);
  foot(ctx, state);
  overlay(ctx, state);
  ctx.restore();
}
