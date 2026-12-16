// The board: where the two panels sit, how a mouse position becomes a panel point, and how one whole
// frame of the game is painted.
import { PAL, W, H, inkRect, inkCircle, withAlpha, SERIF, SANS } from './theme.js';
import { paintScene, PANEL } from './panel.js';
import { foundRing, hintRing, missCross, sparkle, magnifier } from './marks.js';
import { topBand, bottomBand, captions, sceneBanner, pausedCard, finalCard, TOP_H, BOT_Y } from './hud.js';
import { marksFor, hintMark, clockText, leftOf } from './session.js';

export const GEO = {
  leftX: 50,
  rightX: 670,
  top: 118,
  frame: 6,
  captionY: 700,
  panel: PANEL,
};

export const LAYOUT = {
  left: { x: GEO.leftX, y: GEO.top, w: PANEL, h: PANEL },
  right: { x: GEO.rightX, y: GEO.top, w: PANEL, h: PANEL },
};

/** Which panel a screen point is in, and where in that panel's own coordinates. */
export function hitPanel(sx, sy) {
  for (const [side, box] of Object.entries(LAYOUT)) {
    if (sx >= box.x && sx <= box.x + box.w && sy >= box.y && sy <= box.y + box.h) {
      return { side, x: sx - box.x, y: sy - box.y };
    }
  }
  return null;
}

export function panelOrigin(side) {
  return side === 'left' ? LAYOUT.left : LAYOUT.right;
}

function frameAround(ctx, x, y, w, h) {
  const f = GEO.frame;
  // Drop shadow, cream frame, ink outline.
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(x + f + 5, y + f + 8, w, h);
  ctx.restore();
  inkRect(ctx, x - f - 3, y - f - 3, w + (f + 3) * 2, h + (f + 3) * 2, 5, PAL.cream, 3);
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  ctx.restore();
}

function paintPanel(ctx, side, run, marks, hint, opts) {
  const box = panelOrigin(side);
  const pair = run.pairs[run.idx];
  const props = side === 'left' ? pair.base : pair.changed;
  const { shake } = opts;
  ctx.save();
  if (shake > 0 && opts.shakeSide === side) {
    const d = shake * 9;
    ctx.translate(Math.sin(opts.clock * 61) * d, Math.cos(opts.clock * 47) * d * 0.6);
  }
  ctx.translate(box.x, box.y);
  ctx.beginPath();
  ctx.rect(0, 0, PANEL, PANEL);
  ctx.clip();
  paintScene(ctx, pair.scene, props);
  ctx.restore();

  // Marks ride over both panels at the same place.
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, PANEL, PANEL);
  ctx.clip();
  ctx.translate(box.x, box.y);
  for (const m of marks) foundRing(ctx, m.cx, m.cy, m.r, m.n, 1);
  if (hint) hintRing(ctx, hint.cx, hint.cy, hint.r, hint.alpha);
  for (const c of run.crosses) missCross(ctx, c.x, c.y, c.life / c.ttl);
  for (const s of run.sparks) sparkle(ctx, s.x, s.y, 1 - s.life / s.ttl);
  ctx.restore();
}

export function paintBoard(ctx, run, opts = {}) {
  const marks = marksFor(run);
  const hint = hintMark(run);
  const clock = clockText(run);

  // Background behind the whole board.
  ctx.save();
  ctx.fillStyle = '#16212a';
  ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 720);
  g.addColorStop(0, withAlpha('#3a5364', 0.7));
  g.addColorStop(1, withAlpha('#16212a', 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  if (run.state === 'over') {
    finalCard(ctx, run, { clockText: clock });
    return;
  }

  topBand(ctx, run, { clockText: clock });

  for (const side of ['left', 'right']) {
    const box = panelOrigin(side);
    frameAround(ctx, box.x, box.y, PANEL, PANEL);
    paintPanel(ctx, side, run, marks, hint, {
      shake: run.shake, shakeSide: 'right', clock: run.clock,
    });
  }

  // A hairline seam down the middle, so the pair reads as one printed sheet.
  ctx.save();
  ctx.fillStyle = withAlpha(PAL.cream, 0.12);
  ctx.fillRect(W / 2 - 1, 112, 2, 580);
  ctx.restore();

  captions(ctx, GEO);
  bottomBand(ctx, run, { clockText: clock });

  // The magnifier lens: the play frame carries one, showing a spot of the original enlarged.
  if (opts.lens) {
    const L = opts.lens;
    const pair = run.pairs[run.idx];
    magnifier(ctx, L.sx, L.sy, L.dx, L.dy, L.r, L.zoom, (c) => {
      c.save();
      paintScene(c, pair.scene, L.from === 'right' ? pair.changed : pair.base);
      for (const m of marks) foundRing(c, m.cx, m.cy, m.r, m.n, 1);
      c.restore();
    });
  }

  if (run.state === 'banner') sceneBanner(ctx, run, Math.min(1, run.stateClock > 0 ? 0.45 + run.stateClock / 4 : 1));
  if (opts.paused) pausedCard(ctx);

  if (run.state === 'cleared') {
    const t = 1 - Math.max(0, Math.min(1, run.stateClock / 2.2));
    ctx.save();
    const a = Math.min(1, t * 3);
    ctx.globalAlpha = a;
    inkRect(ctx, W / 2 - 220, 344, 440, 92, 18, PAL.cream, 4);
    ctx.fillStyle = PAL.ink;
    ctx.font = `bold 34px ${SERIF}`;
    ctx.textAlign = 'center';
    ctx.fillText('Bench clear', W / 2, 386);
    ctx.fillStyle = PAL.amberDeep;
    ctx.font = `bold 15px ${SANS}`;
    ctx.fillText(`scene ${run.idx + 1} of ${run.pairs.length}`, W / 2, 414);
    ctx.restore();
    void leftOf;
    void inkCircle;
  }
}
