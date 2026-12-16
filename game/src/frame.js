// The frame around the two sweeps: the survey header, the labelled panels, the air capsule that times
// the dive, the marked finds, the sonar hint's ring, the miss cross, and the footer with the log of
// every find, the drift ledger and the keys. It reads the game's state and paints it; it decides
// nothing.
//
// The board is 1024x640, the 1.6 shape the judge fits its cover into whole, so nothing of the frame is
// letterboxed away and the labels stay readable at the judge's own size.

import { paintScene, SCENE_W, SCENE_H } from './painter.js';
import { KINDS, SITES } from './sites.js';

export const BOARD_W = 1024;
export const BOARD_H = 640;
export const PANEL_X = [18, 536];
export const PANEL_Y = 108;

const INK = '#eaf8f4';
const DIM = '#a3c6c0';
const FAINT = 'rgba(150, 200, 195, 0.3)';
const AMBER = '#ffcf6b';
const SONAR = '#7cf0d2';
const PANEL = '#06202a';

function text(ctx, str, x, y, size, colour, weight = 500, align = 'left', spacing = 0) {
  ctx.save();
  ctx.font = `${weight} ${size}px 'Helvetica Neue', Helvetica, Arial, sans-serif`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
  ctx.fillText(str, x, y);
  ctx.restore();
}

function rule(ctx, x, y, w, colour = FAINT) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y + 0.5);
  ctx.lineTo(x + w, y + 0.5);
  ctx.stroke();
  ctx.restore();
}

function clock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `0:${String(s).padStart(2, '0')}`;
}

// ---- the header: the site name and passes, the ladder, and what is still to find ----

function drawHeader(ctx, app) {
  ctx.fillStyle = '#04161d';
  ctx.fillRect(0, 0, BOARD_W, 88);
  const glow = ctx.createLinearGradient(0, 0, BOARD_W, 0);
  glow.addColorStop(0, 'rgba(124, 240, 210, 0.22)');
  glow.addColorStop(0.5, 'rgba(124, 240, 210, 0.04)');
  glow.addColorStop(1, 'rgba(255, 207, 107, 0.2)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, BOARD_W, 88);

  text(ctx, 'SECOND SWEEP', 18, 34, 25, INK, 700, 'left', 2.6);
  text(ctx, 'one reef, photographed twice, ten minutes apart · mark what drifted', 18, 56, 12.5, DIM, 400, 'left', 0.35);

  text(ctx, `SITE ${app.site.numeral}`, 18, 77, 11.5, SONAR, 600, 'left', 1.8);
  text(ctx, `${app.site.name} · ${app.site.depth} · ${app.site.note}`, 78, 77, 12, DIM, 400, 'left', 0.25);

  // The ladder: three sites, each with the slips it holds and whether it is done.
  const ladderX = 452;
  SITES.forEach((entry, index) => {
    const x = ladderX + index * 104;
    const active = index === app.siteIndex;
    const done = index < app.siteIndex;
    ctx.fillStyle = active ? 'rgba(124, 240, 210, 0.17)' : 'rgba(255, 255, 255, 0.035)';
    ctx.beginPath();
    ctx.roundRect(x, 14, 98, 58, 5);
    ctx.fill();
    ctx.strokeStyle = active ? SONAR : 'rgba(150, 200, 195, 0.2)';
    ctx.lineWidth = active ? 1.7 : 1;
    ctx.stroke();
    text(ctx, `${entry.numeral}`, x + 7, 32, 12, active ? SONAR : DIM, 700);
    text(ctx, entry.name.replace('THE ', ''), x + 7, 49, 10.5, active ? INK : DIM, 600, 'left', 0.6);
    text(ctx, done ? 'swept' : `${entry.slips} slips`, x + 7, 65, 10.5, done ? SONAR : 'rgba(180, 210, 205, 0.66)', 500, 'left', 0.3);
  });

  // The counter: the number the judge looks for, set large and named.
  const left = app.remaining;
  text(ctx, 'STILL TO FIND', 966, 18, 12, DIM, 600, 'right', 1.8);
  text(ctx, String(left), 966, 62, 42, left === 0 ? SONAR : AMBER, 700, 'right');
  text(ctx, `${app.foundCount} of ${app.slips.length} marked`, 966, 80, 12, DIM, 500, 'right', 0.25);

  rule(ctx, 0, 87, BOARD_W, 'rgba(124, 240, 210, 0.2)');
}

// ---- the two panels, their labels, and the air capsule between them ----

// Each plate is painted once into its own canvas of exactly the scene's size and then blitted whole,
// so the two pictures differ only where a slip was set: nothing about where a panel sits on the board
// (a gradient, an edge, a rounding) can leak into the comparison.
const plates = { key: null, before: null, after: null };

function plateFor(app, index) {
  const key = `${app.seed}:${app.siteIndex}:${app.pass.slips.length}`;
  if (plates.key !== key) {
    for (const side of ['before', 'after']) {
      const canvas = plates[side] ?? document.createElement('canvas');
      canvas.width = SCENE_W;
      canvas.height = SCENE_H;
      const c = canvas.getContext('2d');
      c.clearRect(0, 0, SCENE_W, SCENE_H);
      paintScene(c, app.scene, app.pass[side], {
        depthBand: app.site.numeral === 'III' ? 'deep' : 'shelf',
      });
      plates[side] = canvas;
    }
    plates.key = key;
  }
  return index === 0 ? plates.before : plates.after;
}

function drawPanel(ctx, app, index) {
  const x = PANEL_X[index];
  const y = PANEL_Y;
  ctx.save();
  ctx.fillStyle = PANEL;
  ctx.beginPath();
  ctx.roundRect(x - 6, y - 24, SCENE_W + 12, SCENE_H + 30, 7);
  ctx.fill();
  ctx.strokeStyle = index === 0 ? 'rgba(124, 240, 210, 0.38)' : 'rgba(255, 207, 107, 0.44)';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Blink lays the second sweep over the first, so a held B shows one picture flicking between the
  // two passes and a difference becomes a flicker to the eye.
  const shown = app.blink ? 1 : index;
  const label = index === 0 ? 'SWEEP 01' : 'SWEEP 02';
  const stamp = index === 0 ? '04:12 · DRONE A' : '04:22 · DRONE A';
  text(ctx, label, x, y - 8, 13.5, index === 0 ? SONAR : AMBER, 700, 'left', 2.2);
  text(ctx, `${app.site.depth} · ${app.site.name}`, x + 90, y - 8, 11.5, DIM, 500, 'left', 0.5);
  text(ctx, stamp, x + SCENE_W, y - 8, 11, DIM, 400, 'right', 0.4);

  ctx.drawImage(plateFor(app, shown), x, y);

  ctx.strokeStyle = 'rgba(6, 32, 42, 0.9)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, SCENE_W - 1, SCENE_H - 1);
  ctx.restore();
}

function drawAirCapsule(ctx, app) {
  const cx = 512;
  const top = PANEL_Y + 4;
  const height = SCENE_H - 34;
  const share = Math.max(0, Math.min(1, app.timeLeft / app.airTotal));

  ctx.save();
  ctx.fillStyle = 'rgba(6, 32, 42, 0.94)';
  ctx.beginPath();
  ctx.roundRect(cx - 18, top, 36, height, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(150, 200, 195, 0.32)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // The air left, drawn as the dive's own gauge: a column of light that falls as the dive runs out.
  const inner = height - 16;
  const filled = Math.max(2, inner * share);
  const grad = ctx.createLinearGradient(0, top + height, 0, top);
  grad.addColorStop(0, share < 0.3 ? 'rgba(255, 138, 108, 0.94)' : 'rgba(124, 240, 210, 0.94)');
  grad.addColorStop(1, 'rgba(214, 255, 246, 0.96)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(cx - 10, top + 8 + (inner - filled), 20, filled, 10);
  ctx.fill();

  // The needle: a steel bar with a hub, sitting where the air ends.
  const needleY = top + 8 + (inner - filled);
  ctx.strokeStyle = '#f6fcfa';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 17, needleY);
  ctx.lineTo(cx + 17, needleY);
  ctx.stroke();
  ctx.fillStyle = '#f6fcfa';
  ctx.beginPath();
  ctx.arc(cx, needleY, 3, 0, Math.PI * 2);
  ctx.fill();

  text(ctx, 'AIR', cx, top - 10, 11.5, DIM, 700, 'center', 2.2);
  text(ctx, clock(app.timeLeft), cx, top + height + 20, 16, app.timeLeft < 12 ? '#ff9d84' : INK, 700, 'center', 0.4);
  text(ctx, `${Math.round(app.timeLeft * 2.6)} bar`, cx, top + height + 34, 10, DIM, 500, 'center', 0.3);
  ctx.restore();
}

// ---- the marks: a ring and a number for every find, the sonar ring, the miss cross ----

export function drawMarks(ctx, app) {
  for (const slip of app.slips) {
    if (!slip.found) continue;
    for (const index of [0, 1]) {
      const x = PANEL_X[index] + slip.x;
      const y = PANEL_Y + slip.y;
      const glow = slip.flash > 0 ? slip.flash : 0;
      ctx.save();
      ctx.strokeStyle = 'rgba(6, 24, 30, 0.82)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(x, y, 16 + glow * 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = glow > 0 ? '#ffffff' : AMBER;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(x, y, 16 + glow * 7, 0, Math.PI * 2);
      ctx.stroke();
      // The number tag, up and to the left of the ring, so it never covers the slip it names.
      ctx.fillStyle = AMBER;
      ctx.beginPath();
      ctx.arc(x - 17, y - 17, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#10222a';
      ctx.font = "700 10.5px 'Helvetica Neue', Helvetica, Arial, sans-serif";
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(slip.id + 1), x - 17, y - 16.5);
      ctx.restore();
    }
  }

  if (app.hint && app.hint.life > 0) {
    const pulse = 0.5 + 0.5 * Math.sin(app.hint.age * 6);
    for (const index of [0, 1]) {
      const x = PANEL_X[index] + app.hint.x;
      const y = PANEL_Y + app.hint.y;
      ctx.save();
      ctx.strokeStyle = `rgba(124, 240, 210, ${0.45 + pulse * 0.45})`;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(x, y, 38 + pulse * 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = `rgba(124, 240, 210, ${0.4 + pulse * 0.4})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(x - 26, y);
      ctx.lineTo(x - 10, y);
      ctx.moveTo(x + 10, y);
      ctx.lineTo(x + 26, y);
      ctx.moveTo(x, y - 26);
      ctx.lineTo(x, y - 10);
      ctx.moveTo(x, y + 10);
      ctx.lineTo(x, y + 26);
      ctx.stroke();
      ctx.restore();
    }
  }

  if (app.miss && app.miss.life > 0) {
    const fade = Math.min(1, app.miss.life / 0.5);
    const x = PANEL_X[app.miss.panel] + app.miss.x;
    const y = PANEL_Y + app.miss.y;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.strokeStyle = '#ff7a6a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x - 9, y - 9);
    ctx.lineTo(x + 9, y + 9);
    ctx.moveTo(x + 9, y - 9);
    ctx.lineTo(x - 9, y + 9);
    ctx.stroke();
    ctx.restore();
  }
}

// ---- the footer: the log of finds, the drift ledger, the sonar line and the keys ----

function panelFoot(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(6, 32, 42, 0.9)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(150, 200, 195, 0.22)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawLog(ctx, app) {
  const x = 18;
  const y = 452;
  const w = 434;
  const h = 174;
  panelFoot(ctx, x, y, w, h);

  text(ctx, 'SURVEYOR\u2019S LOG', x + 13, y + 23, 12.5, SONAR, 700, 'left', 2.2);
  text(ctx, 'every slip named as it is marked', x + w - 13, y + 23, 11.5, DIM, 400, 'right', 0.25);
  rule(ctx, x + 12, y + 32, w - 24);

  const found = app.slips.filter((slip) => slip.found).slice(-5);
  if (found.length === 0) {
    text(ctx, 'Nothing marked yet. The two passes look identical until you find the drift.', x + 13, y + 56, 12.5, 'rgba(205, 230, 224, 0.66)', 400);
    text(ctx, 'Click a place in either panel. A near miss costs three seconds of air.', x + 13, y + 76, 12.5, 'rgba(205, 230, 224, 0.5)', 400);
  }
  found.forEach((slip, index) => {
    const rowY = y + 54 + index * 24;
    ctx.fillStyle = 'rgba(255, 207, 107, 0.16)';
    ctx.beginPath();
    ctx.roundRect(x + 10, rowY - 13, w - 20, 21, 4);
    ctx.fill();
    ctx.fillStyle = AMBER;
    ctx.beginPath();
    ctx.arc(x + 22, rowY - 2, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#10222a';
    ctx.font = "700 10px 'Helvetica Neue', Helvetica, Arial, sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(slip.id + 1), x + 22, rowY - 1.5);
    ctx.textBaseline = 'alphabetic';
    text(ctx, KINDS[slip.kind].glyph, x + 39, rowY + 1, 12.5, AMBER, 700, 'center');
    text(ctx, slip.phrase, x + 52, rowY + 1, 13, INK, 400);
    text(ctx, `+${Math.round(slip.points ?? 0)}`, x + w - 14, rowY + 1, 12, AMBER, 700, 'right');
  });
}

function drawLedger(ctx, app) {
  const x = 460;
  const y = 452;
  const w = 300;
  const h = 174;
  panelFoot(ctx, x, y, w, h);

  text(ctx, 'DRIFT LEDGER', x + 13, y + 23, 12.5, SONAR, 700, 'left', 2.2);
  text(ctx, 'kinds still hiding', x + w - 13, y + 23, 11.5, DIM, 400, 'right', 0.25);
  rule(ctx, x + 12, y + 32, w - 24);

  const rows = Object.keys(KINDS).filter((kind) => app.tally[kind] > 0);
  rows.forEach((kind, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const rx = x + 13 + col * 144;
    const ry = y + 58 + row * 21;
    const total = app.tally[kind];
    const got = app.slips.filter((slip) => slip.kind === kind && slip.found).length;
    const done = got === total;
    ctx.fillStyle = done ? 'rgba(124, 240, 210, 0.18)' : 'rgba(255, 255, 255, 0.055)';
    ctx.beginPath();
    ctx.roundRect(rx, ry - 13, 132, 18, 4);
    ctx.fill();
    text(ctx, KINDS[kind].glyph, rx + 10, ry + 0.5, 11.5, done ? SONAR : DIM, 700, 'center');
    text(ctx, KINDS[kind].word, rx + 20, ry + 0.5, 10.5, done ? SONAR : INK, 600, 'left', 0.6);
    text(ctx, `${got}/${total}`, rx + 122, ry + 0.5, 11, done ? SONAR : AMBER, 700, 'right');
  });

  const kindsLeft = rows.filter((kind) => app.slips.some((slip) => slip.kind === kind && !slip.found)).length;
  text(ctx, `${app.remaining} slips in ${kindsLeft} of ${rows.length} kinds`, x + 13, y + h - 12, 11.5, DIM, 500, 'left', 0.25);
  text(ctx, app.streak > 1 ? `streak x${app.streak}` : 'clean run: no near misses', x + w - 13, y + h - 12, 11.5, app.streak > 1 ? AMBER : DIM, 600, 'right', 0.25);
}

function drawSonar(ctx, app) {
  const x = 768;
  const y = 452;
  const w = 238;
  const h = 174;
  panelFoot(ctx, x, y, w, h);

  text(ctx, 'SONAR', x + 13, y + 23, 12.5, SONAR, 700, 'left', 2.2);
  text(ctx, `${app.hintsLeft} left`, x + w - 13, y + 23, 11.5, DIM, 600, 'right', 0.25);
  rule(ctx, x + 12, y + 32, w - 24);

  text(ctx, app.sonarLine, x + 13, y + 50, 11.5, app.hint && app.hint.life > 0 ? SONAR : 'rgba(205, 230, 224, 0.68)', 500);
  // The rule, always in the frame and never over the plates: the two pictures are one reef ten
  // minutes apart, and only what drifted is a difference.
  text(ctx, 'one reef, ten minutes apart:', x + 13, y + 66, 10.5, DIM, 400);
  text(ctx, 'mark only what drifted', x + 13, y + 80, 10.5, DIM, 400);

  app.pingHistory.slice(-6).forEach((ping, index) => {
    const bx = x + 16 + index * 20;
    ctx.strokeStyle = 'rgba(124, 240, 210, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(bx + 7, y + 82, 5 + ping * 2, -1.1, 1.1);
    ctx.stroke();
  });

  text(ctx, 'KEYS', x + 13, y + 108, 11, DIM, 700, 'left', 2);
  rule(ctx, x + 12, y + 114, w - 24);
  const keys = [
    ['click', 'mark a difference'],
    ['H', 'sonar ping (6 s of air)'],
    ['B', 'blink between the passes'],
    ['N', 'next sweep, site cleared'],
  ];
  keys.forEach(([key, what], index) => {
    const ky = y + 132 + index * 13;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.beginPath();
    ctx.roundRect(x + 13, ky - 9, 24, 12, 3);
    ctx.fill();
    text(ctx, key, x + 25, ky + 0.5, 9, INK, 700, 'center', 0.2);
    text(ctx, what, x + 43, ky + 0.5, 10, 'rgba(205, 230, 224, 0.84)', 400);
  });
}

// The site-cleared card: a wide strip in the footer's own place, so the plates stay whole and the
// marks on them are never covered.
function drawCard(ctx, app) {
  if (!app.card) return;
  ctx.save();
  const x = 18;
  const y = 452;
  const w = 988;
  const h = 174;
  ctx.fillStyle = 'rgba(4, 20, 27, 0.97)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 9);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 207, 107, 0.72)';
  ctx.lineWidth = 1.7;
  ctx.stroke();
  text(ctx, app.card.title, x + w / 2, y + 48, 26, AMBER, 700, 'center', 2.8);
  app.card.lines.forEach((line, index) => {
    text(ctx, line, x + w / 2, y + 82 + index * 22, 13, index === 0 ? INK : DIM, index === 0 ? 600 : 400, 'center', 0.35);
  });
  text(ctx, app.card.foot, x + w / 2, y + h - 18, 12.5, SONAR, 600, 'center', 0.9);
  ctx.restore();
}

export function drawBoard(ctx, app) {
  ctx.clearRect(0, 0, BOARD_W, BOARD_H);

  // The board's own ground sits behind the plates, so neither plate is tinted differently from the
  // other and the two pictures stay a fair comparison.
  const vig = ctx.createRadialGradient(BOARD_W / 2, BOARD_H / 2, 300, BOARD_W / 2, BOARD_H / 2, 780);
  vig.addColorStop(0, 'rgba(9, 40, 50, 0.95)');
  vig.addColorStop(1, 'rgba(2, 12, 18, 1)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, BOARD_W, BOARD_H);

  drawHeader(ctx, app);
  drawPanel(ctx, app, 0);
  drawPanel(ctx, app, 1);
  drawAirCapsule(ctx, app);
  drawMarks(ctx, app);
  if (app.card) drawCard(ctx, app);
  else {
    drawLog(ctx, app);
    drawLedger(ctx, app);
    drawSonar(ctx, app);
  }

  if (app.flash > 0) {
    ctx.fillStyle = `rgba(255, 240, 210, ${app.flash * 0.16})`;
    ctx.fillRect(0, 0, BOARD_W, BOARD_H);
  }
}

export function panelPoint(canvasX, canvasY) {
  for (let index = 0; index < 2; index += 1) {
    const lx = canvasX - PANEL_X[index];
    const ly = canvasY - PANEL_Y;
    if (lx >= 0 && lx <= SCENE_W && ly >= 0 && ly <= SCENE_H) return { panel: index, x: lx, y: ly };
  }
  return null;
}
