// frame.js — the whole board: header, two prints, lens, proof book and the end card.

import { PRINTS, KINDS, KIND_WORD, HINTS } from './content.js';
import { ART, drawScene } from './scene.js';
import { SCREEN, slipBox } from './hunt.js';

export const LAYOUT = {
  w: 1280,
  h: 800,
  header: 112,
  panelY: 120,
  panelW: 603,
  gap: 22,
  margin: 26,
  footer: 574,
  mount: 6,
};

const ART_SCALE = (LAYOUT.panelW - LAYOUT.mount * 2) / ART.w;

const INK = {
  night: '#0b121a',
  plate: '#131c26',
  plateSoft: '#18232f',
  gold: '#f2c469',
  goldDim: '#a8863f',
  cream: '#f6ecda',
  creamSoft: '#c9bda8',
  amber: '#ffb35c',
  blue: '#7fd0ff',
  red: '#ff6f5e',
  green: '#8fe0a8',
  ink: '#0a0f14',
};

const FONT = '"Helvetica Neue", Helvetica, Arial, sans-serif';
const font = (px, weight = '400') => `${weight} ${px}px ${FONT}`;

export function panelAt(side) {
  const x = LAYOUT.margin + side * (LAYOUT.panelW + LAYOUT.gap);
  return { x, y: LAYOUT.panelY, w: LAYOUT.panelW, h: LAYOUT.mount * 2 + ART.h * ART_SCALE };
}

export function artToScreen(side, ax, ay) {
  const p = panelAt(side);
  return [p.x + LAYOUT.mount + ax * ART_SCALE, p.y + LAYOUT.mount + ay * ART_SCALE];
}

export function screenToArt(sx, sy) {
  for (const side of [0, 1]) {
    const p = panelAt(side);
    const ax = (sx - p.x - LAYOUT.mount) / ART_SCALE;
    const ay = (sy - p.y - LAYOUT.mount) / ART_SCALE;
    if (ax >= 0 && ax <= ART.w && ay >= 0 && ay <= ART.h) return { side, ax, ay };
  }
  return null;
}

// ------------------------------------------------------------------ small parts

function plate(ctx, x, y, w, h, fill, edge) {
  const r = 8;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
}

function text(ctx, str, x, y, px, color, weight = '400', align = 'left') {
  ctx.font = font(px, weight);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
  return ctx.measureText(str).width;
}

function fitText(ctx, str, x, y, px, color, weight, maxWidth) {
  let size = px;
  ctx.font = font(size, weight);
  while (size > 15 && ctx.measureText(str).width > maxWidth) {
    size -= 1;
    ctx.font = font(size, weight);
  }
  return text(ctx, str, x, y, size, color, weight);
}

// ------------------------------------------------------------------ header

function drawLadder(ctx, night) {
  const x0 = 386;
  const chipW = 180;
  const gap = 12;
  for (let i = 0; i < PRINTS.length; i += 1) {
    const x = x0 + i * (chipW + gap);
    const here = night.print === i && night.screen === SCREEN.PLAY;
    const proved = night.printClears[i];
    const fill = proved ? '#1d3326' : here ? '#2c2416' : '#141d27';
    const edge = proved ? '#5fbf86' : here ? INK.gold : '#2c3a48';
    plate(ctx, x, 8, chipW, 68, fill, edge);
    text(ctx, PRINTS[i].name, x + 12, 32, 18, proved ? INK.green : here ? INK.gold : INK.cream, '700');
    text(ctx, `${PRINTS[i].slips} slips · ${PRINTS[i].seconds}s`, x + 12, 53, 16, INK.creamSoft);
    const state = proved ? 'proved' : here ? 'now' : 'later';
    text(ctx, state, x + 12, 71, 16, proved ? INK.green : here ? INK.amber : '#8b9aa8', '700');
  }
}

function drawOil(ctx, night) {
  const x = 386;
  const y = 84;
  const w = 554;
  const h = 22;
  const seconds = Math.max(0, Math.ceil(night.oil));
  text(ctx, 'OIL', x, y + 17, 19, INK.cream, '700');
  text(ctx, `${seconds}s`, x + 54, y + 17, 19, night.oil <= 6 ? INK.red : INK.cream, '700');
  const barX = x + 156;
  const barW = w - 156;
  plate(ctx, barX - 2, y - 2, barW + 4, h + 4, '#0a1016', '#2c3a48');
  const fraction = night.oilFraction;
  const fill = fraction > 0.5 ? INK.amber : fraction > 0.22 ? '#ff9d4a' : INK.red;
  const barWid = Math.max(0, barW * fraction);
  if (barWid > 2) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(barX, y, barWid, h, 4);
    else ctx.rect(barX, y, barWid, h);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(barX, y, Math.max(0, barWid), 3);
  ctx.strokeStyle = 'rgba(255,255,255,0.09)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i += 1) {
    const gx = barX + (barW / 4) * i;
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx, y + h);
    ctx.stroke();
  }
}

function drawCounter(ctx, night) {
  const x = 962;
  const y = 4;
  const w = 292;
  const h = 100;
  plate(ctx, x, y, w, h, '#16202b', '#34485a');
  text(ctx, 'STILL HIDING', x + 16, y + 24, 16, INK.creamSoft, '700');
  const hiding = night.hiding;
  const total = night.current.length;
  const big = String(hiding);
  text(ctx, big, x + 16, y + 88, 52, hiding === 0 ? INK.green : INK.gold, '700');
  const bigW = ctx.measureText(big).width;
  text(ctx, `of ${total}`, x + 26 + bigW, y + 64, 18, INK.cream, '700');
  text(ctx, 'in print', x + 26 + bigW, y + 88, 16, INK.creamSoft);
}

function drawHeader(ctx, night) {
  ctx.fillStyle = '#0e1721';
  ctx.fillRect(0, 0, LAYOUT.w, LAYOUT.header);
  const glow = ctx.createLinearGradient(0, 0, LAYOUT.w, 0);
  glow.addColorStop(0, 'rgba(255, 179, 92, 0.12)');
  glow.addColorStop(0.5, 'rgba(255, 179, 92, 0.02)');
  glow.addColorStop(1, 'rgba(127, 208, 255, 0.08)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, LAYOUT.w, LAYOUT.header);
  text(ctx, 'LANTERN WATCH', 26, 52, 39, INK.cream, '700');
  text(ctx, 'two prints, one night · find the changes', 26, 76, 17, INK.creamSoft);
  drawLadder(ctx, night);
  drawOil(ctx, night);
  drawCounter(ctx, night);
  ctx.fillStyle = 'rgba(242,196,105,0.35)';
  ctx.fillRect(0, LAYOUT.header - 2, LAYOUT.w, 2);
}

// ------------------------------------------------------------------ panels

function drawFoundBoxes(ctx, night, slips) {
  for (const slip of slips) {
    if (!night.found.includes(slip.id)) continue;
    const union = slipBox(slip);
    for (const side of [0, 1]) {
      const [bx, by] = artToScreen(side, union[0], union[1]);
      const bw = union[2] * ART_SCALE;
      const bh = union[3] * ART_SCALE;
      ctx.strokeStyle = 'rgba(242,196,105,0.22)';
      ctx.lineWidth = 7;
      ctx.strokeRect(bx - 3, by - 3, bw + 6, bh + 6);
      ctx.strokeStyle = INK.gold;
      ctx.lineWidth = 2.6;
      ctx.strokeRect(bx - 3, by - 3, bw + 6, bh + 6);
    }
    const [badgeX, badgeY] = artToScreen(1, slip.rect[0] + slip.rect[2], slip.rect[1]);
    const n = night.numbers?.[slip.id] ?? night.marked;
    ctx.fillStyle = INK.gold;
    ctx.beginPath();
    ctx.arc(badgeX, badgeY, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0a0f14';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, String(n), badgeX, badgeY + 6, 16, INK.ink, '700', 'center');
  }
}

function drawRings(ctx, night, slips) {
  for (const ring of night.rings) {
    const slip = slips.find((s) => s.id === ring.id);
    if (!slip) continue;
    const union = slipBox(slip);
    for (const side of [0, 1]) {
      const [bx, by] = artToScreen(side, union[0], union[1]);
      const bw = union[2] * ART_SCALE;
      const bh = union[3] * ART_SCALE;
      ctx.save();
      ctx.setLineDash([7, 6]);
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = INK.blue;
      ctx.strokeRect(bx - 8, by - 8, bw + 16, bh + 16);
      ctx.restore();
    }
  }
}

function drawMarks(ctx, night, side) {
  for (const mark of night.marks) {
    if (mark.kind !== 'miss') continue;
    const alpha = Math.min(1, mark.left / 0.4);
    const [mx, my] = artToScreen(side, mark.x, mark.y);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = INK.red;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mx - 13, my - 13);
    ctx.lineTo(mx + 13, my + 13);
    ctx.moveTo(mx + 13, my - 13);
    ctx.lineTo(mx - 13, my + 13);
    ctx.stroke();
    ctx.restore();
  }
}

function drawPanel(ctx, night, side) {
  const p = panelAt(side);
  const slips = night.current;

  plate(ctx, p.x - 2, p.y - 2, p.w + 4, p.h + 4, '#2a2016', '#4a3a24');

  const artX = p.x + LAYOUT.mount;
  const artY = p.y + LAYOUT.mount;
  const artW = ART.w * ART_SCALE;
  const artH = ART.h * ART_SCALE;

  ctx.save();
  ctx.beginPath();
  ctx.rect(artX, artY, artW, artH);
  ctx.clip();
  ctx.translate(artX, artY);
  ctx.scale(ART_SCALE, ART_SCALE);
  if (side === 0) {
    drawScene(ctx, {});
  } else {
    const deltas = {};
    for (const slip of slips) deltas[slip.id] = slip.kind;
    drawScene(ctx, deltas);
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(242,196,105,0.28)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(artX - 0.5, artY - 0.5, artW + 1, artH + 1);

  drawFoundBoxes(ctx, night, slips);
  drawRings(ctx, night, slips);
  drawMarks(ctx, night, side);

  // The label chip goes on last, so a found box never covers the print's name.
  const label = side === 0 ? 'FIRST PRINT' : 'SECOND PRINT';
  const sub = side === 0 ? 'as the bell struck' : 'a moment later';
  plate(ctx, artX + 5, artY + 3, 206, 44, 'rgba(8, 12, 18, 0.9)', 'rgba(242,196,105,0.45)');
  text(ctx, label, artX + 16, artY + 22, 17, side === 0 ? INK.cream : INK.gold, '700');
  text(ctx, sub, artX + 16, artY + 40, 15, INK.creamSoft);
}

// ------------------------------------------------------------------ glass

export function drawGlass(ctx, night, side, ax, ay) {
  const radius = 86;
  const [sx, sy] = artToScreen(side, ax, ay);
  // Keep the lens inside its panel.
  const p = panelAt(side);
  const minX = p.x + radius + 10;
  const maxX = p.x + p.w - radius - 10;
  const minY = p.y + radius + 10;
  const maxY = p.y + p.h - radius - 10;
  const cx = Math.max(minX, Math.min(maxX, sx));
  const cy = Math.max(minY, Math.min(maxY, sy));

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#0a1016';
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  const zoom = 1.95;
  ctx.translate(cx, cy);
  ctx.scale(ART_SCALE * zoom, ART_SCALE * zoom);
  ctx.translate(-ax, -ay);
  if (side === 0) {
    drawScene(ctx, {});
  } else {
    const deltas = {};
    for (const slip of night.current) deltas[slip.id] = slip.kind;
    drawScene(ctx, deltas);
  }
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 4, 0, Math.PI * 2);
  ctx.strokeStyle = INK.gold;
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 9, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(242,196,105,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx - radius * 0.32, cy - radius * 0.34, radius * 0.42, Math.PI * 1.05, Math.PI * 1.55);
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 4;
  ctx.stroke();
  const tag = `${side === 0 ? 'FIRST' : 'SECOND'} PRINT ×2`;
  ctx.font = font(15, '700');
  const tw = ctx.measureText(tag).width + 22;
  const tx = cx - tw / 2;
  const ty = cy + radius - 8;
  plate(ctx, tx, ty, tw, 26, 'rgba(9, 14, 20, 0.94)', INK.gold);
  text(ctx, tag, cx, ty + 18, 15, INK.gold, '700', 'center');
  ctx.restore();
  return { cx, cy, radius };
}

// ------------------------------------------------------------------ footer

function drawProofBook(ctx, night) {
  const x = 26;
  const y = LAYOUT.footer;
  text(ctx, 'PROOF BOOK', x, y + 22, 16, '#e0b76c', '700');
  const rows = night.proof.slice(0, 3);
  if (!rows.length) {
    text(ctx, 'nothing proved yet · click a change in either print', x + 4, y + 56, 18, INK.creamSoft);
    text(ctx, 'a gold box lands round both prints when you have it', x + 4, y + 84, 17, '#8b9aa8');
    return;
  }
  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    const ry = y + 44 + i * 28;
    ctx.fillStyle = 'rgba(143, 224, 168, 0.95)';
    ctx.beginPath();
    ctx.arc(x + 8, ry - 5, 6, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, String(row.number), x + 8, ry - 1, 14, INK.ink, '700', 'center');
    fitText(ctx, row.story, x + 22, ry, 19, INK.cream, '400', 400);
    plate(ctx, x + 452, ry - 18, 86, 24, 'rgba(242,196,105,0.14)', 'rgba(242,196,105,0.55)');
    text(ctx, row.kindWord, x + 495, ry - 1, 14, INK.gold, '700', 'center');
  }
}

function remainingByKind(night) {
  const tally = { gone: 0, moved: 0, colour: 0, size: 0 };
  for (const slip of night.current) {
    if (night.found.includes(slip.id)) continue;
    tally[slip.kind] += 1;
  }
  return tally;
}

function drawKinds(ctx, night) {
  const x = 664;
  const y = LAYOUT.footer;
  text(ctx, 'WHAT IS STILL HIDING', x, y + 20, 18, '#f0c274', '700');
  const tally = remainingByKind(night);
  const w = 140;
  const gap = 6;
  for (let i = 0; i < KINDS.length; i += 1) {
    const kind = KINDS[i];
    const cx = x + i * (w + gap);
    const cy = y + 28;
    const left = tally[kind];
    plate(ctx, cx, cy, w, 44, left ? '#1d3040' : '#161f28', left ? '#7fd0ff' : '#38485a');
    text(ctx, KIND_WORD[kind], cx + 11, cy + 29, 19, left ? INK.cream : '#93a3b1', '700');
    text(ctx, String(left), cx + w - 12, cy + 31, 25, left ? INK.amber : '#93a3b1', '700', 'right');
  }
}

function drawTally(ctx, night) {
  const x = 664;
  const y = LAYOUT.footer + 72;
  text(ctx, `MARKED ${night.marked} OF ${night.slipsTotal}`, x, y + 26, 21, INK.cream, '700');
  text(ctx, `STREAK ${night.streak}`, x + 258, y + 26, 19, INK.amber, '700');
  text(ctx, `HINTS ${night.hints} OF ${HINTS}`, x + 392, y + 26, 19, INK.blue, '700');
}

function drawFooter(ctx, night) {
  ctx.fillStyle = '#0c141c';
  ctx.fillRect(0, LAYOUT.footer - 6, LAYOUT.w, LAYOUT.h - LAYOUT.footer + 6);
  ctx.fillStyle = 'rgba(242,196,105,0.3)';
  ctx.fillRect(0, LAYOUT.footer - 6, LAYOUT.w, 1.5);
  drawProofBook(ctx, night);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(652, LAYOUT.footer + 4, 1, 96);
  drawKinds(ctx, night);
  drawTally(ctx, night);

  // The last thing that happened, unless it only repeats the top row of the proof book: a find
  // is named there already, so the line then says what is left to do instead.
  const repeat = night.proof.length > 0 && night.line === night.proof[0].story;
  const line = repeat ? `${night.remaining().length} still hiding · click either print` : night.line;
  text(ctx, line, 26, 730, 20, night.screen === SCREEN.OVER ? INK.red : INK.cream);
  text(
    ctx,
    'click a change · H hint · G glass · P pause · M sound · R restart · Tab other print · arrows + Space',
    26,
    770,
    16,
    '#9aa9b7',
  );
}

// ------------------------------------------------------------------ end card

function drawEndCard(ctx, night) {
  const w = 660;
  const h = 280;
  const x = (LAYOUT.w - w) / 2;
  const y = 186;
  const proved = night.screen === SCREEN.PROVED;
  const paused = night.paused && night.screen === SCREEN.PLAY;
  ctx.fillStyle = 'rgba(6, 10, 14, 0.74)';
  ctx.fillRect(0, LAYOUT.panelY - 6, LAYOUT.w, 440);
  plate(ctx, x, y, w, h, '#111b25', proved ? INK.gold : paused ? INK.blue : INK.red);
  plate(ctx, x + 3, y + 3, w - 6, h - 6, 'rgba(0,0,0,0)', 'rgba(255,255,255,0.09)');

  const head = proved ? 'ALL THREE PRINTS PROVED' : paused ? 'THE WATCH IS PAUSED' : 'THE OIL IS OUT';
  const colour = proved ? INK.gold : paused ? INK.blue : INK.red;
  text(ctx, head, LAYOUT.w / 2, y + 58, 34, colour, '700', 'center');
  const sub = proved
    ? `${night.marked} marked · ${night.misses} missed · ${night.bestStreak} in a row`
    : paused
      ? 'press P to take the watch up again'
      : `${night.marked} of ${night.slipsTotal} marked · the harbour goes dark`;
  text(ctx, sub, LAYOUT.w / 2, y + 92, 20, INK.cream, '400', 'center');

  PRINTS.forEach((pr, i) => {
    const cx = x + 46 + i * 190;
    plate(ctx, cx, y + 120, 178, 44, '#0d151d', '#26333f');
    const line = `${pr.name} · ${night.printClears[i] ? 'proved' : `${night.foundByPrint[i].length}/${night.deal.prints[i].length}`}`;
    text(ctx, line, cx + 89, y + 148, 16, night.printClears[i] ? INK.green : INK.creamSoft, '700', 'center');
  });

  const time = Math.round(night.elapsed / 1000);
  text(
    ctx,
    `${time} seconds on the quay · ${Math.max(0, Math.round(night.oil))} seconds of oil left`,
    LAYOUT.w / 2,
    y + 200,
    18,
    INK.creamSoft,
    '400',
    'center',
  );
  text(ctx, 'R to take another watch', LAYOUT.w / 2, y + 240, 20, INK.cream, '700', 'center');
}

// ------------------------------------------------------------------ board

/**
 * Paint the whole board. `ui` may carry { glass: { side, ax, ay }, cursor: { side, ax, ay } }.
 */
export function drawFrame(ctx, night, ui = {}) {
  ctx.save();
  ctx.fillStyle = INK.night;
  ctx.fillRect(0, 0, LAYOUT.w, LAYOUT.h);
  drawHeader(ctx, night);
  drawPanel(ctx, night, 0);
  drawPanel(ctx, night, 1);
  drawFooter(ctx, night);

  if (ui.cursor) {
    const [cx, cy] = artToScreen(ui.cursor.side, ui.cursor.ax, ui.cursor.ay);
    ctx.save();
    ctx.strokeStyle = 'rgba(127, 208, 255, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy);
    ctx.lineTo(cx - 8, cy);
    ctx.moveTo(cx + 8, cy);
    ctx.lineTo(cx + 22, cy);
    ctx.moveTo(cx, cy - 22);
    ctx.lineTo(cx, cy - 8);
    ctx.moveTo(cx, cy + 8);
    ctx.lineTo(cx, cy + 22);
    ctx.stroke();
    ctx.restore();
  }

  if (ui.glass) drawGlass(ctx, night, ui.glass.side, ui.glass.ax, ui.glass.ay);

  if (night.screen !== SCREEN.PLAY || night.paused) drawEndCard(ctx, night);
  ctx.restore();
}

export const PALETTE = INK;
export { ART_SCALE };
