// The room's furniture, drawn as flat poster shapes. Every painter takes one prop and draws it in the
// 600x600 panel's own coordinates, anchored at its bottom centre, so a scene is a list of props laid
// out by the room builder and any one of them can be changed for the right-hand picture by changing
// a field on its copy. Nothing here reads the clock or the seed: the same prop always draws the same.
import { INK, INK_SOFT, PAINT, inkCircle, inkPath, inkRect, roundRectPath } from './theme.js';

/** How far a prop reaches from its anchor, so a change can be ringed at its real middle. */
export function propReach(prop) {
  return prop.reach;
}

function paintFill(prop) {
  return PAINT[prop.hue] ?? PAINT.stone;
}

// ---- glass tank with live fish -------------------------------------------------------------
function paintTank(ctx, prop) {
  const w = 150;
  const h = 112;
  const paint = paintFill(prop);
  const top = -h;
  inkRect(ctx, -w / 2, top, w, h, paint[2], 4, 6);
  // Water with a lighter surface line.
  ctx.save();
  ctx.beginPath();
  roundRectPath(ctx, -w / 2 + 5, top + 26, w - 10, h - 32, 4);
  ctx.clip();
  ctx.fillStyle = prop.hue === 'water' ? paint[0] : PAINT.water[0];
  ctx.fillRect(-w / 2, top + 22, w, h);
  ctx.fillStyle = PAINT.water[2];
  ctx.fillRect(-w / 2, top + 22, w, 7);
  // Gravel.
  ctx.fillStyle = PAINT.stone[1];
  for (let index = 0; index < 9; index += 1) {
    ctx.beginPath();
    ctx.arc(-w / 2 + 12 + index * 15, top + h - 12, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Weed.
  ctx.strokeStyle = PAINT.deepLeaf[0];
  ctx.lineWidth = 5;
  for (let index = 0; index < 3; index += 1) {
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 22 + index * 9, top + h - 18);
    ctx.quadraticCurveTo(-w / 2 + 14 + index * 9, top + h - 52, -w / 2 + 26 + index * 11, top + h - 74);
    ctx.stroke();
  }
  // The fish: one per n, spread across the tank.
  const count = prop.n ?? 2;
  for (let index = 0; index < count; index += 1) {
    const fx = -34 + index * 34 + (prop.fishdx ?? 0);
    const fy = top + 46 + (index % 2) * 22;
    const fish = index === count - 1 && prop.fishHue ? PAINT[prop.fishHue][0] : PAINT.amber[0];
    inkPath(
      ctx,
      (path) => {
        path.ellipse(fx, fy, 14, 9, 0, 0, Math.PI * 2);
      },
      fish,
      2.5,
    );
    inkPath(
      ctx,
      (path) => {
        path.moveTo(fx + 13, fy);
        path.lineTo(fx + 25, fy - 9);
        path.lineTo(fx + 25, fy + 9);
        path.closePath();
      },
      fish,
      2.5,
    );
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(fx - 6, fy - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Glass rim and the lid's reflection.
  inkRect(ctx, -w / 2, top, w, h, null, 4, 6);
  ctx.fillStyle = PAINT.glass[2];
  ctx.globalAlpha = 0.5;
  ctx.fillRect(-w / 2 + 10, top + 8, 8, h - 22);
  ctx.globalAlpha = 1;
  inkRect(ctx, -w / 2 - 4, top - 10, w + 8, 12, paint[1], 3, 3);
}

// ---- potted fern ---------------------------------------------------------------------------
function paintFern(ctx, prop) {
  const paint = paintFill(prop);
  const potW = 62;
  inkPath(
    ctx,
    (path) => {
      path.moveTo(-potW / 2, 0);
      path.lineTo(potW / 2, 0);
      path.lineTo(potW / 2 - 8, -44);
      path.lineTo(-potW / 2 + 8, -44);
      path.closePath();
    },
    paint[0],
    3.5,
  );
  inkRect(ctx, -potW / 2 - 4, -52, potW + 8, 12, paint[1], 3, 3);
  const leaves = prop.n ?? 7;
  for (let index = 0; index < leaves; index += 1) {
    const angle = -Math.PI / 2 + (index - (leaves - 1) / 2) * 0.34;
    const length = 62 + ((index * 13) % 22);
    const tipX = Math.cos(angle) * length;
    const tipY = -52 + Math.sin(angle) * length;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, -52);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    ctx.strokeStyle = PAINT.leaf[index % 2];
    ctx.lineWidth = 4;
    ctx.stroke();
    inkPath(
      ctx,
      (path) => {
        path.ellipse(tipX, tipY - 4, 11, 7, angle + Math.PI / 2, 0, Math.PI * 2);
      },
      PAINT.leaf[index % 2],
      2.5,
    );
  }
}

// ---- glass jar of berries ------------------------------------------------------------------
function paintJar(ctx, prop) {
  const paint = paintFill(prop);
  const w = 44;
  const h = 62;
  inkRect(ctx, -w / 2, -h, w, h, PAINT.glass[0], 3.5, 7);
  const count = prop.n ?? 4;
  for (let index = 0; index < count; index += 1) {
    inkCircle(ctx, -w / 2 + 11 + (index % 3) * 11, -12 - Math.floor(index / 3) * 12, 6, paint[0], 2);
  }
  inkRect(ctx, -w / 2 - 4, -h - 8, w + 8, 10, paint[1], 3, 3);
  ctx.fillStyle = PAINT.glass[2];
  ctx.globalAlpha = 0.55;
  ctx.fillRect(-w / 2 + 5, -h + 8, 5, h - 16);
  ctx.globalAlpha = 1;
}

// ---- stack of books ------------------------------------------------------------------------
function paintBooks(ctx, prop) {
  const count = prop.n ?? 3;
  let y = 0;
  for (let index = 0; index < count; index += 1) {
    const width = 96 - index * 6;
    const hue = prop.hue ? (prop.hue === 'leaf'
      ? (index % 2 === 0 ? PAINT.leaf : PAINT.teal)
      : (index % 2 === 0 ? PAINT[prop.hue] : PAINT.coral)) : (index % 2 === 0 ? PAINT.teal : PAINT.coral);
    inkRect(ctx, -width / 2 + index * 3, y - 15, width, 15, hue[0], 3, 2);
    ctx.fillStyle = PAINT.cream[0];
    ctx.fillRect(-width / 2 + 10 + index * 3, y - 11, width - 22, 4);
    y -= 15;
  }
}

// ---- copper kettle -------------------------------------------------------------------------
function paintKettle(ctx, prop) {
  const paint = paintFill(prop);
  inkPath(
    ctx,
    (path) => {
      path.moveTo(-34, 0);
      path.quadraticCurveTo(-44, -46, 0, -50);
      path.quadraticCurveTo(44, -46, 34, 0);
      path.closePath();
    },
    paint[0],
    4,
  );
  // Spout.
  inkPath(
    ctx,
    (path) => {
      path.moveTo(30, -30);
      path.lineTo(58, -52);
      path.lineTo(64, -44);
      path.lineTo(36, -20);
      path.closePath();
    },
    paint[1],
    3.5,
  );
  // Handle.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(0, -56, 26, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  ctx.strokeStyle = paint[1];
  ctx.lineWidth = 5;
  ctx.stroke();
  inkCircle(ctx, 0, -84, 8, paint[2], 3);
  ctx.fillStyle = PAINT.cream[2];
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.ellipse(-14, -30, 9, 15, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

// ---- mug with steam ------------------------------------------------------------------------
function paintMug(ctx, prop) {
  const paint = paintFill(prop);
  inkRect(ctx, -22, -52, 44, 52, paint[0], 3.5, 6);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(22, -30, 13, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.strokeStyle = paint[1];
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = paint[2];
  ctx.fillRect(-22, -46, 44, 8);
  if (prop.steam !== false) {
    ctx.strokeStyle = PAINT.cream[2];
    ctx.lineWidth = 3;
    for (let index = 0; index < 2; index += 1) {
      ctx.beginPath();
      ctx.moveTo(-6 + index * 13, -58);
      ctx.quadraticCurveTo(-14 + index * 13, -70, -4 + index * 13, -80);
      ctx.stroke();
    }
  }
}

// ---- bowl of fruit -------------------------------------------------------------------------
function paintBowl(ctx, prop) {
  const paint = paintFill(prop);
  const count = prop.n ?? 3;
  inkPath(
    ctx,
    (path) => {
      path.moveTo(-40, -26);
      path.quadraticCurveTo(-34, 0, 0, 0);
      path.quadraticCurveTo(34, 0, 40, -26);
      path.closePath();
    },
    paint[0],
    3.5,
  );
  for (let index = 0; index < count; index += 1) {
    inkCircle(ctx, -18 + index * 18, -34, 12, (index % 2 === 0 ? PAINT.coral : PAINT.amber)[index % 3], 2.5);
  }
}

// ---- curled cat ----------------------------------------------------------------------------
function paintCat(ctx, prop) {
  const paint = paintFill(prop);
  inkPath(
    ctx,
    (path) => {
      path.ellipse(0, -24, 46, 25, 0, 0, Math.PI * 2);
    },
    paint[0],
    3.5,
  );
  inkCircle(ctx, -34, -44, 19, paint[0], 3.5);
  inkPath(
    ctx,
    (path) => {
      path.moveTo(-46, -58);
      path.lineTo(-42, -76);
      path.lineTo(-32, -62);
      path.closePath();
      path.moveTo(-24, -60);
      path.lineTo(-16, -76);
      path.lineTo(-16, -56);
      path.closePath();
    },
    paint[0],
    3,
  );
  // Eyes and nose, closed in sleep.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  for (let index = 0; index < 2; index += 1) {
    ctx.beginPath();
    ctx.arc(-40 + index * 12, -44, 4, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  inkPath(
    ctx,
    (path) => {
      path.moveTo(-4, -22);
      path.quadraticCurveTo(34, -18, 44, -40);
      path.quadraticCurveTo(40, -8, 2, -12);
      path.closePath();
    },
    paint[1],
    3,
  );
  // Tabby stripes.
  ctx.strokeStyle = paint[1];
  ctx.lineWidth = 3;
  for (let index = 0; index < 3; index += 1) {
    ctx.beginPath();
    ctx.moveTo(-2 + index * 13, -44);
    ctx.lineTo(4 + index * 13, -33);
    ctx.stroke();
  }
}

// ---- table lamp ----------------------------------------------------------------------------
function paintLamp(ctx, prop) {
  const paint = paintFill(prop);
  inkPath(
    ctx,
    (path) => {
      path.ellipse(0, -4, 30, 8, 0, 0, Math.PI * 2);
    },
    paint[1],
    3,
  );
  inkRect(ctx, -4, -70, 8, 66, paint[1], 3);
  inkPath(
    ctx,
    (path) => {
      path.moveTo(-42, -66);
      path.lineTo(42, -66);
      path.lineTo(26, -110);
      path.lineTo(-26, -110);
      path.closePath();
    },
    paint[2],
    3.5,
  );
  ctx.fillStyle = PAINT.amber[2];
  ctx.globalAlpha = 0.35;
  ctx.beginPath();
  ctx.arc(0, -80, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

// ---- wall clock ----------------------------------------------------------------------------
function paintWallClock(ctx, prop) {
  const paint = paintFill(prop);
  inkCircle(ctx, 0, -44, 34, paint[0], 4);
  inkCircle(ctx, 0, -44, 27, PAINT.cream[2], 2);
  ctx.strokeStyle = INK;
  ctx.lineCap = 'round';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.lineTo(0, -62);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.lineTo(13, -38);
  ctx.stroke();
  ctx.lineCap = 'butt';
}

// ---- framed picture, hung on a nail --------------------------------------------------------
function paintFrame(ctx, prop) {
  const paint = paintFill(prop);
  const w = prop.w ?? 92;
  const h = prop.h ?? 70;
  inkRect(ctx, -w / 2, -h - 14, w, h, paint[0], 4, 3);
  inkRect(ctx, -w / 2 + 8, -h - 6, w - 16, h - 16, PAINT.sky[0], 2, 2);
  // A tiny landscape inside: hill, sun and a tree.
  ctx.save();
  ctx.beginPath();
  ctx.rect(-w / 2 + 9, -h - 5, w - 18, h - 18);
  ctx.clip();
  ctx.fillStyle = PAINT.leaf[1];
  ctx.beginPath();
  ctx.arc(0, h - 12, w / 2, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = PAINT.amber[2];
  ctx.beginPath();
  ctx.arc(w / 2 - 26, -h + 16, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---- window with a sky, sun or moon --------------------------------------------------------
function paintWindow(ctx, prop) {
  const w = prop.w ?? 130;
  const h = prop.h ?? 120;
  const paint = paintFill(prop);
  inkRect(ctx, -w / 2, -h - 8, w, h, paint[0], 4, 4);
  inkRect(ctx, -w / 2 + 9, -h + 1, w - 18, h - 18, PAINT.sky[0], 2);
  // Sun or moon through the panes.
  inkCircle(ctx, w / 2 - 34, -h + 26, 13, prop.moon ? PAINT.cream[2] : PAINT.amber[2], 2);
  if (prop.moon) {
    inkCircle(ctx, w / 2 - 30, -h + 24, 11, PAINT.sky[0], 0);
  }
  ctx.strokeStyle = paint[1];
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, -h + 2);
  ctx.lineTo(0, -18);
  ctx.moveTo(-w / 2 + 7, -h / 2 - 22);
  ctx.lineTo(w / 2 - 7, -h / 2 - 22);
  ctx.stroke();
  inkRect(ctx, -w / 2 - 8, -14, w + 16, 14, paint[0], 3.5, 3);
}

// ---- stool ---------------------------------------------------------------------------------
function paintStool(ctx, prop) {
  const paint = paintFill(prop);
  inkPath(
    ctx,
    (path) => {
      path.moveTo(-38, -10);
      path.lineTo(-28, 0);
      path.lineTo(-20, 0);
      path.lineTo(-26, -12);
      path.moveTo(38, -10);
      path.lineTo(28, 0);
      path.lineTo(20, 0);
      path.lineTo(26, -12);
    },
    paint[1],
    2.5,
  );
  inkRect(ctx, -42, -28, 84, 18, paint[0], 3.5, 4);
  ctx.fillStyle = paint[2];
  ctx.fillRect(-36, -24, 72, 5);
}

// ---- watering can --------------------------------------------------------------------------
function paintCan(ctx, prop) {
  const paint = paintFill(prop);
  inkRect(ctx, -26, -54, 52, 54, paint[0], 3.5, 6);
  inkPath(
    ctx,
    (path) => {
      path.moveTo(24, -46);
      path.lineTo(60, -74);
      path.lineTo(68, -64);
      path.lineTo(30, -34);
      path.closePath();
    },
    paint[1],
    3,
  );
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(-26, -44, 14, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
}

// ---- little radio --------------------------------------------------------------------------
function paintRadio(ctx, prop) {
  const paint = paintFill(prop);
  inkRect(ctx, -44, -44, 88, 44, paint[0], 3.5, 5);
  inkCircle(ctx, -20, -22, 12, PAINT.cream[2], 2.5);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-20, -22);
  ctx.lineTo(-11, -28);
  ctx.stroke();
  ctx.strokeStyle = paint[1];
  ctx.lineWidth = 3;
  for (let index = 0; index < 4; index += 1) {
    ctx.beginPath();
    ctx.moveTo(2 + index * 9, -36);
    ctx.lineTo(2 + index * 9, -10);
    ctx.stroke();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(30, -44);
  ctx.lineTo(44, -74);
  ctx.stroke();
}

// ---- snail on the shelf --------------------------------------------------------------------
function paintSnail(ctx, prop) {
  inkPath(
    ctx,
    (path) => {
      path.moveTo(-22, 0);
      path.quadraticCurveTo(-22, -12, -8, -12);
      path.lineTo(22, -12);
      path.quadraticCurveTo(34, -10, 34, 0);
      path.closePath();
    },
    PAINT.cream[1],
    3,
  );
  inkCircle(ctx, -6, -22, 18, paintFill(prop)[0], 3);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let angle = 0; angle < Math.PI * 3.4; angle += 0.2) {
    const r = 2 + angle * 2.1;
    const px = -6 + Math.cos(angle) * r;
    const py = -22 + Math.sin(angle) * r;
    if (angle === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(26, -12);
  ctx.lineTo(34, -28);
  ctx.moveTo(20, -12);
  ctx.lineTo(26, -26);
  ctx.stroke();
}

// ---- hanging planter -----------------------------------------------------------------------
function paintHanger(ctx, prop) {
  const paint = paintFill(prop);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  for (let index = -1; index <= 1; index += 1) {
    ctx.beginPath();
    ctx.moveTo(0, -190);
    ctx.lineTo(index * 28, -120);
    ctx.stroke();
  }
  inkPath(
    ctx,
    (path) => {
      path.moveTo(-32, -120);
      path.lineTo(32, -120);
      path.lineTo(22, -92);
      path.lineTo(-22, -92);
      path.closePath();
    },
    paint[0],
    3.5,
  );
  const vines = prop.n ?? 4;
  for (let index = 0; index < vines; index += 1) {
    const x0 = -18 + index * 12;
    ctx.strokeStyle = PAINT.deepLeaf[0];
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x0, -92);
    ctx.quadraticCurveTo(x0 + 8, -72, x0 - 4, -56);
    ctx.stroke();
    inkCircle(ctx, x0 - 4, -54, 5, PAINT.leaf[0], 2);
  }
}

// ---- slatted bench with a cloth ------------------------------------------------------------
function paintBench(ctx, prop) {
  const paint = paintFill(prop);
  inkRect(ctx, -110, -26, 220, 18, paint[0], 3.5, 4);
  inkRect(ctx, -100, -8, 16, 8, paint[1], 2.5);
  inkRect(ctx, 84, -8, 16, 8, paint[1], 2.5);
  if (prop.n !== 0) inkRect(ctx, -60, -38, 120, 14, PAINT.cream[0], 3, 3);
}

// ---- framed specimen card on the wall ------------------------------------------------------
function paintCard(ctx, prop) {
  const paint = paintFill(prop);
  inkRect(ctx, -34, -52, 68, 52, paint[0], 3.5, 3);
  const marks = prop.n ?? 3;
  for (let index = 0; index < marks; index += 1) {
    inkCircle(ctx, -18 + index * 18, -34, 6, PAINT.coral[0], 2);
  }
  ctx.fillStyle = INK_SOFT;
  ctx.fillRect(-22, -18, 44, 3);
  ctx.fillRect(-22, -11, 30, 3);
}

// ---- tall shelf unit with its own little still life ----------------------------------------
function paintCabinet(ctx, prop) {
  const paint = paintFill(prop);
  const w = 118;
  const h = 236;
  inkRect(ctx, -w / 2, -h, w, h, paint[0], 4, 4);
  inkRect(ctx, -w / 2 + 8, -h + 8, w - 16, h - 16, PAINT.cream[0], 2.5, 2);
  // Three shelves, each with its own clutter so the unit is worth studying.
  const rows = prop.n ?? 3;
  for (let row = 0; row < rows; row += 1) {
    const shelfY = -h + 34 + row * ((h - 40) / rows);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 8, shelfY);
    ctx.lineTo(w / 2 - 8, shelfY);
    ctx.stroke();
    for (let item = 0; item < 3; item += 1) {
      const ix = -w / 2 + 28 + item * 34;
      const ih = 18 + ((row * 3 + item) % 3) * 9;
      inkRect(ctx, ix - 10, shelfY - ih, 20, ih, [PAINT.teal, PAINT.coral, PAINT.amber, PAINT.plum][(row + item) % 4][0], 2.5, 3);
    }
  }
}

// ---- a big potted palm, floor to shoulder height -------------------------------------------
function paintPalm(ctx, prop) {
  const paint = paintFill(prop);
  inkPath(
    ctx,
    (path) => {
      path.moveTo(-40, 0);
      path.lineTo(40, 0);
      path.lineTo(31, -66);
      path.lineTo(-31, -66);
      path.closePath();
    },
    paint[0],
    4,
  );
  inkRect(ctx, -42, -76, 84, 14, paint[1], 3.5, 4);
  const fronds = prop.n ?? 7;
  for (let index = 0; index < fronds; index += 1) {
    const angle = -Math.PI / 2 + (index - (fronds - 1) / 2) * (2.05 / fronds);
    const length = 118 + ((index * 23) % 46);
    const tipX = Math.cos(angle) * length;
    const tipY = -76 + Math.sin(angle) * length;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(0, -76);
    ctx.quadraticCurveTo(tipX * 0.45, tipY * 0.75, tipX, tipY);
    ctx.stroke();
    ctx.strokeStyle = PAINT.leaf[index % 2];
    ctx.lineWidth = 4.5;
    ctx.stroke();
    // A leaf blade down each frond, so the mass reads as foliage and not as spokes.
    for (let blade = 1; blade <= 4; blade += 1) {
      const t = blade / 5;
      const bx = tipX * t * 0.95;
      const by = -76 + (tipY + 76) * (0.55 + t * 0.45);
      inkPath(
        ctx,
        (path) => {
          path.ellipse(bx, by - 6, 15, 8, angle + Math.PI / 2, 0, Math.PI * 2);
        },
        PAINT.leaf[(index + blade) % 2],
        2.2,
      );
    }
  }
}

// ---- small side table carrying a second still life -----------------------------------------
function paintTable(ctx, prop) {
  const paint = paintFill(prop);
  inkRect(ctx, -78, -18, 156, 18, paint[0], 3.5, 4);
  inkRect(ctx, -62, -2, 12, 24, paint[1], 2.5, 2);
  inkRect(ctx, 50, -2, 12, 24, paint[1], 2.5, 2);
  inkRect(ctx, -74, -84, 10, 68, paint[1], 2.5, 3);
  inkRect(ctx, 64, -84, 10, 68, paint[1], 2.5, 3);
  inkRect(ctx, -82, -96, 164, 14, paint[2], 3.5, 4);
  if (prop.n !== 0) {
    inkRect(ctx, -30, -134, 52, 40, PAINT.cream[2], 3, 3);
    ctx.strokeStyle = PAINT.teal[0];
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-24, -124);
    ctx.lineTo(-6, -108);
    ctx.moveTo(-30, -108);
    ctx.lineTo(-8, -124);
    ctx.stroke();
    inkCircle(ctx, 26, -122, 12, PAINT.amber[0], 3);
  }
}

const PAINTERS = {
  tank: paintTank,
  fern: paintFern,
  jar: paintJar,
  books: paintBooks,
  kettle: paintKettle,
  mug: paintMug,
  bowl: paintBowl,
  cat: paintCat,
  lamp: paintLamp,
  wallClock: paintWallClock,
  frame: paintFrame,
  window: paintWindow,
  stool: paintStool,
  can: paintCan,
  radio: paintRadio,
  snail: paintSnail,
  hanger: paintHanger,
  bench: paintBench,
  card: paintCard,
  cabinet: paintCabinet,
  palm: paintPalm,
  table: paintTable,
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

/** Every kind a scene builder may ask for, so a change plan can tell what it may mutate. */
export const PROP_KINDS = Object.keys(PAINTERS);
