// The whole board: measures the canvas, lays the two prints out side by side with their captions, and
// paints the pictures, their marks and the furniture around them in one pass per frame. It owns no
// rule: it reads a run and draws it.
import { FONT_SANS, INK, PAINT, PANEL_SIZE, STAGE, inkCircle, inkPath, inkText, roundRectPath } from './theme.js';
import { paintPanel } from './panel.js';
import { paintMarks } from './marks.js';
import { paintBanner, paintBottomBar, paintEndCard, paintPanelFrame, paintPanelPlate, paintTopBand, BAR } from './hud.js';
import { RULES, marksFor, scene } from './session.js';

/** Where the two prints sit on the 1280x800 stage, sized so both are the same square. */
export const PANELS = [
  { x: 64, y: 104, w: 560, h: 560, label: 'THE ORIGINAL' },
  { x: 656, y: 104, w: 560, h: 560, label: 'THE SECOND PRINT' },
];

/** The stage is scaled to the window once, so every rule above keeps its coordinates. */
export function fitStage(canvas, ctx) {
  const scale = Math.min(canvas.clientWidth / STAGE.width, canvas.clientHeight / STAGE.height);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  return scale;
}

/** A picture-space point from a client-space one, for hit tests, or null when it is outside both. */
export function panelAt(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / STAGE.width, rect.height / STAGE.height);
  const offsetX = (rect.width - STAGE.width * scale) / 2;
  const offsetY = (rect.height - STAGE.height * scale) / 2;
  const sx = (clientX - rect.left - offsetX) / scale;
  const sy = (clientY - rect.top - offsetY) / scale;
  for (let index = 0; index < PANELS.length; index += 1) {
    const panel = PANELS[index];
    if (sx >= panel.x && sx <= panel.x + panel.w && sy >= panel.y && sy <= panel.y + panel.h) {
      return {
        panel: index,
        x: ((sx - panel.x) / panel.w) * PANEL_SIZE,
        y: ((sy - panel.y) / panel.h) * PANEL_SIZE,
        stageX: sx,
        stageY: sy,
      };
    }
  }
  return { panel: -1, x: 0, y: 0, stageX: sx, stageY: sy };
}

/** Paints one print into its panel box, then its marks on top. */
function paintOne(ctx, run, panel, props, marks) {
  const here = scene(run);
  ctx.save();
  ctx.beginPath();
  ctx.rect(panel.x, panel.y, panel.w, panel.h);
  ctx.clip();
  ctx.translate(panel.x, panel.y);
  ctx.scale(panel.w / PANEL_SIZE, panel.h / PANEL_SIZE);
  paintPanel(ctx, here.scene, props);
  if (marks) paintMarks(ctx, marks);
  ctx.restore();
}

/** The lens: a second look at the spot under the cursor, drawn beside the print it reads from. */
function paintLens(ctx, run, lens) {
  if (!lens) return;
  const radius = 92;
  const from = PANELS[lens.panel] ?? PANELS[0];
  const here = scene(run);
  const props = lens.panel === 0 ? here.base : here.changed;
  const cx = lens.stageX;
  const cy = lens.stageY;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#fdf6e6';
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.translate(cx - radius, cy - radius);
  ctx.scale((radius * 2) / 200, (radius * 2) / 200);
  ctx.translate(-lens.x + 100, -lens.y + 100);
  ctx.translate(from.x, from.y);
  ctx.scale(from.w / PANEL_SIZE, from.h / PANEL_SIZE);
  paintPanel(ctx, here.scene, props);
  ctx.restore();
  ctx.lineWidth = 5;
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PAINT.amber[0];
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(34,48,58,0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 14, cy);
  ctx.lineTo(cx + 14, cy);
  ctx.moveTo(cx, cy - 14);
  ctx.lineTo(cx, cy + 14);
  ctx.stroke();
  ctx.restore();
}

/** Draws the complete board for `run`. `view` carries the lens and any staged overrides. */
export function paintBoard(ctx, run, view = {}) {
  const here = scene(run);
  const found = run.found.length;
  const left = here.total - found;
  ctx.fillStyle = '#141d23';
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);

  paintTopBand(ctx, {
    scene: here.scene,
    sceneIndex: run.index,
    left,
    total: here.total,
    found,
    seconds: view.seconds ?? run.seconds,
    secondsMax: view.secondsMax ?? RULES.secondsPerScene,
    score: view.score ?? run.score,
    hints: run.hints,
  });

  const marks = marksFor(run);
  for (let index = 0; index < PANELS.length; index += 1) {
    const panel = PANELS[index];
    const lit = run.hintChange ? 0.85 : 0;
    paintPanelFrame(ctx, panel, lit);
    paintOne(ctx, run, panel, index === 0 ? here.base : here.changed, marks);
    paintPanelPlate(ctx, panel, panel.label);
  }

  // The arrow between the prints, so the pair reads as one design.
  const midX = (PANELS[0].x + PANELS[0].w + PANELS[1].x) / 2;
  const midY = PANELS[0].y + PANELS[0].h / 2;
  inkCircle(ctx, midX, midY, 26, PAINT.amber[0], 4);
  inkPath(
    ctx,
    (path) => {
      path.moveTo(midX - 10, midY);
      path.lineTo(midX + 4, midY);
      path.moveTo(midX - 2, midY - 7);
      path.lineTo(midX + 5, midY);
      path.lineTo(midX - 2, midY + 7);
    },
    null,
    4,
  );
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.lineCap = 'butt';

  paintBottomBar(ctx, { sceneIndex: run.index, streak: run.streak });

  if (run.banner && !view.noBanner) paintBanner(ctx, { ...run.banner, age: run.elapsed - run.banner.at });
  if (view.lens) paintLens(ctx, run, view.lens);
  if (run.stage === 'end') {
    paintEndCard(ctx, {
      score: run.score,
      totalFound: run.totalFound,
      bestStreak: run.bestStreak,
      misses: run.misses,
      hintsSpent: run.hintsSpent,
      hintsMax: RULES.hints,
      seconds: Math.max(0, run.seconds),
    });
  }
  if (view.paused) {
    ctx.fillStyle = 'rgba(10,16,20,0.6)';
    ctx.fillRect(0, BAR.top, STAGE.width, STAGE.height - BAR.top - BAR.bottom);
    inkText(ctx, 'PAUSED', STAGE.width / 2, 400, { font: FONT_SANS, size: 56, fill: PAINT.amber[2] });
    inkText(ctx, 'Press P to carry on', STAGE.width / 2, 452, { font: FONT_SANS, size: 16, fill: '#f6ead2' });
  }
  void roundRectPath;
}
