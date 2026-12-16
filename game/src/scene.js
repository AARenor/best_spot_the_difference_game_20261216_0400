// The Twin Glasshouse room: glass roof, brick wall, bench, shelf, floor and props.
import { NOON, mix, shade, tint } from './palette.js';
import { between, shuffled } from './rng.js';
import { drawProp, paintsFor, yOnSurface } from './props.js';

export const SCENE_W = 480;
export const SCENE_H = 360;
const BENCH_Y = 252;
const SHELF_Y = 132;
const FLOOR_Y = 330;
const ROOF_Y = 92;
const TAU = Math.PI * 2;

const SIZES = {
  pot: { w: [28, 44], h: [44, 62] }, tray: { w: [42, 62], h: [26, 36] },
  can: { w: [34, 50], h: [56, 72] }, crate: { w: [34, 50], h: [44, 56] },
  sack: { w: [32, 46], h: [50, 64] }, barrow: { w: [58, 78], h: [60, 76] },
  stool: { w: [30, 44], h: [50, 64] }, broom: { w: [22, 32], h: [58, 76] },
  bucket: { w: [26, 38], h: [44, 58] }, gloves: { w: [28, 40], h: [16, 24] },
  basket: { w: [32, 46], h: [30, 42] }, jar: { w: [20, 30], h: [44, 60] },
  cage: { w: [32, 46], h: [50, 66] }, lantern: { w: [22, 32], h: [50, 64] },
};

// One row of things: evenly spaced slots with a little seeded jitter, each stood on the surface.
function stage(kinds, count, place, surfaceY, margin, set, rng, props) {
  if (!kinds.length || count <= 0) return;
  const scale = place === 'floor' ? 1 : place === 'shelf' ? 0.58 : 0.92;
  // A shelf has only the room between its boards and the roof, so tall things are pulled down to it.
  const ceiling = place === 'shelf' ? 34 : place === 'bench' ? 118 : 96;
  const slot = (SCENE_W - margin * 2) / count;
  const order = shuffled(rng, kinds);
  for (let i = 0; i < count; i++) {
    const kind = order[i % order.length];
    const size = SIZES[kind] || SIZES.pot;
    const fit = Math.min(scale, (slot * 0.8) / size.w[1]);
    let w = between(rng, size.w[0], size.w[1]) * fit;
    let h = between(rng, size.h[0], size.h[1]) * fit;
    if (h > ceiling) {
      w *= ceiling / h;
      h = ceiling;
    }
    const hue = set.hue + between(rng, -9, 9);
    const surface = surfaceY + (place === 'floor' ? between(rng, 1, 9) : between(rng, -2, 1));
    props.push({
      id: props.length, kind, w, h, hue, count: 1 + Math.floor(rng() * 3), place, surface,
      x: margin + slot * (i + 0.5) + between(rng, -slot * 0.09, slot * 0.09),
      y: yOnSurface(kind, surface, h),
      flip: rng() < 0.5, angle: 0, scale: 1,
      ...paintsFor(kind, hue),
      ...(place === 'floor' ? { under: true } : {}),
    });
  }
}

export function buildScene(set, rng) {
  const hue = Number.isFinite(set.hue) ? set.hue : 28;
  const shelfKinds = set.shelf && set.shelf.length ? set.shelf : ['jar'];
  const props = [];
  stage(set.floor || [], set.floorCount || 0, 'floor', FLOOR_Y, 32, set, rng, props);
  stage(set.bench || [], set.benchCount || 0, 'bench', BENCH_Y, 42, set, rng, props);
  stage(shelfKinds, Math.max(2, set.shelfCount || 2), 'shelf', SHELF_Y, 66, set, rng, props);
  const basketHue = (((Number.isFinite(set.basketHue) ? set.basketHue : hue + between(rng, -26, 26)) % 360) + 360) % 360;
  return { set: { ...set, hue, basketHue }, props, scene: { benchY: BENCH_Y, shelfY: SHELF_Y, floorY: FLOOR_Y } };
}

const band = (ctx, y, h, colour) => {
  ctx.fillStyle = colour;
  ctx.fillRect(0, y, SCENE_W, h);
};

function quad(ctx, points, colour) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
}

// The slanted glazing: panes that narrow toward the ridge, leaded lines between them.
function paintRoof(ctx) {
  const cols = 8;
  const rows = 3;
  const cell = SCENE_W / cols;
  const rowH = ROOF_Y / rows;
  const span = (x, y) => SCENE_W / 2 + (x - SCENE_W / 2) * (0.8 + 0.2 * (y / ROOF_Y));
  const sky = ctx.createLinearGradient(0, 0, 0, ROOF_Y);
  sky.addColorStop(0, mix(NOON.cream, NOON.sky, 0.35));
  sky.addColorStop(0.55, NOON.sky);
  sky.addColorStop(1, mix(NOON.sky, NOON.glass, 0.55));
  band(ctx, 0, ROOF_Y, sky);
  const pane = (a, b, top, bottom, colour) => {
    quad(ctx, [[span(a, top), top], [span(b, top), top], [span(b, bottom), bottom], [span(a, bottom), bottom]], colour);
  };
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x0 = c * cell;
      const x1 = x0 + cell;
      const y0 = r * rowH;
      const y1 = y0 + rowH;
      pane(x0, x1, y0, y1, (r + c) % 2 ? mix(NOON.glass, NOON.sky, 0.5) : mix(NOON.glass, NOON.cream, 0.3));
      ctx.save();
      ctx.globalAlpha = 0.4;
      pane(x0 + cell * 0.1, x0 + cell * 0.36, y0 + 3, y1 - 5, NOON.cream);
      ctx.globalAlpha = 0.16;
      pane(x1 - cell * 0.18, x1, y0, y1, NOON.mullion);
      ctx.restore();
    }
  }
  // Thin lead flashing where the panes meet the brickwork; a brass ridge caps the roof.
  band(ctx, ROOF_Y - 6, 2, shade(NOON.mullion, 0.12));
  band(ctx, 0, 3, NOON.brassDark);
  const ridge = ctx.createLinearGradient(0, 0, 220, 0);
  ridge.addColorStop(0, NOON.brass);
  ridge.addColorStop(1, NOON.brassDark);
  band(ctx, 1, 1.4, ridge);
  ctx.strokeStyle = mix(NOON.mullion, NOON.benchShade, 0.35);
  ctx.lineWidth = 2.2;
  for (let r = 1; r < rows; r++) {
    ctx.beginPath();
    ctx.moveTo(span(0, r * rowH), r * rowH);
    ctx.lineTo(span(SCENE_W, r * rowH), r * rowH);
    ctx.stroke();
  }
  ctx.lineWidth = 2.6;
  for (let c = 0; c <= cols; c++) {
    ctx.beginPath();
    ctx.moveTo(span(c * cell, 0), 0);
    ctx.lineTo(span(c * cell, ROOF_Y), ROOF_Y);
    ctx.stroke();
  }
  band(ctx, ROOF_Y - 6, 6, NOON.mullion);
  band(ctx, ROOF_Y - 6, 2, mix(NOON.mullion, NOON.cream, 0.6));
}

function paintWall(ctx) {
  band(ctx, ROOF_Y, 296 - ROOF_Y, NOON.wall);
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.strokeStyle = NOON.wallDark;
  ctx.lineWidth = 1;
  for (let y = ROOF_Y + 14; y < 294; y += 17) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(SCENE_W, y);
    ctx.stroke();
  }
  ctx.restore();
  // Darker brick piers flank the sand wall; courses step by half a brick in each row.
  for (const [x0, x1] of [[0, 66], [SCENE_W - 66, SCENE_W]]) {
    ctx.fillStyle = mix(NOON.wallDark, NOON.terracotta, 0.18);
    ctx.fillRect(x0, ROOF_Y, x1 - x0, 296 - ROOF_Y);
    for (let r = 0; r < 12; r++) {
      const y = ROOF_Y + 2 + r * 17;
      for (let x = x0 - 30 + (r % 2 ? 15 : 0); x < x1; x += 30) {
        const bx = Math.max(x0 + 1, x);
        const bw = Math.min(x1 - 1, x + 28) - bx;
        if (bw <= 2) continue;
        ctx.fillStyle = (r + Math.round(x / 30)) % 3 === 0
          ? mix(NOON.wall, NOON.cream, 0.35)
          : mix(NOON.wallDark, NOON.terracottaDark, 0.2);
        ctx.fillRect(bx, y, bw, 13);
      }
    }
    // The shadowed edge where the pier turns back to the plaster.
    band(ctx, ROOF_Y, 3, mix(NOON.wallDark, NOON.benchShade, 0.18));
  }
  // A dado of pale glazed tiles behind the bench, three courses high.
  const dadoTop = 176;
  band(ctx, dadoTop, 296 - dadoTop, mix(NOON.tile, NOON.cream, 0.45));
  ctx.strokeStyle = mix(NOON.tileLine, NOON.cream, 0.35);
  ctx.lineWidth = 1;
  for (let r = 0; r < 3; r++) {
    for (let x = -30 + (r % 2) * 30; x < SCENE_W; x += 60) {
      ctx.strokeRect(x + 0.5, dadoTop + r * 40 + 0.5, 60, 40);
    }
  }
  band(ctx, dadoTop - 3, 3, mix(NOON.tile, NOON.cream, 0.7));
  const gloss = ctx.createLinearGradient(0, dadoTop, 0, 260);
  gloss.addColorStop(0, 'rgba(255, 252, 232, 0.45)');
  gloss.addColorStop(1, 'rgba(255, 252, 232, 0)');
  band(ctx, dadoTop, 84, gloss);
  const underBench = ctx.createLinearGradient(0, BENCH_Y - 50, 0, BENCH_Y - 18);
  underBench.addColorStop(0, 'rgba(120, 88, 52, 0)');
  underBench.addColorStop(1, 'rgba(120, 88, 52, 0.16)');
  band(ctx, BENCH_Y - 50, 32, underBench);
}

function paintFloor(ctx) {
  const top = 286;
  const rows = [10, 13, 16, 19, 23];
  const cols = 9;
  band(ctx, top, SCENE_H - top, NOON.tile);
  let y = top;
  for (let r = 0; r < rows.length; r++) {
    const f0 = 1 + r * 0.055;
    const f1 = 1 + (r + 1) * 0.055;
    const edge = (c, f) => SCENE_W / 2 + (((c * SCENE_W) / cols) - SCENE_W / 2) * f;
    for (let c = 0; c < cols; c++) {
      quad(ctx, [
        [edge(c, f0), y], [edge(c + 1, f0), y],
        [edge(c + 1, f1), y + rows[r]], [edge(c, f1), y + rows[r]],
      ], (r + c) % 2 ? NOON.tileAlt : NOON.tile);
      ctx.strokeStyle = NOON.tileLine;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    y += rows[r];
  }
  const near = ctx.createLinearGradient(0, top, 0, top + 24);
  near.addColorStop(0, 'rgba(120, 88, 52, 0.22)');
  near.addColorStop(1, 'rgba(120, 88, 52, 0)');
  band(ctx, top, 24, near);
}

function paintBench(ctx) {
  const left = 6;
  const width = SCENE_W - left * 2;
  band(ctx, BENCH_Y, 24, NOON.benchWood);
  band(ctx, BENCH_Y + 21, 3, NOON.benchShade);
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.strokeStyle = NOON.benchShade;
  ctx.lineWidth = 1;
  for (let i = 1; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(left + 16, BENCH_Y + 4 + i * 6);
    ctx.lineTo(SCENE_W - left - 20, BENCH_Y + 4 + i * 6);
    ctx.stroke();
  }
  ctx.restore();
  for (const lx of [30, 134, 238, 342, 446]) {
    ctx.fillStyle = NOON.benchShade;
    ctx.fillRect(lx - 8, BENCH_Y + 22, 16, 46);
    ctx.fillStyle = NOON.benchWood;
    ctx.fillRect(lx - 8, BENCH_Y + 22, 7, 46);
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.ellipse(lx, BENCH_Y + 68, 12, 3.5, 0, 0, TAU);
    ctx.fillStyle = NOON.ink;
    ctx.fill();
    ctx.restore();
  }
  // The top boards run down to the surface line; their lip catches the window light.
  band(ctx, BENCH_Y - 15, 15, NOON.benchTop);
  band(ctx, BENCH_Y - 15, 2.5, mix(NOON.benchTop, NOON.cream, 0.45));
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.strokeStyle = NOON.benchShade;
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(left + 24 + i * 30, BENCH_Y - 12 + i * 4);
    ctx.lineTo(SCENE_W - left - 40 - i * 40, BENCH_Y - 12 + i * 4);
    ctx.stroke();
  }
  ctx.restore();
  band(ctx, BENCH_Y - 3, 3, mix(NOON.benchWood, NOON.benchShade, 0.45));
}

function paintShelf(ctx) {
  const left = 54;
  const width = SCENE_W - left * 2;
  // Two brass L-brackets carry the boards.
  for (const bx of [left + 64, left + width - 64]) {
    quad(ctx, [[bx - 3, SHELF_Y + 5], [bx + 22, SHELF_Y + 5], [bx - 3, SHELF_Y + 33]], NOON.brassDark);
    quad(ctx, [[bx, SHELF_Y + 6], [bx + 15, SHELF_Y + 6], [bx, SHELF_Y + 24]], NOON.brass);
  }
  band(ctx, SHELF_Y - 7, 7, NOON.benchTop);
  band(ctx, SHELF_Y - 7, 2, mix(NOON.benchTop, NOON.cream, 0.6));
  band(ctx, SHELF_Y, 5, NOON.benchWood);
  const shadeUnder = ctx.createLinearGradient(0, SHELF_Y + 5, 0, SHELF_Y + 33);
  shadeUnder.addColorStop(0, 'rgba(120, 88, 52, 0.2)');
  shadeUnder.addColorStop(1, 'rgba(120, 88, 52, 0)');
  band(ctx, SHELF_Y + 5, 28, shadeUnder);
}

// A leaf with a pale midrib and a shadowed half, so basket foliage reads as foliage rather than
// as a flat green blob.
function leaf(ctx, x, y, len, wide, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(wide, -len * 0.45, 0, -len);
  ctx.quadraticCurveTo(-wide, -len * 0.45, 0, 0);
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = mix(colour, NOON.leafB, 0.5);
  ctx.fillRect(-wide, -len, wide, len);
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(0, -len * 0.04);
  ctx.quadraticCurveTo(wide * 0.12, -len * 0.5, 0, -len * 0.94);
  ctx.strokeStyle = mix(colour, NOON.cream, 0.6);
  ctx.lineWidth = Math.max(0.5, wide * 0.18);
  ctx.stroke();
  ctx.restore();
}

// A lintel under the ridge carries two baskets of trailing greenery.
function paintBaskets(ctx, set) {
  const hue = set.basketHue ?? 32;
  band(ctx, ROOF_Y, 10, NOON.benchWood);
  band(ctx, ROOF_Y, 2.5, mix(NOON.benchTop, NOON.cream, 0.5));
  band(ctx, ROOF_Y + 7, 3, NOON.benchShade);
  for (const bx of [34, 446]) {
    const rim = ROOF_Y + 18;
    // The joist the basket hangs from, then its three brass chains.
    ctx.fillStyle = NOON.benchShade;
    ctx.fillRect(bx - 16, ROOF_Y - 6, 32, 7);
    ctx.fillStyle = NOON.benchWood;
    ctx.fillRect(bx - 16, ROOF_Y - 6, 32, 4);
    ctx.strokeStyle = NOON.brassDark;
    ctx.lineWidth = 1.2;
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.moveTo(bx + dx * 0.65, ROOF_Y + 8);
      ctx.lineTo(bx + dx, rim - 1);
      ctx.stroke();
    }
    for (let i = 0; i < 5; i++) {
      const t = i / 4 - 0.5;
      leaf(ctx, bx + t * 26, rim - 1, 18 + (i % 2) * 5, 6.5, t * 1.7, i % 2 ? NOON.leafB : NOON.leafA);
    }
    ctx.beginPath();
    ctx.moveTo(bx - 22, rim);
    ctx.quadraticCurveTo(bx - 19, rim + 22, bx, rim + 26);
    ctx.quadraticCurveTo(bx + 19, rim + 22, bx + 22, rim);
    ctx.closePath();
    ctx.fillStyle = tint(hue, 34, 60);
    ctx.fill();
    ctx.strokeStyle = tint(hue, 38, 45);
    ctx.lineWidth = 1;
    for (let k = 1; k <= 3; k++) {
      ctx.beginPath();
      ctx.moveTo(bx - 22 + k * 4, rim + k * 5);
      ctx.quadraticCurveTo(bx, rim + 12 + k * 5, bx + 22 - k * 4, rim + k * 5);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(bx, rim, 22, 5.5, 0, 0, TAU);
    ctx.fillStyle = tint(hue, 32, 66);
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      const t = i / 5 - 0.5;
      leaf(ctx, bx + t * 32, rim + 2, 14 + (i % 3) * 4, 5.5, t * 2.1 + 0.1, [NOON.leafA, NOON.leafC, NOON.leafB][i % 3]);
    }
    ctx.strokeStyle = NOON.leafB;
    ctx.lineWidth = 1.2;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(bx + s * 19, rim + 2);
      ctx.bezierCurveTo(bx + s * 32, rim + 12, bx + s * 16, rim + 22, bx + s * 25, rim + 32);
      ctx.stroke();
      leaf(ctx, bx + s * 25, rim + 32, 9, 3.2, s * 0.9, NOON.leafC);
    }
  }
}

// Warm noon light from the upper left: a diagonal wash, a bright pool on the boards, two shafts.
function paintWash(ctx) {
  const glow = ctx.createLinearGradient(40, 0, 420, 340);
  glow.addColorStop(0, 'rgba(255, 244, 214, 0.18)');
  glow.addColorStop(0.45, 'rgba(255, 240, 205, 0.06)');
  glow.addColorStop(1, 'rgba(150, 120, 80, 0.1)');
  band(ctx, 0, SCENE_H, glow);
  const spot = ctx.createRadialGradient(96, 18, 6, 96, 18, 200);
  spot.addColorStop(0, 'rgba(255, 248, 222, 0.24)');
  spot.addColorStop(1, 'rgba(255, 248, 222, 0)');
  band(ctx, 0, SCENE_H, spot);
  const pool = ctx.createRadialGradient(140, BENCH_Y - 8, 4, 140, BENCH_Y - 8, 122);
  pool.addColorStop(0, 'rgba(255, 250, 226, 0.26)');
  pool.addColorStop(0.6, 'rgba(255, 247, 220, 0.1)');
  pool.addColorStop(1, 'rgba(255, 247, 220, 0)');
  ctx.fillStyle = pool;
  ctx.fillRect(0, BENCH_Y - 18, SCENE_W, 20);
  // Light bouncing off the bench top warms the dado just under the boards, so the wall and the
  // bench read as one lit room instead of two stacked bands.
  const bounce = ctx.createLinearGradient(0, BENCH_Y - 15, 0, BENCH_Y - 74);
  bounce.addColorStop(0, 'rgba(255, 244, 214, 0.22)');
  bounce.addColorStop(1, 'rgba(255, 244, 214, 0)');
  band(ctx, BENCH_Y - 74, 59, bounce);
  // The shafts start at the lintel and stop at the floor, so the roof panes above stay bright
  // instead of being veiled by their own light; dust turns slowly in the air between them.
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, ROOF_Y + 10, SCENE_W, SCENE_H - ROOF_Y - 10);
  ctx.clip();
  ctx.globalCompositeOperation = 'lighter';
  for (const [ox, spread, alpha] of [[0, 66, 0.05], [92, 40, 0.032]]) {
    const beam = ctx.createLinearGradient(60 + ox, ROOF_Y, 210 + ox, SCENE_H);
    beam.addColorStop(0, `rgba(255, 246, 214, ${alpha})`);
    beam.addColorStop(0.55, `rgba(255, 246, 214, ${alpha * 0.35})`);
    beam.addColorStop(1, 'rgba(255, 246, 214, 0)');
    quad(ctx, [[20 + ox, ROOF_Y], [96 + ox + spread * 0.2, ROOF_Y],
      [300 + ox + spread, SCENE_H], [210 + ox - spread * 0.4, SCENE_H]], beam);
  }
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.4;
  ctx.fillStyle = NOON.cream;
  for (let i = 0; i < 26; i++) {
    ctx.beginPath();
    ctx.arc(30 + ((i * 97) % 240) + (i % 5) * 9, ROOF_Y + 14 + ((i * 61) % (SCENE_H - ROOF_Y - 24)),
      i % 4 === 0 ? 1.4 : 0.85, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function paintVignette(ctx) {
  const edge = ctx.createRadialGradient(240, 172, 150, 240, 180, 360);
  edge.addColorStop(0, 'rgba(70, 52, 30, 0)');
  edge.addColorStop(0.72, 'rgba(70, 52, 30, 0.06)');
  edge.addColorStop(1, 'rgba(58, 42, 24, 0.26)');
  band(ctx, 0, SCENE_H, edge);
}

function paintRoom(ctx, built) {
  paintRoof(ctx);
  paintWall(ctx);
  paintFloor(ctx);
  paintBench(ctx);
  paintShelf(ctx);
  paintBaskets(ctx, built.set);
  paintWash(ctx);
}

// Whether a gone slip's copy is merely the same thing again (then it truly vanishes) or a thing
// repainted somewhere else (then the plate keeps the copy).
function sameLook(a, b) {
  return a.kind === b.kind && a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h
    && a.hue === b.hue && a.count === b.count && a.flip === b.flip
    && (a.angle ?? 0) === (b.angle ?? 0) && (a.scale ?? 1) === (b.scale ?? 1)
    && a.c1 === b.c1 && a.c2 === b.c2 && a.c3 === b.c3;
}

// plate.byProp comes as a Map keyed by the prop itself; a plain keyed object works too.
function slipOf(byProp, prop, index) {
  if (!byProp) return null;
  if (typeof byProp.get === 'function') return byProp.get(prop) || null;
  return byProp[prop.id ?? index] || null;
}

function drawExtra(ctx, built, extra) {
  if (Array.isArray(extra)) {
    for (const item of extra) drawProp(ctx, (item && item.shown) || item);
  } else if (extra && extra.kind) {
    drawProp(ctx, extra.shown || extra);
  } else if (typeof extra === 'function') {
    ctx.save();
    extra(ctx, built);
    ctx.restore();
  }
}

export function paintScene(ctx, built, plate) {
  ctx.save();
  paintRoom(ctx, built);
  const slips = plate && plate.byProp;
  // Floor things go down first, so a bench leg or a bowl of fruit never sits behind a barrow.
  const ordered = built.props
    .map((prop, index) => ({ prop, index }))
    .sort((a, b) => (a.prop.under ? 0 : 1) - (b.prop.under ? 0 : 1));
  for (const { prop, index } of ordered) {
    const slip = slipOf(slips, prop, index);
    if (slip && slip.type === 'gone') {
      if (slip.shown && !sameLook(prop, slip.shown)) drawProp(ctx, slip.shown);
      continue;
    }
    drawProp(ctx, slip && slip.shown ? { ...prop, ...slip.shown } : prop);
  }
  if (plate && plate.extra) drawExtra(ctx, built, plate.extra);
  paintVignette(ctx);
  ctx.restore();
}
