// The whole board: header, two mounted prints, footer, end card and the magnifying glass.
// Pure drawing: it reads a Night and paints it, and never changes the rules.

import { drawScene, ART, unionBox } from './scene.js';
import { KIND_WORD } from './content.js';
import { SCREEN } from './hunt.js';

export const LAYOUT = {
  w: 1280,
  h: 800,
  header: 112,
  panelY: 120,
  panelW: 603,
  panelH: 446,
  gap: 22,
  margin: 26,
  footer: 574,
  mount: 6,
};

// The art fills the panel's inside, so the scale is fixed by the mount.
export const ART_SCALE = (LAYOUT.panelW - LAYOUT.mount * 2) / ART.w;

const THEME = {
  board: '#0b1220',
  header: '#111c2f',
  headerEdge: '#22314b',
  mount: '#1a2333',
  mountEdge: '#33445f',
  ink: '#f4f8fd',
  muted: '#a9bad0',
  dim: '#7c8da4',
  gold: '#f0c977',
  goldDeep: '#b98d34',
  blue: '#8ccaf5',
  red: '#ef746c',
  panel: '#0e1727',
};

const SANS = 'Inter, "Helvetica Neue", Arial, sans-serif';
const SERIF = 'Georgia, "Times New Roman", serif';

function font(size, weight, family) {
  return `${weight || 400} ${size}px ${family || SANS}`;
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

// Shorten a line to fit a width, with a real ellipsis rather than a clip.
function fit(ctx, text, maxW) {
  if (maxW <= 0) return '';
  if (ctx.measureText(text).width <= maxW) return text;
  let cut = text;
  while (cut.length > 1 && ctx.measureText(`${cut}…`).width > maxW) {
    cut = cut.slice(0, -1);
  }
  return `${cut.trimEnd()}…`;
}

// Break a sentence over at most `rows` lines, the last one shortened with an ellipsis.
function wrap(ctx, text, maxW, rows) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(next).width <= maxW) {
      line = next;
      continue;
    }
    if (line !== '') lines.push(line);
    line = word;
  }
  if (line !== '') lines.push(line);
  if (lines.length <= rows) return lines;
  // Too long for the box: keep the first rows and end the last with an ellipsis.
  const kept = lines.slice(0, rows);
  kept[rows - 1] = fit(ctx, `${kept[rows - 1]} ${lines[rows].split(' ')[0]}`, maxW);
  return kept;
}

export function panelOrigin(side) {
  return side === 0 ? LAYOUT.margin : LAYOUT.margin + LAYOUT.panelW + LAYOUT.gap;
}

// Art coordinates to board coordinates for a panel.
export function toBoard(side, ax, ay) {
  return [panelOrigin(side) + LAYOUT.mount + ax * ART_SCALE, LAYOUT.panelY + LAYOUT.mount + ay * ART_SCALE];
}

// Board coordinates back to a panel and an art point, or null when outside both prints.
export function fromBoard(bx, by) {
  for (const side of [0, 1]) {
    const ox = panelOrigin(side) + LAYOUT.mount;
    const oy = LAYOUT.panelY + LAYOUT.mount;
    const ax = (bx - ox) / ART_SCALE;
    const ay = (by - oy) / ART_SCALE;
    if (ax >= 0 && ax <= ART.w && ay >= 0 && ay <= ART.h) return { side, ax, ay };
  }
  return null;
}

// ---------------------------------------------------------------- the prints

// One night is printed as a pristine first print and a second print with the current round's changes.
// Both are painted once at 1.5x, then blitted into the panels and into the glass.
const rasters = new WeakMap();

function deltasOf(print) {
  const deltas = {};
  for (const slip of print.slips) deltas[slip.id] = slip.kind;
  return deltas;
}

function paintedPair(scale, deltas) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(ART.w * scale);
  canvas.height = Math.round(ART.h * scale);
  const c = canvas.getContext('2d');
  c.scale(scale, scale);
  drawScene(c, deltas);
  return canvas;
}

function paintOf(night, side) {
  if (typeof document === 'undefined') return null;
  let rounds = rasters.get(night.deal);
  if (rounds === undefined) {
    rounds = [];
    rasters.set(night.deal, rounds);
  }
  const round = night.print;
  let pair = rounds[round];
  if (pair === undefined) {
    const scale = 1.5;
    pair = [paintedPair(scale, null), paintedPair(scale, deltasOf(night.deal.prints[round]))];
    rounds[round] = pair;
  }
  return pair[side] || null;
}

// ---------------------------------------------------------------- header

function drawLadder(ctx, night, x, y, w, h) {
  const gap = 12;
  const chipW = (w - gap * 2) / 3;
  night.deal.prints.forEach((print, i) => {
    const cx = x + i * (chipW + gap);
    const done = night.screen === SCREEN.PROVED || i < night.print;
    const here = i === night.print && night.screen === SCREEN.PLAY;
    ctx.fillStyle = done ? 'rgba(240,201,119,0.20)' : here ? 'rgba(140,202,245,0.18)' : 'rgba(255,255,255,0.05)';
    roundRect(ctx, cx, y, chipW, h, 9);
    ctx.fill();
    ctx.strokeStyle = done ? THEME.gold : here ? THEME.blue : 'rgba(255,255,255,0.12)';
    ctx.lineWidth = here || done ? 2 : 1.2;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = done ? THEME.gold : here ? THEME.ink : THEME.muted;
    ctx.font = font(17, 700);
    ctx.fillText(fit(ctx, print.name, chipW - 22), cx + 11, y + 26);
    ctx.font = font(15, 600);
    ctx.fillStyle = done ? 'rgba(240,201,119,0.92)' : here ? 'rgba(232,242,252,0.88)' : THEME.dim;
    const detail = done ? 'proved' : `${print.slips.length} slips`;
    ctx.fillText(fit(ctx, detail, chipW - 22), cx + 11, y + 48);
    if (done) {
      ctx.strokeStyle = THEME.gold;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + chipW - 27, y + 19);
      ctx.lineTo(cx + chipW - 21, y + 26);
      ctx.lineTo(cx + chipW - 11, y + 13);
      ctx.stroke();
    }
  });
}

function drawOil(ctx, night, x, y, w) {
  const total = night.seconds;
  const frac = Math.max(0, Math.min(1, night.oil / total));
  const low = frac < 0.25;
  // A plate, so the oil reads as one instrument: the word, the seconds, then the wick burning down.
  const ph = 34;
  const py = y - ph + 8;
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  roundRect(ctx, x - 8, py, w + 16, ph, 8);
  ctx.fill();
  ctx.strokeStyle = low ? 'rgba(239,116,108,0.65)' : 'rgba(240,201,119,0.32)';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const mid = py + ph / 2 + 1;
  ctx.font = font(17, 700);
  ctx.fillStyle = low ? THEME.red : THEME.gold;
  ctx.fillText('OIL', x + 4, mid);
  ctx.font = font(23, 700);
  ctx.fillText(`${Math.ceil(night.oil)} sec`, x + 44, mid);

  const bx = x + 158;
  const bw = w - 150;
  const bh = 14;
  ctx.fillStyle = 'rgba(10,16,26,0.75)';
  roundRect(ctx, bx, mid - bh / 2, bw, bh, bh / 2);
  ctx.fill();
  if (frac > 0) {
    ctx.fillStyle = low ? THEME.red : frac < 0.5 ? '#e0a45c' : THEME.gold;
    roundRect(ctx, bx, mid - bh / 2, Math.max(bh, bw * frac), bh, bh / 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.20)';
  ctx.lineWidth = 1;
  roundRect(ctx, bx, mid - bh / 2, bw, bh, bh / 2);
  ctx.stroke();
  ctx.textBaseline = 'alphabetic';
}

function drawHeader(ctx, night) {
  ctx.fillStyle = THEME.header;
  ctx.fillRect(0, 0, LAYOUT.w, LAYOUT.header);
  ctx.fillStyle = THEME.headerEdge;
  ctx.fillRect(0, LAYOUT.header - 2, LAYOUT.w, 2);

  // Title and the one line that explains the picture.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = font(34, 700, SERIF);
  ctx.fillStyle = THEME.gold;
  ctx.fillText('LANTERN WATCH', LAYOUT.margin, 40);
  ctx.font = font(17, 500);
  ctx.fillStyle = THEME.muted;
  ctx.fillText('two prints, one night · find the changes', LAYOUT.margin, 62);

  drawOil(ctx, night, LAYOUT.margin + 2, 104, 344);

  drawLadder(ctx, night, 428, 12, 466, 60);

  // The counter: the numeral is the thing to read from across the room.
  const cx = 918;
  const cw = 336;
  const cy = 10;
  const ch = 92;
  const left = night.remaining().length;
  const total = night.current.length;
  const clear = left === 0;
  ctx.fillStyle = clear ? 'rgba(240,201,119,0.18)' : 'rgba(255,255,255,0.07)';
  roundRect(ctx, cx, cy, cw, ch, 12);
  ctx.fill();
  ctx.strokeStyle = clear ? THEME.gold : THEME.mountEdge;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.font = font(56, 700, SERIF);
  ctx.fillStyle = clear ? THEME.gold : THEME.ink;
  ctx.fillText(String(left), cx + 60, cy + ch / 2 + 2);

  ctx.textAlign = 'left';
  ctx.font = font(23, 700);
  ctx.fillStyle = clear ? THEME.gold : THEME.ink;
  ctx.fillText('STILL HIDING', cx + 78, cy + 36);
  ctx.font = font(20, 600);
  ctx.fillStyle = clear ? THEME.gold : '#cfdbe9';
  ctx.fillText(`of ${total} in print`, cx + 78, cy + 64);
}

// ---------------------------------------------------------------- a panel

function drawMarkers(ctx, night, side) {
  const found = night.found;
  const order = night.foundOrder[night.print];

  for (const slip of night.current) {
    if (!found.has(slip.id)) continue;
    const box = unionBox(slip.home, slip.kind, slip.id);
    const [bx, by] = toBoard(side, box[0], box[1]);
    const bw = box[2] * ART_SCALE;
    const bh = box[3] * ART_SCALE;
    const pad = 4;
    ctx.strokeStyle = THEME.gold;
    ctx.lineWidth = 2.6;
    roundRect(ctx, bx - pad, by - pad, bw + pad * 2, bh + pad * 2, 7);
    ctx.stroke();
    ctx.fillStyle = 'rgba(240,201,119,0.11)';
    ctx.fill();

    if (side === 1) {
      const n = order.indexOf(slip.id) + 1;
      const badgeX = bx + bw + pad - 2;
      const badgeY = by - pad + 2;
      ctx.beginPath();
      ctx.arc(badgeX, badgeY, 12, 0, Math.PI * 2);
      ctx.fillStyle = THEME.gold;
      ctx.fill();
      ctx.fillStyle = '#20180a';
      ctx.font = font(14, 700);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(Math.max(1, Math.min(99, n))), badgeX, badgeY + 1);
    }
  }

  // A hint: a dashed ring round one hiding slip, both prints.
  for (const id of night.ringed) {
    const slip = night.current.find((s) => s.id === id);
    if (!slip) continue;
    const box = unionBox(slip.home, slip.kind, slip.id);
    const [bx, by] = toBoard(side, box[0], box[1]);
    ctx.save();
    ctx.setLineDash([7, 6]);
    ctx.strokeStyle = THEME.blue;
    ctx.lineWidth = 2.8;
    roundRect(ctx, bx - 8, by - 8, box[2] * ART_SCALE + 16, box[3] * ART_SCALE + 16, 10);
    ctx.stroke();
    ctx.restore();
  }
}

function drawFlash(ctx, night, side) {
  const flash = night.flash;
  if (!flash || flash.until === null) return;
  const left = flash.until - night.clock;
  if (left <= 0) return;
  if (flash.side !== undefined && flash.side !== side) return;
  const [bx, by] = toBoard(side, flash.ax, flash.ay);
  const alpha = Math.min(1, left / 500);
  const r = 15;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = THEME.red;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - r, by - r);
  ctx.lineTo(bx + r, by + r);
  ctx.moveTo(bx + r, by - r);
  ctx.lineTo(bx - r, by + r);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(239,116,108,0.38)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(bx, by, r + 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// The print's name plate, drawn last so it survives the end card's dimming.
function drawPanelLabel(ctx, side) {
  const x = panelOrigin(side) + LAYOUT.mount + 10;
  const y = LAYOUT.panelY + LAYOUT.mount + 10;
  const label = side === 0 ? 'FIRST PRINT' : 'SECOND PRINT';
  const sub = side === 0 ? 'as the bell struck' : 'a moment later';
  ctx.fillStyle = 'rgba(9,14,24,0.84)';
  roundRect(ctx, x, y, 186, 50, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(240,201,119,0.5)';
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = THEME.gold;
  ctx.font = font(17, 700);
  ctx.fillText(label, x + 12, y + 22);
  ctx.fillStyle = THEME.muted;
  ctx.font = font(15, 500);
  ctx.fillText(sub, x + 12, y + 41);
}

function drawPanel(ctx, night, side) {
  const x = panelOrigin(side);
  const y = LAYOUT.panelY;
  ctx.fillStyle = THEME.mount;
  roundRect(ctx, x, y, LAYOUT.panelW, LAYOUT.panelH, 8);
  ctx.fill();
  ctx.strokeStyle = THEME.mountEdge;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  const ax0 = x + LAYOUT.mount;
  const ay0 = y + LAYOUT.mount;
  const aw = LAYOUT.panelW - LAYOUT.mount * 2;
  const ah = ART.h * ART_SCALE;

  ctx.save();
  roundRect(ctx, ax0, ay0, aw, ah, 4);
  ctx.clip();
  ctx.fillStyle = THEME.panel;
  ctx.fillRect(ax0, ay0, aw, ah);
  const raster = paintOf(night, side);
  if (raster !== null) {
    ctx.drawImage(raster, ax0, ay0, aw, ah);
  }
  drawMarkers(ctx, night, side);
  drawFlash(ctx, night, side);
  ctx.restore();
}

// ---------------------------------------------------------------- footer

function drawChip(ctx, x, y, w, h, text, colours) {
  ctx.fillStyle = colours.fill;
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();
  if (colours.edge) {
    ctx.strokeStyle = colours.edge;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.fillStyle = colours.ink;
  ctx.font = font(colours.size || 14, colours.weight || 700);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(fit(ctx, text, w - 16), x + 8, y + h / 2 + 1);
}

const BOOK_W = 630;

function drawProofBook(ctx, night, x, y) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = THEME.dim;
  ctx.font = font(15, 700);
  ctx.fillText('PROOF BOOK', x, y);

  const rows = night.book.slice(0, 3);
  for (let i = 0; i < 3; i += 1) {
    const ry = y + 10 + i * 31;
    const entry = rows[i];
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, ry + 25);
    ctx.lineTo(x + BOOK_W, ry + 25);
    ctx.stroke();
    if (entry === undefined) {
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.font = font(18, 500);
      ctx.fillText('—', x + 4, ry + 22);
      continue;
    }
    // A gold tick, the story, and the kind it changed by.
    ctx.save();
    ctx.strokeStyle = THEME.gold;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 4, ry + 16);
    ctx.lineTo(x + 11, ry + 23);
    ctx.lineTo(x + 22, ry + 5);
    ctx.stroke();
    ctx.restore();

    const chipW = 96;
    const storyX = x + 34;
    const storyW = BOOK_W - chipW - 44;
    ctx.fillStyle = THEME.ink;
    ctx.font = font(20, 500);
    ctx.fillText(fit(ctx, entry.slip.story, storyW), storyX, ry + 22);

    const kindColour = kindInk(entry.slip.kind, true);
    drawChip(ctx, x + BOOK_W - chipW, ry + 2, chipW, 24, KIND_WORD[entry.slip.kind], {
      fill: kindColour.fill,
      edge: kindColour.edge,
      ink: kindColour.ink,
      size: 14,
    });
  }
  return y + 10 + 3 * 31;
}

function kindInk(kind, live) {
  const base = {
    gone: ['rgba(239,116,108,0.22)', 'rgba(239,116,108,0.70)', '#ffd2ce'],
    moved: ['rgba(140,202,245,0.22)', 'rgba(140,202,245,0.70)', '#d6ecfd'],
    colour: ['rgba(240,201,119,0.22)', 'rgba(240,201,119,0.70)', '#fbeacb'],
    size: ['rgba(158,214,160,0.22)', 'rgba(158,214,160,0.70)', '#dcf3dd'],
  }[kind];
  if (!live) return { fill: 'rgba(255,255,255,0.05)', edge: 'rgba(255,255,255,0.13)', ink: '#93a5ba' };
  return { fill: base[0], edge: base[1], ink: base[2] };
}

const KIND_BAR = { gone: '#ef746c', moved: '#8ccaf5', colour: '#f0c977', size: '#9ed6a0' };

function drawKindsLeft(ctx, night, x, y) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = THEME.dim;
  ctx.font = font(15, 700);
  ctx.fillText('WHAT IS STILL HIDING', x, y);

  const rows = night.kinds();
  const gap = 10;
  const chipW = (BOOK_W - gap * 3) / 4;
  rows.forEach((row, i) => {
    const cxp = x + i * (chipW + gap);
    const live = row.left > 0;
    ctx.fillStyle = live ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.035)';
    roundRect(ctx, cxp, y + 9, chipW, 36, 7);
    ctx.fill();
    ctx.strokeStyle = live ? KIND_BAR[row.kind] : 'rgba(255,255,255,0.12)';
    ctx.lineWidth = live ? 1.6 : 1;
    ctx.stroke();
    // A colour bar names the kind, so the word itself stays white and readable.
    ctx.fillStyle = live ? KIND_BAR[row.kind] : 'rgba(255,255,255,0.18)';
    roundRect(ctx, cxp + 5, y + 15, 5, 24, 2.5);
    ctx.fill();

    ctx.fillStyle = live ? THEME.ink : '#9db0c4';
    ctx.font = font(17, 700);
    ctx.fillText(row.word, cxp + 17, y + 34);
    ctx.textAlign = 'right';
    ctx.font = font(22, 700);
    ctx.fillStyle = live ? THEME.ink : '#9db0c4';
    ctx.fillText(String(row.left), cxp + chipW - 11, y + 35);
    ctx.textAlign = 'left';
  });
  return y + 52;
}

function drawFooter(ctx, night) {
  const top = LAYOUT.footer;
  ctx.fillStyle = THEME.header;
  ctx.fillRect(0, top, LAYOUT.w, LAYOUT.h - top);
  ctx.fillStyle = THEME.headerEdge;
  ctx.fillRect(0, top, LAYOUT.w, 2);

  const leftX = LAYOUT.margin;
  let y = drawProofBook(ctx, night, leftX, top + 26);
  y = drawKindsLeft(ctx, night, leftX, y + 14);

  // The key legend sits at the very bottom of the left column.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = THEME.dim;
  ctx.font = font(14, 600);
  ctx.fillText('H hint · G glass · P pause · M sound · R restart · Tab other print · arrows + Space', leftX, LAYOUT.h - 14);

  // Right column: what just happened, then the tally.
  const rx = 690;
  const rw = 1254 - rx;
  const boxY = top + 12;
  const boxH = 76;
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  roundRect(ctx, rx, boxY, rw, boxH, 9);
  ctx.fill();
  ctx.strokeStyle = 'rgba(140,202,245,0.32)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = THEME.blue;
  ctx.font = font(14, 700);
  ctx.fillText('THE LINE OF THE MOMENT', rx + 14, boxY + 21);
  ctx.fillStyle = THEME.ink;
  ctx.font = font(18, 500);
  const lines = wrap(ctx, night.line, rw - 28, 2);
  lines.forEach((line, i) => ctx.fillText(line, rx + 14, boxY + 43 + i * 23));

  const tallyY = boxY + boxH + 42;
  ctx.fillStyle = THEME.muted;
  ctx.font = font(15, 700);
  ctx.fillText('MARKED', rx, tallyY);
  ctx.fillStyle = THEME.ink;
  ctx.font = font(30, 700, SERIF);
  ctx.fillText(String(night.marked), rx + 78, tallyY + 4);
  ctx.fillStyle = THEME.muted;
  ctx.font = font(17, 500);
  ctx.fillText(`of ${night.slipsTotal}`, rx + 116, tallyY + 1);

  drawChip(ctx, rx + 210, tallyY - 22, 130, 30, `STREAK ${night.streak}`, {
    fill: 'rgba(240,201,119,0.18)',
    edge: 'rgba(240,201,119,0.50)',
    ink: THEME.gold,
    size: 14,
  });
  drawChip(ctx, rx + 350, tallyY - 22, 130, 30, `HINTS ${night.hints}`, {
    fill: 'rgba(140,202,245,0.18)',
    edge: 'rgba(140,202,245,0.50)',
    ink: THEME.blue,
    size: 14,
  });

  ctx.fillStyle = THEME.dim;
  ctx.font = font(14, 600);
  ctx.textAlign = 'left';
  ctx.fillText(`oil is the clock · ${night.printName} pays ${night.seconds} seconds`, rx, tallyY + 36);
}

// ---------------------------------------------------------------- the card

function drawEndCard(ctx, night) {
  const paused = night.paused && night.screen === SCREEN.PLAY;
  if (night.screen === SCREEN.PLAY && !paused) return;

  const top = LAYOUT.panelY;
  const h = LAYOUT.panelH;
  ctx.fillStyle = 'rgba(7,11,19,0.78)';
  ctx.fillRect(LAYOUT.margin, top, LAYOUT.w - LAYOUT.margin * 2, h);

  const cw = 660;
  const chh = 306;
  const cx = (LAYOUT.w - cw) / 2;
  const cy = top + (h - chh) / 2 + 10;

  ctx.fillStyle = '#131d2d';
  roundRect(ctx, cx, cy, cw, chh, 16);
  ctx.fill();
  ctx.strokeStyle = paused ? THEME.blue : night.screen === SCREEN.PROVED ? THEME.gold : THEME.red;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  const title = paused ? 'WATCH PAUSED' : night.screen === SCREEN.PROVED ? 'ALL THREE PRINTS PROVED' : 'THE LAMP IS OUT';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = paused ? THEME.blue : night.screen === SCREEN.PROVED ? THEME.gold : THEME.red;
  ctx.font = font(28, 700, SERIF);
  ctx.fillText(title, cx + cw / 2, cy + 54);

  const verdict = night.verdict();
  const rows = [
    ['SLIPS MARKED', `${verdict.marked} of ${verdict.total}`],
    ['WRONG CLICKS', String(verdict.misses)],
    ['HINTS USED', String(3 - verdict.hints)],
    ['OIL LEFT', `${Math.max(0, Math.round(verdict.oil))} seconds`],
  ];
  rows.forEach(([label, value], i) => {
    const ry = cy + 102 + i * 34;
    ctx.textAlign = 'left';
    ctx.fillStyle = THEME.muted;
    ctx.font = font(18, 500);
    ctx.fillText(label, cx + 84, ry);
    ctx.textAlign = 'right';
    ctx.fillStyle = THEME.ink;
    ctx.font = font(20, 700);
    ctx.fillText(value, cx + cw - 84, ry);
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = paused ? THEME.blue : THEME.gold;
  ctx.font = font(18, 600);
  ctx.fillText(paused ? 'P to keep watching the prints' : 'R to relight the lamp and deal another night', cx + cw / 2, cy + chh - 34);
}

// ---------------------------------------------------------------- the glass

export const GLASS_RADIUS = 86;

// A round lens on one print: the scene again at 1.95x, clipped to a circle, with a gold rim.
export function drawGlass(ctx, night, side, ax, ay) {
  const raster = paintOf(night, side);
  if (raster === null) return;
  const r = GLASS_RADIUS;
  const half = r / 1.95;
  // Keep the lens inside its panel.
  const minX = half + 4;
  const maxX = ART.w - half - 4;
  const minY = half + 4;
  const maxY = ART.h - half - 4;
  const gx = Math.max(minX, Math.min(maxX, ax));
  const gy = Math.max(minY, Math.min(maxY, ay));
  const [bx, by] = toBoard(side, gx, gy);

  ctx.save();
  ctx.beginPath();
  ctx.arc(bx, by, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(bx - r, by - r, r * 2, r * 2);
  const scale = ART_SCALE * 1.95;
  ctx.translate(bx, by);
  ctx.scale(scale, scale);
  ctx.translate(-gx, -gy);
  ctx.drawImage(raster, 0, 0, ART.w, ART.h);
  ctx.restore();

  // Shadow, gold rim, and a glassy highlight across the top left.
  ctx.save();
  ctx.beginPath();
  ctx.arc(bx, by, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(0,0,0,0.48)';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.strokeStyle = THEME.gold;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(bx, by, r - 1, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(240,201,119,0.32)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(bx, by, r - 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(bx - r * 0.22, by - r * 0.24, r * 0.62, Math.PI * 1.05, Math.PI * 1.45);
  ctx.strokeStyle = 'rgba(255,255,255,0.38)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // The tag names the print and the magnification.
  const tag = `${side === 0 ? 'FIRST PRINT' : 'SECOND PRINT'} ×2`;
  ctx.font = font(14, 700);
  const tw = ctx.measureText(tag).width + 20;
  const tx = Math.max(panelOrigin(side) + 8, Math.min(panelOrigin(side) + LAYOUT.panelW - tw - 8, bx - tw / 2));
  const ty = Math.min(LAYOUT.panelY + LAYOUT.panelH - 30, by + r + 6);
  ctx.fillStyle = 'rgba(9,14,24,0.9)';
  roundRect(ctx, tx, ty, tw, 26, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(240,201,119,0.66)';
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.fillStyle = THEME.gold;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tag, tx + tw / 2, ty + 14);
}

// ---------------------------------------------------------------- the board

// Paint one whole frame. `view` holds the glass (side, ax, ay) or null.
export function paintBoard(ctx, night, view) {
  ctx.save();
  ctx.fillStyle = THEME.board;
  ctx.fillRect(0, 0, LAYOUT.w, LAYOUT.h);
  drawHeader(ctx, night);
  drawPanel(ctx, night, 0);
  drawPanel(ctx, night, 1);
  drawFooter(ctx, night);
  drawEndCard(ctx, night);
  // The plates come last, so a print stays named even under the end card.
  drawPanelLabel(ctx, 0);
  drawPanelLabel(ctx, 1);
  if (view && view.glass && night.screen === SCREEN.PLAY && !night.paused) {
    drawGlass(ctx, night, view.glass.side, view.glass.ax, view.glass.ay);
  }
  ctx.restore();
}
