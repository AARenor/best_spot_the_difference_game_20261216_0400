// The board: header, two plates, the air gauge between them, and the footer with the log, the
// ledger and the sonar. Everything here is layout and type; the reef itself is blitted in from the
// two offscreen canvases main.js painted once.

import { SCENE_W, SCENE_H, CREATURE_NAMES, roundRectPath } from './painter.js';
import { KINDS, SITES, siteKinds } from './sites.js';

export const BOARD_W = 1024;
export const BOARD_H = 640;

export const PLATE_W = SCENE_W;
export const PLATE_H = SCENE_H;
export const PLATE_Y = 108;
export const PLATE_AX = 18;
export const PLATE_BX = 536;
// The panel runs just under the header rule to hold the sweep label above the plate.
const PANEL_TOP = 90;
const LABEL_Y = 103;

const FONT = '"DejaVu Sans", "Inter", "Helvetica Neue", Arial, sans-serif';
const GROUND = '#04161d';
const INK = '#eaf8f4';
const DIM = '#a3c6c0';
const CYAN = '#7cf0d2';
const AMBER = '#ffcf6b';
const PANEL = '#06202a';
const CORAL = '#ff8a6c';

function font(ctx, size, weight = 400, italic = false) {
  ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${FONT}`;
}

function text(ctx, str, x, y, size, color, weight = 400, align = 'left') {
  font(ctx, size, weight);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
  ctx.textAlign = 'left';
}

// Letter-spaced type, drawn per glyph so the spacing is the same in every browser.
function spaced(ctx, str, x, y, size, color, weight, spacing, align = 'left') {
  font(ctx, size, weight);
  ctx.fillStyle = color;
  const glyphs = Array.from(str);
  let total = 0;
  for (const g of glyphs) total += ctx.measureText(g).width + spacing;
  total -= spacing;
  let at = align === 'right' ? x - total : align === 'center' ? x - total / 2 : x;
  ctx.textBaseline = 'alphabetic';
  for (const g of glyphs) {
    ctx.fillText(g, at, y);
    at += ctx.measureText(g).width + spacing;
  }
}

function hairline(ctx, x1, y1, x2, y2, color) {
  ctx.beginPath();
  ctx.moveTo(x1, y1 + 0.5);
  ctx.lineTo(x2, y2 + 0.5);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.stroke();
}

function clock(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `0:${String(whole).padStart(2, '0')}`;
}

const VOWELS = 'aeiou';
function article(name) {
  return `${VOWELS.includes(name[0]) ? 'an' : 'a'} ${name}`;
}

export function slipPhrase(slip) {
  const name = CREATURE_NAMES[slip.el] ?? 'creature';
  const kind = KINDS[slip.kind];
  if (slip.kind === 'count') return `${article(name)} lost a fish`;
  if (slip.kind === 'extra') return `${article(name)} arrived`;
  if (slip.kind === 'gone') return `${article(name)} vanished`;
  return `${article(name)} ${kind.verb}`;
}

export function panelPoint(x, y) {
  if (y < PLATE_Y || y > PLATE_Y + PLATE_H) return null;
  if (x >= PLATE_AX && x <= PLATE_AX + PLATE_W) return { panel: 0, x: x - PLATE_AX, y: y - PLATE_Y };
  if (x >= PLATE_BX && x <= PLATE_BX + PLATE_W) return { panel: 1, x: x - PLATE_BX, y: y - PLATE_Y };
  return null;
}

// ---------------------------------------------------------------- header

function drawLadder(ctx, app) {
  for (let i = 0; i < SITES.length; i += 1) {
    const site = SITES[i];
    const x = 452 + i * 104;
    const y = 16;
    const active = i === app.siteIndex;
    const seen = i < app.siteIndex;
    roundRectPath(ctx, x, y, 98, 58, 7);
    ctx.fillStyle = active ? '#0b2d38' : PANEL;
    ctx.fill();
    ctx.strokeStyle = active ? CYAN : seen ? 'rgba(124, 240, 210, 0.32)' : 'rgba(163, 198, 192, 0.18)';
    ctx.lineWidth = active ? 1.6 : 1;
    ctx.stroke();
    text(ctx, site.numeral, x + 10, y + 20, 12, active ? CYAN : DIM, 600);
    const short = site.name.replace('THE ', '');
    text(ctx, short, x + 10, y + 36, 10.5, active ? INK : DIM, 500);
    text(ctx, `${site.slips} slips`, x + 10, y + 51, 10.5, active ? 'rgba(234,248,244,0.68)' : 'rgba(163,198,192,0.6)');
  }
}

function drawHeader(ctx, app) {
  ctx.fillStyle = GROUND;
  ctx.fillRect(0, 0, BOARD_W, 88);

  spaced(ctx, 'SECOND SWEEP', 18, 34, 25, INK, 700, 2.6);
  text(ctx, 'one reef, photographed twice, ten minutes apart \u00b7 mark what drifted', 18, 56, 12.5, DIM);

  text(ctx, app.site.roman, 18, 77, 11.5, CYAN, 600);
  font(ctx, 11.5, 600);
  const w = ctx.measureText(app.site.roman).width;
  text(ctx, `${app.site.name} \u00b7 ${app.site.depth} m \u00b7 ${app.site.ground}`, 18 + w + 12, 77, 12, 'rgba(163,198,192,0.82)');

  drawLadder(ctx, app);

  text(ctx, 'STILL TO FIND', 966, 18, 12, DIM, 400, 'right');
  text(ctx, String(app.remaining), 966, 62, 42, AMBER, 700, 'right');
  text(ctx, `${app.foundCount} of ${app.slips.length} marked`, 966, 80, 12, DIM, 400, 'right');

  hairline(ctx, 0, 87, BOARD_W, 87, 'rgba(124, 240, 210, 0.16)');
}

// ---------------------------------------------------------------- plates

function drawPlatePanels(ctx, app) {
  const panels = [
    { x: PLATE_AX, colour: CYAN, tag: 'SWEEP 01', stamp: '04:12 \u00b7 DRONE A' },
    { x: PLATE_BX, colour: AMBER, tag: 'SWEEP 02', stamp: '04:22 \u00b7 DRONE A' },
  ];
  panels.forEach((panel, i) => {
    const px = panel.x;
    roundRectPath(ctx, px - 6, PANEL_TOP, PLATE_W + 12, PLATE_Y - PANEL_TOP + PLATE_H, 9);
    ctx.fillStyle = PANEL;
    ctx.fill();
    ctx.strokeStyle = i === 0 ? 'rgba(124, 240, 210, 0.34)' : 'rgba(255, 207, 107, 0.34)';
    ctx.lineWidth = 1;
    ctx.stroke();

    text(ctx, panel.tag, px + 2, LABEL_Y, 13.5, panel.colour, 700);
    font(ctx, 13.5, 700);
    const tagW = ctx.measureText(panel.tag).width;
    text(ctx, `${app.site.depth} m \u00b7 ${app.site.name}`, px + tagW + 12, LABEL_Y, 11.5, 'rgba(163,198,192,0.9)');
    text(ctx, panel.stamp, px + PLATE_W - 2, LABEL_Y, 11, DIM, 400, 'right');
  });
}

function markRing(ctx, x, y, r, found, clockAt) {
  if (found) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 207, 107, 0.13)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = AMBER;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  } else {
    ctx.save();
    ctx.setLineDash([6, 5]);
    ctx.lineDashOffset = -clockAt * 26;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(124, 240, 210, 0.95)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
}

function amberTag(ctx, x, y, label) {
  ctx.beginPath();
  ctx.arc(x, y, 9, 0, Math.PI * 2);
  ctx.fillStyle = AMBER;
  ctx.fill();
  ctx.strokeStyle = '#2a1c02';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  text(ctx, String(label), x, y + 3.6, 10, '#231903', 700, 'center');
}

function drawPlateMarks(ctx, app) {
  const { slips } = app;
  for (const slip of slips) {
    if (!slip.found) continue;
    for (const px of [PLATE_AX, PLATE_BX]) {
      const x = px + slip.x;
      const y = PLATE_Y + slip.y;
      markRing(ctx, x, y, slip.r, true, app.clock);
      if (slip.fromX !== null) {
        ctx.save();
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.arc(px + slip.fromX, PLATE_Y + slip.fromY, slip.r * 0.66, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 207, 107, 0.55)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      }
      const tx = Math.min(px + PLATE_W - 12, Math.max(px + 12, x + slip.r * 0.74));
      const ty = Math.min(PLATE_Y + PLATE_H - 12, Math.max(PLATE_Y + 12, y - slip.r * 0.74));
      amberTag(ctx, tx, ty, slip.id + 1);
    }
  }

  if (app.hint && app.hint.life > 0) {
    const slip = slips[app.hint.slip];
    if (slip && !slip.found) {
      for (const px of [PLATE_AX, PLATE_BX]) {
        const x = px + slip.x;
        const y = PLATE_Y + slip.y;
        const pulse = (Math.sin(app.clock * 5) + 1) / 2;
        ctx.save();
        ctx.setLineDash([9, 7]);
        ctx.lineDashOffset = -app.clock * 30;
        ctx.beginPath();
        ctx.arc(x, y, slip.r + 10 + pulse * 5, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(124, 240, 210, ${(0.35 + 0.55 * (app.hint.life > 0.6 ? 1 : app.hint.life / 0.6)).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  if (app.miss && app.miss.life > 0) {
    const base = app.miss.panel === 0 ? PLATE_AX : PLATE_BX;
    const x = base + app.miss.x;
    const y = PLATE_Y + app.miss.y;
    const fade = Math.min(1, app.miss.life / 0.45);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.strokeStyle = '#ff6b5e';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 11, y - 11);
    ctx.lineTo(x + 11, y + 11);
    ctx.moveTo(x + 11, y - 11);
    ctx.lineTo(x - 11, y + 11);
    ctx.stroke();
    ctx.restore();
  }
}

function drawPlates(ctx, app) {
  const plateY = PLATE_Y;
  // Plate A shows the second sweep while B is held, so the two can be blinked against each other.
  const a = app.heldB ? app.plates[1] : app.plates[0];
  ctx.drawImage(a, PLATE_AX, plateY, PLATE_W, PLATE_H);
  ctx.drawImage(app.plates[1], PLATE_BX, plateY, PLATE_W, PLATE_H);

  ctx.strokeStyle = app.heldB ? AMBER : 'rgba(124, 240, 210, 0.4)';
  ctx.lineWidth = app.heldB ? 2 : 1;
  ctx.strokeRect(PLATE_AX - 0.5, plateY - 0.5, PLATE_W + 1, PLATE_H + 1);
  ctx.strokeStyle = 'rgba(255, 207, 107, 0.4)';
  ctx.lineWidth = 1;
  ctx.strokeRect(PLATE_BX - 0.5, plateY - 0.5, PLATE_W + 1, PLATE_H + 1);

  if (app.heldB) {
    ctx.fillStyle = 'rgba(255, 207, 107, 0.9)';
    roundRectPath(ctx, PLATE_AX + 8, plateY + 8, 132, 20, 5);
    ctx.fill();
    text(ctx, 'SWEEP 02 \u00b7 HELD', PLATE_AX + 16, plateY + 22, 10.5, '#231903', 700);
  }
}

// ---------------------------------------------------------------- gauge

function drawGauge(ctx, app) {
  const cx = 512;
  const top = 112;
  const bottom = 418;
  roundRectPath(ctx, cx - 18, top, 36, bottom - top, 16);
  ctx.fillStyle = PANEL;
  ctx.fill();
  ctx.strokeStyle = 'rgba(124, 240, 210, 0.28)';
  ctx.lineWidth = 1;
  ctx.stroke();

  const share = Math.max(0, Math.min(1, app.timeLeft / app.airMax));
  const innerTop = top + 8;
  const innerBottom = bottom - 8;
  const colH = innerBottom - innerTop;
  const fillH = Math.max(4, colH * share);
  const fillTop = innerBottom - fillH;
  const low = share < 0.3;

  ctx.save();
  roundRectPath(ctx, cx - 10, innerTop, 20, colH, 10);
  ctx.clip();
  ctx.fillStyle = 'rgba(3, 18, 24, 0.9)';
  ctx.fillRect(cx - 10, innerTop, 20, colH);
  const grad = ctx.createLinearGradient(0, fillTop, 0, innerBottom);
  if (low) {
    grad.addColorStop(0, '#ffb59f');
    grad.addColorStop(1, CORAL);
  } else {
    grad.addColorStop(0, '#f4fffb');
    grad.addColorStop(0.35, CYAN);
    grad.addColorStop(1, '#3ec9b4');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(cx - 10, fillTop, 20, fillH + 1);
  ctx.restore();

  // The needle rides the top of the fill.
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 12, fillTop - 1, 24, 2);
  ctx.beginPath();
  ctx.arc(cx, fillTop, 3, 0, Math.PI * 2);
  ctx.fillStyle = low ? CORAL : '#ffffff';
  ctx.fill();

  text(ctx, 'AIR', cx, top - 7, 11.5, DIM, 600, 'center');
  text(ctx, clock(app.timeLeft), cx, 438, 16, low ? CORAL : INK, 700, 'center');
  text(ctx, `${Math.round(45 * share)} bar`, cx, 450, 10, 'rgba(163,198,192,0.72)', 400, 'center');
}

// ---------------------------------------------------------------- footer

function drawLog(ctx, app) {
  const x = 18;
  const y = 452;
  const w = 434;
  const h = 174;
  roundRectPath(ctx, x, y, w, h, 9);
  ctx.fillStyle = PANEL;
  ctx.fill();
  ctx.strokeStyle = 'rgba(124, 240, 210, 0.2)';
  ctx.lineWidth = 1;
  ctx.stroke();

  text(ctx, "SURVEYOR'S LOG", x + 14, y + 20, 12.5, CYAN, 700);
  text(ctx, 'every slip named as it is marked', x + w - 14, y + 20, 11.5, 'rgba(163,198,192,0.72)', 400, 'right');
  hairline(ctx, x + 14, y + 27, x + w - 14, y + 27, 'rgba(124, 240, 210, 0.14)');

  const rows = app.log.slice(-5);
  for (let i = 0; i < 5; i += 1) {
    const cy = y + 44 + i * 25;
    if (i >= rows.length) {
      text(ctx, '\u2014', x + 42, cy + 4.5, 13, 'rgba(163,198,192,0.2)');
      continue;
    }
    const row = rows[i];
    ctx.beginPath();
    ctx.arc(x + 26, cy, 8, 0, Math.PI * 2);
    ctx.fillStyle = AMBER;
    ctx.fill();
    text(ctx, String(row.n), x + 26, cy + 3.4, 10, '#231903', 700, 'center');
    text(ctx, KINDS[row.kind].glyph, x + 42, cy + 4.5, 13, AMBER, 600);
    text(ctx, row.text, x + 56, cy + 4.5, 13, INK, 400);
    text(ctx, `+${row.points}`, x + w - 14, cy + 4.5, 12, AMBER, 600, 'right');
  }
}

function drawLedger(ctx, app) {
  const x = 460;
  const y = 452;
  const w = 300;
  const h = 174;
  roundRectPath(ctx, x, y, w, h, 9);
  ctx.fillStyle = PANEL;
  ctx.fill();
  ctx.strokeStyle = 'rgba(124, 240, 210, 0.2)';
  ctx.lineWidth = 1;
  ctx.stroke();

  text(ctx, 'DRIFT LEDGER', x + 14, y + 20, 12.5, CYAN, 700);
  hairline(ctx, x + 14, y + 27, x + w - 14, y + 27, 'rgba(124, 240, 210, 0.14)');

  const rows = siteKinds(app.site).map((key) => {
    const of = app.slips.filter((slip) => slip.kind === key);
    return { key, total: of.length, found: of.filter((slip) => slip.found).length };
  });
  rows.forEach((row, i) => {
    const col = i % 2;
    const line = Math.floor(i / 2);
    const cxp = x + 14 + col * 140;
    const cyp = y + 34 + line * 21;
    const done = row.found === row.total;
    roundRectPath(ctx, cxp, cyp, 132, 18, 5);
    ctx.fillStyle = done ? 'rgba(255, 207, 107, 0.16)' : 'rgba(124, 240, 210, 0.06)';
    ctx.fill();
    ctx.strokeStyle = done ? 'rgba(255, 207, 107, 0.5)' : 'rgba(163, 198, 192, 0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();
    text(ctx, KINDS[row.key].glyph, cxp + 8, cyp + 13, 11.5, done ? AMBER : 'rgba(163,198,192,0.8)', 600);
    text(ctx, KINDS[row.key].word, cxp + 24, cyp + 13, 10.5, done ? INK : 'rgba(234,248,244,0.78)', 400);
    text(ctx, `${row.found}/${row.total}`, cxp + 124, cyp + 13, 10.5, done ? AMBER : 'rgba(163,198,192,0.7)', 600, 'right');
  });

  const kindsTotal = rows.length;
  const kindsFound = rows.filter((row) => row.found === row.total).length;
  text(ctx, `${app.foundCount} slips in ${kindsFound} of ${kindsTotal} kinds`, x + 14, y + h - 24, 11.5, DIM);
  const streak = app.streak > 0 ? `${app.streak} clean in a row` : 'no clean marks yet';
  text(ctx, streak, x + w - 14, y + h - 24, 11.5, app.streak > 0 ? AMBER : 'rgba(163,198,192,0.55)', 600, 'right');
  text(ctx, app.misses > 0 ? `${app.misses} miss${app.misses === 1 ? '' : 'es'} so far` : 'no misses so far', x + 14, y + h - 9, 10.5, 'rgba(163,198,192,0.55)');
}

function sonarArcs(ctx, x, y, t) {
  for (let i = 0; i < 3; i += 1) {
    const phase = (t * 0.5 + i / 3) % 1;
    ctx.beginPath();
    ctx.arc(x, y, 6 + phase * 20, -Math.PI * 0.72, -Math.PI * 0.28);
    ctx.strokeStyle = `rgba(124, 240, 210, ${(0.6 * (1 - phase)).toFixed(3)})`;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
}

function drawSonar(ctx, app) {
  const x = 768;
  const y = 452;
  const w = 238;
  const h = 174;
  roundRectPath(ctx, x, y, w, h, 9);
  ctx.fillStyle = PANEL;
  ctx.fill();
  ctx.strokeStyle = 'rgba(124, 240, 210, 0.2)';
  ctx.lineWidth = 1;
  ctx.stroke();

  text(ctx, 'SONAR', x + 14, y + 20, 12.5, CYAN, 700);
  sonarArcs(ctx, x + w - 30, y + 30, app.clock);
  hairline(ctx, x + 14, y + 27, x + w - 14, y + 27, 'rgba(124, 240, 210, 0.14)');

  const line = app.hint && app.hint.life > 0
    ? `${app.hint.words}`
    : `${app.pings} ping${app.pings === 1 ? '' : 's'} left in the tank`;
  text(ctx, line, x + 14, y + 44, 11.5, app.hint && app.hint.life > 0 ? CYAN : 'rgba(163,198,192,0.85)');

  text(ctx, 'one reef, ten minutes apart:', x + 14, y + 62, 10.5, 'rgba(163,198,192,0.6)');
  text(ctx, 'mark only what drifted', x + 14, y + 75, 10.5, 'rgba(163,198,192,0.6)');

  text(ctx, 'KEYS', x + 14, y + 96, 10, 'rgba(163,198,192,0.7)', 700);
  const keys = [
    ['click', 'mark a difference'],
    ['H', 'sonar ping (6 s of air)'],
    ['B', 'blink between the passes'],
    ['N', 'next sweep, site cleared'],
  ];
  keys.forEach((row, i) => {
    const ky = y + 112 + i * 12.5;
    roundRectPath(ctx, x + 14, ky - 8, 26, 11, 3);
    ctx.fillStyle = 'rgba(124, 240, 210, 0.12)';
    ctx.fill();
    text(ctx, row[0], x + 27, ky + 0.5, 8.5, CYAN, 700, 'center');
    text(ctx, row[1], x + 46, ky + 0.5, 9.5, 'rgba(163,198,192,0.82)');
  });
}

// ---------------------------------------------------------------- the wide card

function drawCard(ctx, app) {
  const card = app.card;
  if (!card) return;
  const x = 18;
  const y = 452;
  const w = 988;
  const h = 174;
  roundRectPath(ctx, x, y, w, h, 11);
  ctx.fillStyle = '#08242e';
  ctx.fill();
  ctx.strokeStyle = app.phase === 'cleared' ? 'rgba(255, 207, 107, 0.55)' : 'rgba(124, 240, 210, 0.5)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  text(ctx, card.title, x + 34, y + 44, 26, AMBER, 700);
  card.lines.forEach((line, i) => {
    text(ctx, line, x + 34, y + 74 + i * 22, 13, 'rgba(234,248,244,0.9)', 400);
  });
  text(ctx, card.foot, x + 34, y + h - 20, 13, CYAN, 600);
  if (card.badge) {
    text(ctx, card.badge, x + w - 34, y + 44, 15, CYAN, 700, 'right');
  }
}

// ---------------------------------------------------------------- board

export function drawBoard(ctx, app) {
  ctx.save();
  ctx.fillStyle = GROUND;
  ctx.fillRect(0, 0, BOARD_W, BOARD_H);

  drawHeader(ctx, app);
  drawPlatePanels(ctx, app);
  drawPlates(ctx, app);
  drawPlateMarks(ctx, app);
  drawGauge(ctx, app);

  drawLog(ctx, app);
  drawLedger(ctx, app);
  drawSonar(ctx, app);
  drawCard(ctx, app);
  ctx.restore();
}
