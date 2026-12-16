// All the furniture around the two pictures: the ink top band with the big
// remaining-differences plate, the ink bottom band with keys and scene chips,
// the panel captions, the scene banner and the final card.

import {
  PALETTE, INK, TYPE, FONT_SERIF, FONT_SANS, plate, inkPath, inkCircle, inkLine, inkText, measure, rr,
} from './theme.js';
export const W = 1280;
export const H = 800;
export const TOP_H = 96;
export const BOTTOM_Y = 708;
export const BOTTOM_H = 92;

export function topBand(ctx, run, scene) {
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(0, 0, W, TOP_H);
  // a warm hairline under the band so it reads as a printed edge
  ctx.fillStyle = PALETTE.amber;
  ctx.fillRect(0, TOP_H - 3, W, 3);

  // Title, left.
  inkText(ctx, 'WORKBENCH No. 2', 34, 44, { size: TYPE.title, font: FONT_SERIF, weight: 'bold', color: PALETTE.cream });
  inkText(ctx, scene.name.toUpperCase(), 36, 70, {
    size: 13, weight: 'bold', color: PALETTE.amber, spacing: 2.4,
  });
  inkText(ctx, 'a bicycle workshop, printed twice', 36, 88, { size: 11, weight: '400', color: '#9fb3c0' });

  // Centre plate: the count that matters.
  const left = run.remaining;
  const plateW = 250;
  const plateX = W / 2 - plateW / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 3;
  plate(ctx, plateX, 10, plateW, 74, PALETTE.cream, 16, 3);
  ctx.restore();
  inkText(ctx, String(left), plateX + 52, 62, {
    size: 58, weight: 'bold', font: FONT_SERIF, color: INK, align: 'center', base: 'alphabetic',
  });
  inkText(ctx, 'DIFFERENCES', plateX + 96, 44, { size: 16, weight: 'bold', color: INK, spacing: 1.2 });
  inkText(ctx, 'LEFT', plateX + 96, 66, { size: 16, weight: 'bold', color: PALETTE.rust, spacing: 1.2 });

  // One pip per difference in the scene: solid when found.
  const total = run.changes.length;
  const pipW = Math.min(13, 180 / Math.max(1, total));
  const pipsX = W / 2 - (total * pipW) / 2;
  for (let i = 0; i < total; i += 1) {
    const cx = pipsX + i * pipW + pipW / 2;
    const found = i < run.found.length;
    inkCircle(ctx, cx, 93, 5.2, found ? PALETTE.amber : 'rgba(249,239,220,0.28)', 2, found ? INK : 'rgba(249,239,220,0.5)');
  }

  // Right: clock, time bar, score.
  const secs = Math.max(0, Math.ceil(run.timeLeft));
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  const lowTime = run.timeLeft <= 12;
  inkText(ctx, `${mm}:${ss}`, W - 36, 46, {
    size: 34, weight: 'bold', font: FONT_SERIF, color: lowTime ? PALETTE.red : PALETTE.cream, align: 'right',
  });
  inkText(ctx, 'TIME', W - 122, 44, { size: 11, weight: 'bold', color: '#9fb3c0', align: 'right', spacing: 2 });
  // time bar
  const bx = W - 296;
  const bw = 260;
  plate(ctx, bx, 56, bw, 12, '#16222b', 6, 2, '#4c6070');
  const frac = Math.max(0, Math.min(1, run.timeLeft / 75));
  if (frac > 0.001) {
    rr(ctx, bx + 2, 58, Math.max(3, (bw - 4) * frac), 8, 4);
    ctx.fillStyle = lowTime ? PALETTE.red : PALETTE.amber;
    ctx.fill();
  }
  inkText(ctx, `SCORE ${Math.round(run.score).toString()}`, W - 36, 92, {
    size: 19, weight: 'bold', color: PALETTE.cream, align: 'right',
  });
}

export function panelCaption(ctx, layout, i) {
  const p = layout.panels[i];
  const label = i === 0 ? 'THE ORIGINAL' : 'THE SECOND PRINT';
  const sub = i === 0 ? 'as the bench was left' : 'look closely: it has changed';
  inkText(ctx, label, p.x + 2, p.y - 12, { size: 15, weight: 'bold', font: FONT_SERIF, color: PALETTE.amber, spacing: 1.6 });
  inkText(ctx, sub, p.x + p.size - 2, p.y - 12, { size: 11, weight: '400', color: '#b6c8d4', align: 'right' });
}

export function bottomBand(ctx, run) {
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(0, BOTTOM_Y, W, BOTTOM_H);
  ctx.fillStyle = PALETTE.amber;
  ctx.fillRect(0, BOTTOM_Y, W, 3);

  inkText(ctx, 'SPOT THE DIFFERENCE IN BOTH PRINTS', 34, BOTTOM_Y + 30, {
    size: 13, weight: 'bold', color: PALETTE.amber, spacing: 2,
  });
  inkText(ctx, 'Click a changed thing on either picture. It rings on both.', 34, BOTTOM_Y + 52, {
    size: 13, weight: '400', color: PALETTE.cream,
  });
  inkText(ctx, 'H hint (costs 6s)   P pause   R restart', 34, BOTTOM_Y + 74, {
    size: 12, weight: 'bold', color: '#9fb3c0',
  });

  // Streak and hints, mid band.
  const sx = 470;
  inkText(ctx, 'STREAK', sx, BOTTOM_Y + 30, { size: 11, weight: 'bold', color: '#9fb3c0', spacing: 2 });
  inkText(ctx, `${run.streak}`, sx + 74, BOTTOM_Y + 32, { size: 22, weight: 'bold', font: FONT_SERIF, color: PALETTE.cream });
  inkText(ctx, `best ${run.bestStreak}`, sx + 100, BOTTOM_Y + 31, { size: 11, weight: '400', color: '#9fb3c0' });
  inkText(ctx, 'HINTS', sx, BOTTOM_Y + 62, { size: 11, weight: 'bold', color: '#9fb3c0', spacing: 2 });
  for (let i = 0; i < 3; i += 1) {
    const on = i < run.hintsLeft;
    inkCircle(ctx, sx + 66 + i * 22, BOTTOM_Y + 58, 7, on ? PALETTE.sky : 'rgba(249,239,220,0.16)', 2, on ? INK : 'rgba(249,239,220,0.4)');
  }
  inkText(ctx, `MISSES ${run.misses}`, sx, BOTTOM_Y + 84, { size: 11, weight: 'bold', color: PALETTE.rust, spacing: 1.4 });

  // Three scene chips, right.
  const chips = run.scenes;
  let x = 760;
  const cw = 158;
  for (let i = 0; i < chips.length; i += 1) {
    const s = chips[i];
    const active = i === run.sceneIndex;
    const done = i < run.sceneIndex;
    plate(ctx, x, BOTTOM_Y + 26, cw, 46, active ? PALETTE.cream : done ? '#33454f' : '#26343e', 10, 2.5, active ? INK : '#4c6070');
    inkText(ctx, s.name, x + 12, BOTTOM_Y + 45, {
      size: 12.5, weight: 'bold', font: FONT_SERIF, color: active ? INK : done ? PALETTE.amber : '#8ea3b1',
    });
    inkText(ctx, `${s.count} differences${done ? ' · found' : ''}`, x + 12, BOTTOM_Y + 62, {
      size: 10, weight: 'bold', color: active ? PALETTE.rust : '#7c93a2', spacing: 0.6,
    });
    if (active) {
      inkCircle(ctx, x + cw - 16, BOTTOM_Y + 40, 5, PALETTE.amber, 2);
    }
    x += cw + 8;
  }
}

export function banner(ctx, text, sub, t) {
  // t: 1 at the start of the banner, 0 at the end.
  const a = Math.max(0, Math.min(1, t * 2.2));
  ctx.save();
  ctx.globalAlpha = a;
  const w = 560;
  const h = 132;
  const x = W / 2 - w / 2;
  const y = 262;
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  plate(ctx, x, y, w, h, PALETTE.cream, 18, 4);
  ctx.shadowColor = 'transparent';
  inkText(ctx, text, W / 2, y + 62, { size: 40, weight: 'bold', font: FONT_SERIF, color: INK, align: 'center' });
  inkText(ctx, sub, W / 2, y + 94, { size: 14, weight: 'bold', color: PALETTE.rust, align: 'center', spacing: 1.6 });
  ctx.restore();
}

export function finalCard(ctx, run) {
  // Dim the board behind the card.
  ctx.save();
  ctx.fillStyle = 'rgba(20,30,38,0.72)';
  ctx.fillRect(0, TOP_H, W, BOTTOM_Y - TOP_H);

  const w = 700;
  const h = 470;
  const x = W / 2 - w / 2;
  const y = 148;
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 12;
  plate(ctx, x, y, w, h, PALETTE.cream, 22, 4);
  ctx.shadowColor = 'transparent';

  // Amber header ribbon.
  ctx.save();
  rr(ctx, x, y, w, 86, 22);
  ctx.clip();
  ctx.fillStyle = PALETTE.amber;
  ctx.fillRect(x, y, w, 86);
  ctx.restore();
  inkLine(ctx, x, y + 86, x + w, y + 86, 4, INK);
  inkText(ctx, 'THE SHOP IS CLOSED', x + 34, y + 44, { size: 30, weight: 'bold', font: FONT_SERIF, color: INK });
  inkText(ctx, 'every difference found', x + 36, y + 68, { size: 13, weight: 'bold', color: PALETTE.rust, spacing: 1.6 });

  inkText(ctx, 'FINAL SCORE', x + w - 34, y + 40, { size: 12, weight: 'bold', color: INK, align: 'right', spacing: 2 });
  inkText(ctx, String(Math.round(run.score)), x + w - 34, y + 76, {
    size: 44, weight: 'bold', font: FONT_SERIF, color: INK, align: 'right',
  });

  const rows = [
    ['best streak', `${run.bestStreak} quick finds in a row`],
    ['misses', `${run.misses}`],
    ['hints spent', `${run.hintsUsed}`],
    ['time left', `${Math.max(0, Math.ceil(run.totalTimeLeft))}s across the run`],
  ];
  let ry = y + 132;
  for (const [k, v] of rows) {
    inkText(ctx, k.toUpperCase(), x + 40, ry, { size: 12, weight: 'bold', color: PALETTE.slate, spacing: 1.6 });
    inkText(ctx, v, x + 232, ry, { size: 17, weight: 'bold', font: FONT_SERIF, color: INK });
    inkLine(ctx, x + 40, ry + 14, x + w - 40, ry + 14, 1.4, '#d8c8a8');
    ry += 46;
  }

  // The three scenes, one line each with what was found.
  inkText(ctx, 'THE RUN', x + 40, ry + 12, { size: 12, weight: 'bold', color: PALETTE.slate, spacing: 1.6 });
  let cx = x + 40;
  for (const rec of run.history) {
    const label = `${rec.name} ${rec.found}/${rec.total}`;
    const tw = measure(ctx, label, 12) + 24;
    plate(ctx, cx, ry + 24, tw, 28, rec.cleared ? PALETTE.moss : '#e2d3b6', 8, 2);
    inkText(ctx, label, cx + 12, ry + 43, { size: 12, weight: 'bold', color: rec.cleared ? PALETTE.paper : INK });
    cx += tw + 10;
  }

  // Call to action.
  ctx.save();
  ctx.globalAlpha = 0.82 + Math.sin(run.cardPulse * 4) * 0.18;
  plate(ctx, x + 40, y + h - 78, w - 80, 52, PALETTE.ink, 12, 3);
  inkText(ctx, 'Press R to hunt again', x + w / 2, y + h - 44, {
    size: 20, weight: 'bold', font: FONT_SERIF, color: PALETTE.cream, align: 'center',
  });
  ctx.restore();
  ctx.restore();
}

export function pausedCard(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,30,38,0.6)';
  ctx.fillRect(0, TOP_H, W, BOTTOM_Y - TOP_H);
  plate(ctx, W / 2 - 180, 300, 360, 110, PALETTE.cream, 18, 4);
  inkText(ctx, 'PAUSED', W / 2, 352, { size: 34, weight: 'bold', font: FONT_SERIF, color: INK, align: 'center' });
  inkText(ctx, 'press P to go on', W / 2, 382, { size: 13, weight: 'bold', color: PALETTE.rust, align: 'center', spacing: 1.4 });
  ctx.restore();
}
