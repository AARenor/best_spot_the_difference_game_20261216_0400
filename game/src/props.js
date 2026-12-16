// The workshop's things, drawn as flat poster shapes. Every painter takes one prop and draws it in the
// 600x600 picture's own coordinates, anchored at its bottom centre, reading only that prop's fields:
// `hue` (a palette entry), `n` (how many of a counted thing), `s` (scale), `flip`, `rot`, `hidden`
// (never drawn) and `dx` (a sideways shift). Nothing here reads the clock or the seed, so a prop
// always draws the same, and the right-hand print differs only where a field was changed.
import { INK, PAINT, inkCircle, inkPath, inkRect, roundRectPath } from './theme.js';

function paintOf(prop) {
  return PAINT[prop.hue] ?? PAINT.stone;
}

// ---- a bicycle wheel leaning against the wall ------------------------------------------------
function paintWheel(ctx, prop) {
  const paint = paintOf(prop);
  const r = 86;
  const cy = -r - 4;
  // Six spokes, drawn before the rim so the tyre covers their ends.
  ctx.strokeStyle = paint[1];
  ctx.lineWidth = 5;
  for (let index = 0; index < 6; index += 1) {
    const angle = (index / 6) * Math.PI * 2 + 0.2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * 12, cy + Math.sin(angle) * 12);
    ctx.lineTo(Math.cos(angle) * (r - 6), cy + Math.sin(angle) * (r - 6));
    ctx.stroke();
  }
  // The tyre: one thick ring, the shade under it, and a highlight on the upper left.
  ctx.beginPath();
  ctx.arc(0, cy, r, 0, Math.PI * 2);
  ctx.lineWidth = 17;
  ctx.strokeStyle = PAINT.rubber[1];
  ctx.stroke();
  ctx.lineWidth = 13;
  ctx.strokeStyle = prop.hue === 'rubber' ? PAINT.rubber[0] : paint[0];
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, cy, r - 7, Math.PI * 1.05, Math.PI * 1.55);
  ctx.lineWidth = 5;
  ctx.strokeStyle = paint[2];
  ctx.stroke();
  // Hub and the valve, which sits off centre so a mirrored wheel reads differently.
  inkCircle(ctx, 0, cy, 15, paint[1], 3.5);
  inkCircle(ctx, 0, cy, 5, PAINT.cream[0], 2);
  inkPath(
    ctx,
    (path) => {
      path.moveTo(16, cy - r + 12);
      path.lineTo(24, cy - r + 4);
      path.lineTo(28, cy - r + 10);
      path.closePath();
    },
    paint[2],
    2.5,
  );
}

// ---- the work stand with a frame clamped in it -----------------------------------------------
function paintStand(ctx, prop) {
  const paint = paintOf(prop);
  // Two legs and a foot bar.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(-10, -128);
  ctx.moveTo(34, 0);
  ctx.lineTo(6, -128);
  ctx.stroke();
  ctx.strokeStyle = paint[0];
  ctx.lineWidth = 7;
  ctx.stroke();
  inkRect(ctx, -46, -8, 92, 10, paint[1], 3, 3);
  // The mast and its clamp.
  inkRect(ctx, -8, -196, 16, 74, paint[1], 3.5, 3);
  inkRect(ctx, -18, -206, 36, 18, paint[2], 3, 3);
  // The frame clamped in it: a triangle with a chainring, drawn lopsided on purpose.
  inkPath(
    ctx,
    (path) => {
      path.moveTo(-8, -196);
      path.lineTo(-58, -262);
      path.lineTo(24, -286);
      path.closePath();
    },
    paint[0],
    4,
  );
  inkCircle(ctx, 2, -214, 17, PAINT.steel[0], 3);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  for (let index = 0; index < 6; index += 1) {
    const angle = (index / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(2, -214);
    ctx.lineTo(2 + Math.cos(angle) * 15, -214 + Math.sin(angle) * 15);
    ctx.stroke();
  }
  // The saddle at the top of the seat tube.
  inkPath(
    ctx,
    (path) => {
      path.moveTo(14, -290);
      path.lineTo(44, -296);
      path.lineTo(40, -284);
      path.lineTo(12, -280);
      path.closePath();
    },
    PAINT.rubber[0],
    3,
  );
}

// ---- the toolbox ------------------------------------------------------------------------------
function paintToolbox(ctx, prop) {
  const paint = paintOf(prop);
  inkRect(ctx, -84, -74, 168, 74, paint[0], 4, 5);
  inkRect(ctx, -90, -92, 180, 22, paint[1], 4, 4);
  // The handle, and a latch on the right side only, so a mirrored box is a different box.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, -94, 30, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.strokeStyle = paint[2];
  ctx.lineWidth = 4;
  ctx.stroke();
  inkRect(ctx, 52, -64, 24, 22, PAINT.amber[0], 3, 3);
  // A tray of small parts peeking out, one per count.
  const parts = prop.n ?? 3;
  for (let index = 0; index < parts; index += 1) {
    inkCircle(ctx, -54 + index * 26, -50, 8, [PAINT.steel[0], PAINT.coral[0], PAINT.amber[0]][index % 3], 2.5);
  }
}

// ---- the rack of spanners ---------------------------------------------------------------------
function paintSpanners(ctx, prop) {
  const paint = paintOf(prop);
  inkRect(ctx, -78, -152, 156, 14, PAINT.wood[1], 4, 3);
  const hooks = prop.n ?? 3;
  const spacing = Math.min(38, 130 / Math.max(1, hooks));
  for (let index = 0; index < hooks; index += 1) {
    const x = -((hooks - 1) * spacing) / 2 + index * spacing;
    // Peg and its spanner, each a shaft with an open jaw.
    inkCircle(ctx, x, -152, 6, PAINT.steel[1], 2.5);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(x, -146);
    ctx.lineTo(x + 4, -66 - (index % 2) * 12);
    ctx.stroke();
    ctx.strokeStyle = paint[0];
    ctx.lineWidth = 5;
    ctx.stroke();
    inkPath(
      ctx,
      (path) => {
        path.moveTo(x - 9, -66 - (index % 2) * 12);
        path.lineTo(x + 12, -72 - (index % 2) * 12);
        path.lineTo(x + 14, -52 - (index % 2) * 12);
        path.lineTo(x - 6, -48 - (index % 2) * 12);
        path.closePath();
      },
      paint[0],
      2.5,
    );
  }
}

// ---- the jar of screws ------------------------------------------------------------------------
function paintJar(ctx, prop) {
  const paint = paintOf(prop);
  const w = 66;
  const h = 92;
  inkRect(ctx, -w / 2, -h, w, h, PAINT.glass[0], 3.5, 10);
  const screws = prop.n ?? 4;
  for (let index = 0; index < screws; index += 1) {
    const sx = -w / 2 + 16 + (index % 3) * 17;
    const sy = -18 - Math.floor(index / 3) * 17;
    ctx.strokeStyle = PAINT.steel[1];
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 9, sy - 9);
    ctx.stroke();
    inkCircle(ctx, sx + 11, sy - 11, 4, paint[0], 2);
  }
  inkRect(ctx, -w / 2 - 5, -h - 12, w + 10, 14, paint[1], 3.5, 4);
  ctx.fillStyle = PAINT.glass[2];
  ctx.globalAlpha = 0.5;
  ctx.fillRect(-w / 2 + 7, -h + 10, 6, h - 22);
  ctx.globalAlpha = 1;
}

// ---- the mug ----------------------------------------------------------------------------------
function paintMug(ctx, prop) {
  const paint = paintOf(prop);
  inkRect(ctx, -30, -66, 60, 66, paint[0], 4, 7);
  // The handle on the right, so a mirrored mug shows the handle on the other side.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(30, -40, 17, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.strokeStyle = paint[1];
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = paint[2];
  ctx.fillRect(-30, -58, 60, 9);
  if (prop.steam !== false) {
    ctx.strokeStyle = PAINT.cream[2];
    ctx.lineWidth = 4;
    for (let index = 0; index < 2; index += 1) {
      ctx.beginPath();
      ctx.moveTo(-10 + index * 18, -72);
      ctx.quadraticCurveTo(-20 + index * 18, -88, -8 + index * 18, -102);
      ctx.stroke();
    }
  }
}

// ---- the potted plant -------------------------------------------------------------------------
function paintPlant(ctx, prop) {
  const paint = paintOf(prop);
  inkPath(
    ctx,
    (path) => {
      path.moveTo(-36, 0);
      path.lineTo(36, 0);
      path.lineTo(28, -58);
      path.lineTo(-28, -58);
      path.closePath();
    },
    paint[0],
    4,
  );
  inkRect(ctx, -34, -68, 68, 12, paint[1], 3.5, 3);
  const leaves = prop.n ?? 5;
  for (let index = 0; index < leaves; index += 1) {
    const angle = -Math.PI / 2 + (index - (leaves - 1) / 2) * 0.44;
    const length = 74 + ((index * 19) % 34);
    const tipX = Math.cos(angle) * length;
    const tipY = -68 + Math.sin(angle) * length;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, -68);
    ctx.quadraticCurveTo(tipX * 0.45, tipY * 0.8, tipX, tipY);
    ctx.stroke();
    ctx.strokeStyle = PAINT.leaf[index % 2];
    ctx.lineWidth = 3.5;
    ctx.stroke();
    inkPath(
      ctx,
      (path) => {
        path.ellipse(tipX, tipY - 3, 15, 8, angle + Math.PI / 2, 0, Math.PI * 2);
      },
      PAINT.leaf[index % 2],
      2.5,
    );
  }
}

// ---- the cat asleep on the bench ---------------------------------------------------------------
function paintCat(ctx, prop) {
  const paint = paintOf(prop);
  inkPath(
    ctx,
    (path) => {
      path.ellipse(0, -30, 56, 30, 0, 0, Math.PI * 2);
    },
    paint[0],
    4,
  );
  // Head to the left, ears up.
  inkCircle(ctx, -42, -52, 23, paint[0], 4);
  inkPath(
    ctx,
    (path) => {
      path.moveTo(-58, -68);
      path.lineTo(-54, -92);
      path.lineTo(-40, -74);
      path.closePath();
      path.moveTo(-30, -72);
      path.lineTo(-20, -92);
      path.lineTo(-20, -68);
      path.closePath();
    },
    paint[0],
    3,
  );
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  for (let index = 0; index < 2; index += 1) {
    ctx.beginPath();
    ctx.arc(-50 + index * 15, -52, 5, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  // The tail curls to the right and ends in a hook, so mirroring it is plain to see.
  inkPath(
    ctx,
    (path) => {
      path.moveTo(42, -34);
      path.quadraticCurveTo(76, -44, 70, -70);
      path.quadraticCurveTo(66, -86, 52, -80);
      path.quadraticCurveTo(64, -74, 62, -60);
      path.quadraticCurveTo(60, -46, 40, -50);
      path.closePath();
    },
    paint[1],
    3,
  );
  // Three tabby stripes along the back.
  ctx.strokeStyle = paint[1];
  ctx.lineWidth = 4;
  for (let index = 0; index < 3; index += 1) {
    ctx.beginPath();
    ctx.moveTo(-8 + index * 17, -52);
    ctx.lineTo(-2 + index * 17, -36);
    ctx.stroke();
  }
}

const PAINTERS = {
  wheel: paintWheel,
  stand: paintStand,
  toolbox: paintToolbox,
  spanners: paintSpanners,
  jar: paintJar,
  mug: paintMug,
  plant: paintPlant,
  cat: paintCat,
};

/** Draws one prop at its anchor, with its scale, tint, sideways shift and mirroring. */
export function paintProp(ctx, prop) {
  const painter = PAINTERS[prop.kind];
  if (!painter || prop.hidden) return;
  ctx.save();
  ctx.translate(prop.x + (prop.dx ?? 0), prop.y);
  if (prop.rot) ctx.rotate(prop.rot);
  ctx.scale(prop.flip ? -prop.s : prop.s, prop.s);
  painter(ctx, prop);
  ctx.restore();
}

export const PROP_KINDS = Object.keys(PAINTERS);
