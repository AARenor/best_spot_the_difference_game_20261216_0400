// Lays the two prints out inside the window, paints both of them, and turns a
// mouse position into panel coordinates. Knows nothing about the rules.

import { PALETTE, INK, plate } from './theme.js';
import { paintScene } from './panel.js';
import { foundRing, hintRing, missCross, sparkle, lens } from './marks.js';
import { topBand, bottomBand, panelCaption, banner, finalCard, pausedCard, W, H, TOP_H, BOTTOM_Y } from './hud.js';
import { ringOf } from './scenes.js';
import { marksFor } from './session.js';

export const LAYOUT = {
  panels: [
    { x: 58, y: 126, size: 560 },
    { x: 662, y: 126, size: 560 },
  ],
  scale: 1,
};

export function layout() {
  return LAYOUT;
}

// window -> logical canvas -> panel coordinates. Returns null outside both prints.
export function panelHit(mx, my) {
  for (let i = 0; i < LAYOUT.panels.length; i += 1) {
    const p = LAYOUT.panels[i];
    if (mx >= p.x && mx <= p.x + p.size && my >= p.y && my <= p.y + p.size) {
      return { panel: i, x: mx - p.x, y: my - p.y };
    }
  }
  return null;
}

function paintFrame(ctx, p, scene, props, marks, run, panelIndex) {
  // cream frame with an ink outline
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 5;
  plate(ctx, p.x - 9, p.y - 9, p.size + 18, p.size + 18, scene.frame, 12, 3);
  ctx.restore();

  ctx.save();
  const shaking = run && run.shake > 0;
  if (shaking) {
    const k = run.shake * 7;
    ctx.translate(p.x + Math.sin(run.cardPulse * 61) * k, p.y + Math.cos(run.cardPulse * 47) * k * 0.6);
  } else {
    ctx.translate(p.x, p.y);
  }
  paintScene(ctx, scene, props);

  // The magnifier lens, on the right-hand print only. It is painted BEFORE the
  // marks, because it sits under the cursor and the cursor is on the difference
  // you just clicked: drawn last it would hide the ring you earned.
  if (run && run.magnifier && panelIndex === 1) {
    const mg = run.magnifier;
    lens(ctx, () => paintScene(ctx, scene, props), mg.x, mg.y, mg.r, 2.1);
  }

  // marks
  for (const m of marks) {
    if (m.mark === 'found') {
      const pulse = m.fresh ? Math.sin(m.fresh * Math.PI) * 4 : 0;
      foundRing(ctx, m.cx, m.cy, m.r, m.n, pulse);
    } else if (m.mark === 'hint') {
      hintRing(ctx, m.cx, m.cy, m.r, Math.min(1, m.life));
    }
  }
  if (run) {
    for (const m of run.misses3) missCross(ctx, m.x, m.y, m.life);
    for (const s of run.sparkles) sparkle(ctx, s.x, s.y, s.t);
  }

  // inner ink outline, drawn last so it sits over the art
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.strokeRect(0, 0, p.size, p.size);
  ctx.restore();

  // number strip along the bottom of each frame? no: keep it clean.
}

export function paintBoard(ctx, run, opts = {}) {
  const L = LAYOUT;
  ctx.fillStyle = '#1d2a33';
  ctx.fillRect(0, 0, W, H);
  // the table the prints lie on: a warm mid-tone, so the cream frames pop
  const g = ctx.createLinearGradient(0, TOP_H, 0, BOTTOM_Y);
  g.addColorStop(0, '#42555f');
  g.addColorStop(1, '#384a54');
  ctx.fillStyle = g;
  ctx.fillRect(0, TOP_H + 3, W, BOTTOM_Y - TOP_H - 3);

  if (run.scene && run.pair) {
    // The same marks go on BOTH prints, at the same panel coordinates: that is
    // the whole gesture of the game.
    const scene = run.scene;
    const marks = marksFor(run);
    paintFrame(ctx, L.panels[0], scene, run.pair.base, marks, run, 0);
    paintFrame(ctx, L.panels[1], scene, run.pair.changed, marks, run, 1);
  }

  topBand(ctx, run, run.scene);
  bottomBand(ctx, run);
  if (run.scene) {
    panelCaption(ctx, L, 0);
    panelCaption(ctx, L, 1);
  }

  if (run.phase === 'banner') {
    banner(ctx, run.bannerText, run.bannerSub, 1 - Math.min(1, run.phaseT / 1.6));
  }
  if (run.phase === 'cleared') {
    const t = Math.min(1, run.phaseT / 1.9);
    banner(ctx, 'PRINT CHECKED', `${run.found.length} OF ${run.changes.length} FOUND · ON TO THE NEXT BENCH`, 1 - t);
  }
  if (run.phase === 'paused') pausedCard(ctx);
  if (run.phase === 'over') finalCard(ctx, run);
}

// Re-exported so main.js and shots.js can build marks without importing scenes.
export { ringOf };
