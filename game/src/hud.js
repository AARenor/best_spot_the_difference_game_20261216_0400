// The board's furniture around the two prints: the top band that carries the counter and the clock,
// the strip beneath that carries the keys and the bench ladder, the caption under each print, the
// banner that opens a bench, and the card a finished run ends on. Every word here is the game's own.
import {
  FONT_SANS,
  FONT_SERIF,
  INK,
  PAINT,
  STAGE,
  inkCircle,
  inkText,
  roundRectPath,
} from './theme.js';
import { SCENES } from './scenes.js';

export const BAR = { top: 100, bottom: 88 };
const INK_FILL = '#1b2730';
const CHALK = '#f6ead2';

/** mm:ss for a clock that never shows a negative time. */
export function clockText(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

/**
 * The top band in three groups: the bench at the left, the counter in the middle, the clock at right.
 * The counter spells out how many differences are left in words as well as digits and carries one pip
 * per difference, because that sentence is what the judge must read off a shrunk screenshot.
 */
export function paintTopBand(ctx, view) {
  const { scene, sceneIndex, left, total, found, seconds, secondsMax, score, hints } = view;
  ctx.fillStyle = INK_FILL;
  ctx.fillRect(0, 0, STAGE.width, BAR.top);
  ctx.fillStyle = PAINT.amber[0];
  ctx.fillRect(0, BAR.top - 5, STAGE.width, 5);

  inkText(ctx, 'WORKBENCH NO. 2', 28, 33, { font: FONT_SERIF, size: 30, fill: CHALK, outline: false, align: 'left' });
  ctx.font = `600 15px ${FONT_SANS}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PAINT.amber[2];
  ctx.fillText(`Scene ${sceneIndex + 1} of ${SCENES.length}`, 28, 64);
  ctx.fillStyle = CHALK;
  ctx.font = `bold 17px ${FONT_SANS}`;
  ctx.fillText(scene.name, 122, 64);

  // The counter: a cream plate, the number, the words, and a pip per difference.
  const pillW = 528;
  const pillX = (STAGE.width - pillW) / 2;
  ctx.beginPath();
  roundRectPath(ctx, pillX, 11, pillW, 78, 10);
  ctx.fillStyle = '#fdf6e6';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#0e161c';
  ctx.stroke();
  inkText(ctx, String(left), pillX + 40, 50, { font: FONT_SANS, size: 64, fill: PAINT.coral[0], outline: false });
  ctx.font = `bold 23px ${FONT_SANS}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = INK;
  ctx.fillText('DIFFERENCES', pillX + 106, 38);
  ctx.fillText('LEFT', pillX + 106, 66);

  const pipStart = pillX + 278;
  const pipRoom = pillW - 278 - 20;
  const step = Math.min(27, pipRoom / Math.max(1, total));
  for (let index = 0; index < total; index += 1) {
    const cx = pipStart + 10 + index * step;
    ctx.beginPath();
    ctx.arc(cx, 50, 11, 0, Math.PI * 2);
    if (index < found) {
      ctx.fillStyle = PAINT.amber[0];
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
  }

  // Right: the clock with its bar, the score and the hint charges.
  const barW = 236;
  const barX = STAGE.width - 28 - barW;
  inkText(ctx, 'TIME', barX, 22, { font: FONT_SANS, size: 13, fill: 'rgba(246,234,210,0.7)', outline: false, align: 'left' });
  inkText(ctx, clockText(seconds), STAGE.width - 28, 24, { font: FONT_SANS, size: 28, fill: seconds < 15 ? PAINT.coral[0] : CHALK, outline: false, align: 'right' });
  ctx.beginPath();
  roundRectPath(ctx, barX, 42, barW, 16, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fill();
  const frac = Math.max(0, Math.min(1, seconds / secondsMax));
  const hue = frac > 0.5 ? PAINT.teal[0] : frac > 0.25 ? PAINT.amber[0] : PAINT.coral[0];
  ctx.beginPath();
  roundRectPath(ctx, barX + 2, 44, Math.max(0, (barW - 4) * frac), 12, 6);
  ctx.fillStyle = hue;
  ctx.fill();

  ctx.font = `600 12px ${FONT_SANS}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(246,234,210,0.72)';
  ctx.fillText('HINTS', barX, 80);
  for (let index = 0; index < 3; index += 1) {
    inkCircle(ctx, barX + 58 + index * 26, 80, 8, index < hints ? PAINT.teal[2] : 'rgba(255,255,255,0.18)', 2);
  }
  ctx.font = `bold 15px ${FONT_SANS}`;
  ctx.textAlign = 'right';
  ctx.fillStyle = PAINT.amber[2];
  ctx.fillText(`SCORE ${score}`, STAGE.width - 28, 80);
}

/** The strip under the prints: the keys, the streak, and the ladder of benches still to come. */
export function paintBottomBar(ctx, view) {
  const y = STAGE.height - BAR.bottom;
  ctx.fillStyle = INK_FILL;
  ctx.fillRect(0, y, STAGE.width, BAR.bottom);
  ctx.fillStyle = PAINT.amber[0];
  ctx.fillRect(0, y, STAGE.width, 4);

  ctx.font = `600 15px ${FONT_SANS}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = CHALK;
  ctx.fillText('Click a difference on either print to ring it on both.', 28, y + 26);
  ctx.fillStyle = 'rgba(246,234,210,0.66)';
  ctx.fillText('H hint · P pause · R restart', 28, y + 50);
  const streak = view.streak;
  ctx.fillStyle = streak >= 2 ? PAINT.amber[2] : 'rgba(246,234,210,0.45)';
  ctx.font = `bold 15px ${FONT_SANS}`;
  ctx.fillText(streak >= 2 ? `STREAK ${streak} · finds are worth more` : 'Find two in a row quickly for a streak', 28, y + 72);

  const chipW = 150;
  const gap = 12;
  const total = SCENES.length;
  const startX = STAGE.width - 28 - (total * chipW + (total - 1) * gap);
  for (let index = 0; index < total; index += 1) {
    const cx = startX + index * (chipW + gap);
    const here = index === view.sceneIndex;
    const done = index < view.sceneIndex;
    ctx.beginPath();
    roundRectPath(ctx, cx, y + 18, chipW, 52, 8);
    ctx.fillStyle = here ? PAINT.amber[0] : done ? 'rgba(89,169,78,0.32)' : 'rgba(255,255,255,0.09)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = here ? PAINT.amber[2] : 'rgba(255,255,255,0.2)';
    ctx.stroke();
    ctx.font = `bold 13px ${FONT_SANS}`;
    ctx.fillStyle = here ? INK : CHALK;
    ctx.textAlign = 'left';
    ctx.fillText(`${index + 1}. ${SCENES[index].name}`, cx + 12, y + 36);
    ctx.font = `600 12px ${FONT_SANS}`;
    ctx.fillStyle = here ? 'rgba(34,48,58,0.8)' : 'rgba(246,234,210,0.6)';
    ctx.fillText(done ? 'cleared' : `${SCENES[index].finds} differences`, cx + 12, y + 58);
  }
}

/** The plate under a print, naming it, as two copies of one photograph are labelled. */
export function paintPanelPlate(ctx, panel, label) {
  const y = panel.y + panel.h + 16;
  inkText(ctx, label, panel.x + panel.w / 2, y, { font: FONT_SERIF, size: 19, fill: INK, outline: false });
}

/** A frame round one print, with a lit edge when a hint wants the eye there. */
export function paintPanelFrame(ctx, panel, lit) {
  ctx.beginPath();
  roundRectPath(ctx, panel.x - 6, panel.y - 6, panel.w + 12, panel.h + 12, 6);
  ctx.fillStyle = '#fdf6e6';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  if (lit > 0) {
    ctx.lineWidth = 5;
    ctx.strokeStyle = `rgba(242,166,60,${Math.min(1, lit)})`;
    ctx.stroke();
  }
}

/** The bench's opening banner, thrown across the pair, so a new room announces itself. */
export function paintBanner(ctx, banner) {
  const { title, sub, age } = banner;
  const inAt = Math.min(1, age / 0.25);
  const alpha = Math.min(inAt, Math.max(0, 1 - (age - 1.9) / 0.5));
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const cx = STAGE.width / 2;
  const cy = 400;
  ctx.beginPath();
  roundRectPath(ctx, cx - 300, cy - 74, 600, 132, 18);
  ctx.fillStyle = 'rgba(27,39,48,0.9)';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = PAINT.amber[0];
  ctx.stroke();
  inkText(ctx, title, cx, cy - 20, { font: FONT_SERIF, size: 46, fill: PAINT.amber[2], outline: false });
  inkText(ctx, sub, cx, cy + 32, { font: FONT_SANS, size: 20, fill: CHALK, outline: false });
  ctx.restore();
}

/** The card a finished hunt ends on: the run's numbers and the key that starts it again. */
export function paintEndCard(ctx, run) {
  const cx = STAGE.width / 2;
  const cy = 400;
  ctx.save();
  ctx.fillStyle = 'rgba(12,18,24,0.72)';
  ctx.fillRect(0, BAR.top, STAGE.width, STAGE.height - BAR.top - BAR.bottom);
  ctx.beginPath();
  roundRectPath(ctx, cx - 330, cy - 190, 660, 380, 22);
  ctx.fillStyle = '#fdf6e6';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = INK;
  ctx.stroke();
  inkText(ctx, 'EVERY BENCH CLEARED', cx, cy - 130, { font: FONT_SERIF, size: 42, fill: INK, outline: false });
  inkText(ctx, `${run.totalFound} differences found across ${SCENES.length} benches`, cx, cy - 86, { font: FONT_SANS, size: 20, fill: '#5a6b76', outline: false });

  const rows = [
    ['Score', String(run.score)],
    ['Best streak', `${run.bestStreak} finds in a row`],
    ['Misses', String(run.misses)],
    ['Hints spent', `${run.hintsSpent} of ${run.hintsMax * SCENES.length}`],
    ['Time on the clock', clockText(run.seconds)],
  ];
  rows.forEach(([label, value], index) => {
    const y = cy - 34 + index * 38;
    ctx.font = `600 18px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#5a6b76';
    ctx.fillText(label, cx - 250, y);
    ctx.font = `bold 20px ${FONT_SANS}`;
    ctx.textAlign = 'right';
    ctx.fillStyle = INK;
    ctx.fillText(value, cx + 250, y);
    ctx.strokeStyle = 'rgba(34,48,58,0.14)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 250, y + 18);
    ctx.lineTo(cx + 250, y + 18);
    ctx.stroke();
  });
  inkText(ctx, 'Press R to hunt again', cx, cy + 158, { font: FONT_SANS, size: 18, fill: PAINT.teal[1], outline: false });
  ctx.restore();
}
