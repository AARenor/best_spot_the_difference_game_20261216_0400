// The furniture around the pictures: the top band with the counter, clock and score, the captions, the
// bottom band with the keys and the scene chips, the scene banner and the final card.
import { PAL, TYPE, SERIF, SANS, W, H, inkRect, inkCircle, inkLine, inkText, plate, withAlpha } from './theme.js';
import { SCENES } from './scenes.js';

export const TOP_H = 102;
export const BOT_Y = H - 96;
export const BOT_H = 96;

export function topBand(ctx, run, state = {}) {
  ctx.save();
  ctx.fillStyle = PAL.ink;
  ctx.fillRect(0, 0, W, TOP_H);
  // A thin amber rule under the band.
  ctx.fillStyle = PAL.amber;
  ctx.fillRect(0, TOP_H - 4, W, 4);
  ctx.restore();

  // Left: the game's name, then the scene's.
  inkText(ctx, 'Workbench No. 2', 28, 46, { size: TYPE.title, family: SERIF, weight: 'bold', fill: PAL.cream, stroke: 0 });
  ctx.save();
  ctx.fillStyle = PAL.amber;
  ctx.font = `bold 13px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText('A BICYCLE WORKSHOP, PRINTED TWICE', 29, 68);
  ctx.fillStyle = PAL.cream;
  ctx.font = `italic ${TYPE.scene}px ${SERIF}`;
  ctx.fillText(run.scene ? run.scene.name : SCENES[0].name, 29, 90);
  ctx.restore();

  // Middle: the cream plate with the very large number of differences left.
  const pair = run.pairs[run.idx];
  const total = pair ? pair.changes.length : 6;
  const left = pair ? pair.changes.length - run.found.length : total;
  const px = 414;
  const py = 11;
  const pw = 476;
  const ph = 80;
  inkRect(ctx, px, py, pw, ph, 16, PAL.cream, 3);
  // The very large digit, with a thin rule after it.
  inkText(ctx, String(left), px + 52, py + 65, {
    size: TYPE.big, family: SERIF, weight: 'bold', align: 'center', fill: PAL.ink, stroke: 0,
  });
  ctx.save();
  ctx.fillStyle = withAlpha(PAL.ink, 0.18);
  ctx.fillRect(px + 100, py + 14, 2, ph - 28);
  ctx.restore();
  ctx.save();
  ctx.fillStyle = PAL.ink;
  ctx.font = `bold 23px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText('DIFFERENCES', px + 116, py + 38);
  ctx.fillText('LEFT', px + 116, py + 64);
  // One pip per difference in a row after the words: filled when found.
  const pipY = py + 52;
  let pipX = px + 290;
  const gap = total > 7 ? 21 : 25;
  for (let i = 0; i < total; i++) {
    const done = i < run.found.length;
    inkCircle(ctx, pipX + i * gap, pipY, 9, done ? PAL.amberDeep : PAL.creamDeep, 2.5);
    if (done) {
      ctx.save();
      ctx.strokeStyle = PAL.cream;
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pipX + i * gap - 4, pipY);
      ctx.lineTo(pipX + i * gap - 0.6, pipY + 3.6);
      ctx.lineTo(pipX + i * gap + 4.6, pipY - 4);
      ctx.stroke();
      ctx.restore();
    }
  }
  // A little scene tally under the pips.
  ctx.fillStyle = withAlpha(PAL.ink, 0.62);
  ctx.font = `bold 11px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText(`scene ${run.idx + 1} of ${run.pairs.length}`, px + 290, py + 71);
  ctx.restore();

  // Right: the clock over its bar, then the score.
  const cx = W - 40;
  const clockStr = state.clockText || '1:15';
  inkText(ctx, clockStr, cx, 50, {
    size: TYPE.clock, family: SERIF, weight: 'bold', align: 'right', fill: PAL.cream, stroke: 0,
  });
  ctx.save();
  ctx.fillStyle = withAlpha(PAL.cream, 0.22);
  ctx.fillRect(cx - 176, 62, 176, 12);
  const frac = Math.max(0, Math.min(1, run.time / 75));
  ctx.fillStyle = frac < 0.25 ? PAL.red : PAL.amber;
  ctx.fillRect(cx - 176, 62, 176 * frac, 12);
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - 176, 62, 176, 12);
  ctx.fillStyle = PAL.cream;
  ctx.font = `bold 13px ${SANS}`;
  ctx.textAlign = 'right';
  ctx.fillText('TIME', cx - 186, 73);
  ctx.restore();
  ctx.save();
  ctx.fillStyle = PAL.cream;
  ctx.textAlign = 'right';
  ctx.font = `bold 13px ${SANS}`;
  ctx.fillText('SCORE', cx - 186, 96);
  ctx.fillStyle = PAL.amber;
  ctx.font = `bold 24px ${SERIF}`;
  ctx.fillText(String(run.score | 0), cx, 97);
  ctx.restore();
}

export function captions(ctx, geo) {
  ctx.save();
  const place = (x, text) => {
    inkText(ctx, text, x, geo.captionY, {
      size: TYPE.caption, family: SERIF, weight: 'bold', align: 'center', fill: PAL.cream, stroke: 0,
    });
    // A short amber rule under each caption.
    ctx.fillStyle = PAL.amber;
    const w = text.length * 7.4;
    ctx.fillRect(x - w / 2, geo.captionY + 6, w, 3);
  };
  place(geo.leftX + 280, 'THE ORIGINAL');
  place(geo.rightX + 280, 'THE SECOND PRINT');
  ctx.restore();
}

export function bottomBand(ctx, run, state = {}) {
  ctx.save();
  ctx.fillStyle = PAL.ink;
  ctx.fillRect(0, BOT_Y, W, BOT_H);
  ctx.fillStyle = PAL.amber;
  ctx.fillRect(0, BOT_Y, W, 4);
  ctx.restore();

  // How to play.
  ctx.save();
  ctx.fillStyle = PAL.cream;
  ctx.font = `bold 16px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText('Spot every difference between the two prints.', 28, BOT_Y + 33);
  ctx.fillStyle = withAlpha(PAL.cream, 0.72);
  ctx.font = `14px ${SANS}`;
  ctx.fillText('Click a difference on either panel. Every find adds seconds.', 28, BOT_Y + 56);
  ctx.fillText('A wrong click costs five; a hint costs six.', 28, BOT_Y + 76);
  ctx.restore();

  // The keys.
  const keys = [['H', 'hint'], ['P', 'pause'], ['R', 'restart']];
  let kx = 452;
  ctx.save();
  keys.forEach(([k, label]) => {
    inkRect(ctx, kx, BOT_Y + 26, 32, 32, 7, PAL.cream, 2.5);
    inkText(ctx, k, kx + 16, BOT_Y + 50, { size: 19, family: SANS, weight: 'bold', align: 'center', fill: PAL.ink, stroke: 0 });
    ctx.fillStyle = withAlpha(PAL.cream, 0.8);
    ctx.font = `13px ${SANS}`;
    ctx.textAlign = 'left';
    ctx.fillText(label, kx + 37, BOT_Y + 48);
    kx += 37 + ctx.measureText(label).width + 12;
  });
  ctx.restore();

  // The three scene chips, right-aligned so they never run off the band.
  const chips = SCENES.map((s, i) => {
    const label = `${s.name}  ${s.count}`;
    ctx.save();
    ctx.font = `bold 12px ${SANS}`;
    const tw = ctx.measureText(label).width;
    ctx.restore();
    return { i, label, w: tw + 26 };
  });
  const chipGap = 8;
  const totalChips = chips.reduce((a, c) => a + c.w + chipGap, -chipGap);
  let chipX = W - 24 - totalChips;
  const chipStart = chipX;
  ctx.save();
  for (const c of chips) {
    const active = c.i === run.idx;
    inkRect(ctx, chipX, BOT_Y + 33, c.w, 28, 14, active ? PAL.amber : withAlpha(PAL.cream, 0.1), 2,
      active ? PAL.ink : withAlpha(PAL.cream, 0.5));
    ctx.fillStyle = active ? PAL.ink : withAlpha(PAL.cream, 0.85);
    ctx.textAlign = 'left';
    ctx.font = `bold 12px ${SANS}`;
    ctx.fillText(c.label, chipX + 13, BOT_Y + 52);
    chipX += c.w + chipGap;
  }
  ctx.restore();

  // The streak, between the keys and the chips.
  const plankW = 116;
  const streakX = Math.max(kx + 14, chipStart - plankW - 18);
  inkRect(ctx, streakX, BOT_Y + 22, plankW, 40, 10, withAlpha(PAL.cream, 0.12), 2, withAlpha(PAL.cream, 0.4));
  ctx.save();
  ctx.fillStyle = PAL.amber;
  ctx.font = `bold 24px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.fillText(`${run.streak}`, streakX + 14, BOT_Y + 52);
  ctx.fillStyle = PAL.cream;
  ctx.font = `bold 12px ${SANS}`;
  ctx.fillText('STREAK', streakX + 46, BOT_Y + 40);
  ctx.fillStyle = withAlpha(PAL.cream, 0.65);
  ctx.font = `11px ${SANS}`;
  ctx.fillText(`hints left ${run.hintsLeft}`, streakX + 46, BOT_Y + 56);
  ctx.restore();
}

export function sceneBanner(ctx, run, t) {
  const pair = run.pairs[run.idx];
  const a = Math.min(1, t / 0.45);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(12, 20, 26, 0.62)';
  ctx.fillRect(0, TOP_H, W, BOT_Y - TOP_H);
  const bw = 620;
  const bh = 190;
  const bx = (W - bw) / 2;
  const by = 300;
  inkRect(ctx, bx, by, bw, bh, 20, PAL.cream, 4);
  inkText(ctx, `SCENE ${run.idx + 1} OF ${run.pairs.length}`, W / 2, by + 44, {
    size: 14, family: SANS, weight: 'bold', align: 'center', fill: PAL.amberDeep, stroke: 0, spacing: '3px',
  });
  inkText(ctx, pair.scene.name, W / 2, by + 102, {
    size: TYPE.banner, family: SERIF, weight: 'bold', align: 'center', fill: PAL.ink, stroke: 0,
  });
  inkText(ctx, `${pair.changes.length} differences are hiding in the second print`, W / 2, by + 140, {
    size: 17, family: SERIF, align: 'center', fill: PAL.inkSoft, stroke: 0,
  });
  inkText(ctx, 'Ready in just a moment…', W / 2, by + 167, {
    size: 13, family: SANS, align: 'center', fill: withAlpha('#22303a', 0.6), stroke: 0,
  });
  ctx.restore();
}

export function pausedCard(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(12, 20, 26, 0.66)';
  ctx.fillRect(0, TOP_H, W, BOT_Y - TOP_H);
  inkRect(ctx, W / 2 - 220, 300, 440, 150, 18, PAL.cream, 4);
  inkText(ctx, 'Paused', W / 2, 366, { size: 52, family: SERIF, weight: 'bold', align: 'center', fill: PAL.ink, stroke: 0 });
  inkText(ctx, 'Press P to carry on', W / 2, 410, { size: 18, family: SANS, align: 'center', fill: PAL.inkSoft, stroke: 0 });
  ctx.restore();
}

export function finalCard(ctx, run, opts = {}) {
  ctx.save();
  ctx.fillStyle = 'rgba(11, 18, 24, 0.86)';
  ctx.fillRect(0, 0, W, H);
  const w = 780;
  const h = 560;
  const x = (W - w) / 2;
  const y = 112;
  inkRect(ctx, x, y, w, h, 24, PAL.cream, 4);
  // A header ribbon.
  inkRect(ctx, x + 40, y - 24, w - 80, 52, 12, PAL.ink, 3);
  inkText(ctx, 'THE WORKSHOP CLOSES', W / 2, y + 9, {
    size: 20, family: SANS, weight: 'bold', align: 'center', fill: PAL.amber, stroke: 0, spacing: '4px',
  });

  const cleared = run.clearedCount >= run.pairs.length;
  inkText(ctx, cleared ? 'Every print matched' : 'The clock ran out', W / 2, y + 92, {
    size: 42, family: SERIF, weight: 'bold', align: 'center', fill: PAL.ink, stroke: 0,
  });
  inkText(ctx, cleared ? 'A clean sheet for all three benches.' : `Cleared ${run.clearedCount} of ${run.pairs.length} benches.`, W / 2, y + 122, {
    size: 16, family: SERIF, align: 'center', fill: PAL.inkSoft, stroke: 0,
  });

  // The score, big.
  ctx.save();
  ctx.fillStyle = PAL.ink;
  ctx.font = `bold 15px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText('FINAL SCORE', W / 2, y + 172);
  ctx.fillStyle = PAL.amberDeep;
  ctx.font = `bold 96px ${SERIF}`;
  ctx.fillText(String(Math.round(run.score)), W / 2, y + 262);
  ctx.restore();

  // The four stats in a row.
  const stats = [
    ['BEST STREAK', String(run.bestStreak)],
    ['MISSES', String(run.misses)],
    ['HINTS SPENT', String(run.hintsSpent)],
    ['TIME LEFT', opts.clockText || '0:00'],
  ];
  const cw = (w - 120) / 4;
  stats.forEach(([label, value], i) => {
    const sx = x + 60 + i * cw;
    inkRect(ctx, sx + 6, y + 300, cw - 16, 88, 12, withAlpha(PAL.ink, 0.07), 2, withAlpha(PAL.ink, 0.25));
    inkText(ctx, label, sx + cw / 2 - 2, y + 328, {
      size: 11, family: SANS, weight: 'bold', align: 'center', fill: PAL.inkSoft, stroke: 0, spacing: '1px',
    });
    inkText(ctx, value, sx + cw / 2 - 2, y + 370, {
      size: 34, family: SERIF, weight: 'bold', align: 'center', fill: PAL.ink, stroke: 0,
    });
  });

  // Scenes cleared pips.
  const py = y + 424;
  inkText(ctx, 'BENCHES CLEARED', x + 60, py + 4, {
    size: 12, family: SANS, weight: 'bold', fill: PAL.inkSoft, stroke: 0, spacing: '1px',
  });
  for (let i = 0; i < run.pairs.length; i++) {
    const done = i < run.clearedCount;
    inkCircle(ctx, x + 232 + i * 34, py, 13, done ? PAL.amber : withAlpha(PAL.ink, 0.12), 3);
  }

  // The call to hunt again.
  inkRect(ctx, x + 200, y + 458, w - 400, 62, 31, PAL.ink, 3);
  inkText(ctx, 'Press R to hunt again', W / 2, y + 498, {
    size: 22, family: SERIF, weight: 'bold', align: 'center', fill: PAL.cream, stroke: 0,
  });
  ctx.restore();
}
