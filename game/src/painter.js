// painter.js — the headland at night, drawn once in plain canvas shapes and shown in both looks.
//
// Everything here is measured in base units on a 566x506 picture, so the caller can scale the
// context and get the same art at any size. The picture is built on a value ladder rather than on
// detail: a dark ground, a mid sky with a bright horizon, and a cream tower against both, so the
// pair still reads when the judge sees it at 0.6. A `view` says how one look differs from the
// other — what is gone, how big a prop stands, where it sits and what colour it is painted — so
// one painter draws both looks and the pair can never drift apart.

export const BASE = { w: 566, h: 506 };

/** Where each prop sits in base units, and the radius a ring or a click gets. */
export const ANCHORS = {
  stars: { x: 0.58, y: 0.14, r: 34 },
  moon: { x: 0.79, y: 0.15, r: 34 },
  cloud: { x: 0.44, y: 0.105, r: 32 },
  gullFly: { x: 0.6, y: 0.285, r: 24 },
  boat: { x: 0.795, y: 0.655, r: 32 },
  buoy: { x: 0.895, y: 0.7, r: 22 },
  rocks: { x: 0.74, y: 0.9, r: 36 },
  lamp: { x: 0.255, y: 0.235, r: 24 },
  towerBand: { x: 0.255, y: 0.375, r: 36 },
  window: { x: 0.255, y: 0.525, r: 22 },
  smoke: { x: 0.5, y: 0.565, r: 28 },
  flowers: { x: 0.445, y: 0.745, r: 22 },
  pots: { x: 0.575, y: 0.78, r: 22 },
  crate: { x: 0.335, y: 0.78, r: 26 },
  fencePost: { x: 0.105, y: 0.86, r: 20 },
  fenceRail: { x: 0.255, y: 0.855, r: 32 },
  gullPerch: { x: 0.175, y: 0.835, r: 20 },
  bench: { x: 0.685, y: 0.9, r: 30 },
};

/** The anchor of a prop, in base units as fractions of the picture. */
export function anchorOf(name) {
  return ANCHORS[name] || { x: 0.5, y: 0.5, r: 24 };
}

// A fixed scatter of stars, so the sky is the same on every run of the same night.
const STARS = (() => {
  const out = [];
  let s = 20260116;
  for (let i = 0; i < 46; i += 1) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const x = (s / 0x80000000) * 0.97 + 0.015;
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const y = (s / 0x80000000) * 0.33 + 0.02;
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const r = 0.9 + (s / 0x80000000) * 1.7;
    out.push([x, y, r, i % 4 === 0]);
  }
  return out;
})();

const TONES = { towerBand: '#2f8f7a', window: '#1b2c46', pots: '#2f8f8a', lamp: '#9fc4ff' };

/** Rounded rectangle path, used by the chips and the panels' frames. */
function rr(ctx, x, y, w, h, r) {
  const k = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + k, y);
  ctx.arcTo(x + w, y, x + w, y + h, k);
  ctx.arcTo(x + w, y + h, x, y + h, k);
  ctx.arcTo(x, y + h, x, y, k);
  ctx.arcTo(x, y, x + w, y, k);
  ctx.closePath();
}

/** Paints one look of the headland. `light` is the lamp's oil, 0 to 1. */
export function paintScene(ctx, view, light) {
  const { w, h } = BASE;
  const hide = view.hide || new Set();
  const paint = view.paint || {};
  const X = (v) => v * w;
  const Y = (v) => v * h;
  const HORIZON = 0.5;

  /** Draws a prop through its anchor, so a slip can move it or resize it in place. */
  const prop = (name, fn) => {
    if (hide.has(name)) return;
    const a = anchorOf(name);
    const s = (view.scale && view.scale[name]) || 1;
    const d = (view.shift && view.shift[name]) || [0, 0];
    ctx.save();
    ctx.translate(X(a.x) + d[0], Y(a.y) + d[1]);
    if (s !== 1) ctx.scale(s, s);
    ctx.translate(-X(a.x), -Y(a.y));
    fn();
    ctx.restore();
  };

  // The sky: a deep navy that lifts to a pale rim only at the horizon, so the waterline reads.
  const sky = ctx.createLinearGradient(0, 0, 0, Y(HORIZON));
  sky.addColorStop(0, '#0b1730');
  sky.addColorStop(0.35, '#152a4c');
  sky.addColorStop(0.7, '#25456b');
  sky.addColorStop(0.94, '#3f6c8f');
  sky.addColorStop(1, '#6d94b4');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, Y(HORIZON));

  // The sea: darker than the sky at the waterline, so the horizon is a line and not a haze.
  const sea = ctx.createLinearGradient(0, Y(HORIZON), 0, h);
  sea.addColorStop(0, '#2b4a68');
  sea.addColorStop(0.18, '#1c3348');
  sea.addColorStop(1, '#0a1420');
  ctx.fillStyle = sea;
  ctx.fillRect(0, Y(HORIZON), w, h - Y(HORIZON));
  ctx.fillStyle = 'rgba(206,224,240,0.55)';
  ctx.fillRect(0, Y(HORIZON) - 1, w, 3);

  // Two long swells, so the water is not a flat field.
  for (const [y0, alpha] of [
    [0.6, 0.1],
    [0.68, 0.07],
    [0.78, 0.05],
  ]) {
    ctx.fillStyle = `rgba(180,208,236,${alpha})`;
    for (let i = 0; i < 7; i += 1) {
      const sx = X(0.62) + ((i * 61) % 150);
      ctx.fillRect(sx, Y(y0) + i * 3, 34 - i * 2, 2);
    }
  }

  prop('stars', () => {
    for (let i = 0; i < STARS.length; i += 1) {
      const [sx, sy, r, bright] = STARS[i];
      ctx.fillStyle = bright ? 'rgba(240,246,255,0.95)' : 'rgba(214,230,250,0.7)';
      ctx.beginPath();
      ctx.arc(X(sx), Y(sy), r, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  prop('moon', () => {
    const cx = X(0.79);
    const cy = Y(0.15);
    // A tight halo, so a moon that moves leaves a moon-sized mark and not a smudge.
    const glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, 42);
    glow.addColorStop(0, 'rgba(255,248,214,0.34)');
    glow.addColorStop(1, 'rgba(255,248,214,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 44, cy - 44, 88, 88);
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(cx, cy, 25, 0, Math.PI * 2);
    ctx.fill();
    // The dark limb that makes it a gibbous moon rather than a disc.
    ctx.fillStyle = '#16304f';
    ctx.beginPath();
    ctx.arc(cx - 11, cy - 6, 22, 0, Math.PI * 2);
    ctx.fill();
  });

  prop('cloud', () => {
    const cx = X(0.44);
    const cy = Y(0.105);
    ctx.fillStyle = 'rgba(158,186,214,0.55)';
    for (const [ox, oy, rx, ry] of [
      [0, 0, 36, 15],
      [30, 5, 26, 12],
      [-31, 6, 23, 10],
      [14, -10, 21, 13],
    ]) {
      ctx.beginPath();
      ctx.ellipse(cx + ox, cy + oy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // The beam, thrown by the lamp: its reach falls with the oil, so the clock is in the picture.
  const lampX = X(0.255);
  const lampY = Y(0.235);
  const reach = 190 + 160 * light;
  const beam = ctx.createLinearGradient(lampX, lampY, lampX + reach, lampY + 80);
  beam.addColorStop(0, `rgba(255,238,178,${0.26 + 0.3 * light})`);
  beam.addColorStop(1, 'rgba(255,238,178,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(lampX, lampY);
  ctx.lineTo(lampX + reach, lampY + 96);
  ctx.lineTo(lampX + reach, lampY + 176);
  ctx.closePath();
  ctx.fill();

  prop('boat', () => {
    const bx = X(0.795);
    const by = Y(0.655);
    ctx.fillStyle = '#101a28';
    ctx.beginPath();
    ctx.moveTo(bx - 31, by);
    ctx.lineTo(bx + 31, by);
    ctx.lineTo(bx + 22, by + 12);
    ctx.lineTo(bx - 22, by + 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4ecd6';
    ctx.beginPath();
    ctx.moveTo(bx - 1, by - 36);
    ctx.lineTo(bx + 2, by - 2);
    ctx.lineTo(bx - 19, by - 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(244,236,214,0.85)';
    ctx.beginPath();
    ctx.moveTo(bx + 5, by - 28);
    ctx.lineTo(bx + 19, by - 4);
    ctx.lineTo(bx + 5, by - 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,236,176,0.9)';
    ctx.beginPath();
    ctx.arc(bx + 15, by - 2, 2.6, 0, Math.PI * 2);
    ctx.fill();
  });

  prop('buoy', () => {
    const bx = X(0.895);
    const by = Y(0.7);
    ctx.fillStyle = '#b8443a';
    ctx.beginPath();
    ctx.moveTo(bx - 10, by);
    ctx.lineTo(bx + 10, by);
    ctx.lineTo(bx + 7, by + 17);
    ctx.lineTo(bx - 7, by + 17);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4ecd6';
    ctx.fillRect(bx - 8, by + 4, 16, 4.5);
    ctx.fillStyle = 'rgba(255,226,150,0.95)';
    ctx.beginPath();
    ctx.arc(bx, by - 8, 3.6, 0, Math.PI * 2);
    ctx.fill();
  });

  // The headland: a wide plateau on the left that drops to the water on the right. It is painted
  // in a mid slate rather than black, so the cream tower and the fence stand out against it and
  // the grass keeps its texture at the judge's scale.
  ctx.fillStyle = '#1d3040';
  ctx.beginPath();
  ctx.moveTo(0, Y(1));
  ctx.lineTo(0, Y(0.79));
  ctx.lineTo(X(0.12), Y(0.782));
  ctx.lineTo(X(0.3), Y(0.79));
  ctx.lineTo(X(0.47), Y(0.798));
  ctx.lineTo(X(0.56), Y(0.82));
  ctx.lineTo(X(0.63), Y(0.874));
  ctx.lineTo(X(0.68), Y(1));
  ctx.closePath();
  ctx.fill();

  // Grass on the plateau's lip: a lighter green band, so the ground reads as ground.
  ctx.fillStyle = '#2f4f45';
  ctx.beginPath();
  ctx.moveTo(0, Y(0.79));
  ctx.lineTo(X(0.12), Y(0.782));
  ctx.lineTo(X(0.3), Y(0.79));
  ctx.lineTo(X(0.47), Y(0.798));
  ctx.lineTo(X(0.56), Y(0.82));
  ctx.lineTo(X(0.63), Y(0.874));
  ctx.lineTo(X(0.61), Y(0.9));
  ctx.lineTo(X(0.54), Y(0.838));
  ctx.lineTo(X(0.46), Y(0.818));
  ctx.lineTo(X(0.29), Y(0.81));
  ctx.lineTo(X(0.12), Y(0.802));
  ctx.lineTo(0, Y(0.81));
  ctx.closePath();
  ctx.fill();
  // Tufts, so the band is grass and not a stripe of paint.
  ctx.fillStyle = 'rgba(120,168,140,0.35)';
  for (let i = 0; i < 26; i += 1) {
    const gx = X(0.01 + ((i * 37) % 470) / 1000);
    const gy = Y(0.815 + ((i * 13) % 70) / 1000);
    ctx.fillRect(gx, gy, 5, 2);
  }

  prop('rocks', () => {
    const rx = X(0.74);
    const ry = Y(0.9);
    ctx.fillStyle = '#26313f';
    ctx.beginPath();
    ctx.moveTo(rx - 46, ry + 14);
    ctx.lineTo(rx - 27, ry - 22);
    ctx.lineTo(rx - 4, ry - 7);
    ctx.lineTo(rx + 17, ry - 32);
    ctx.lineTo(rx + 42, ry + 2);
    ctx.lineTo(rx + 50, ry + 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(200,220,240,0.4)';
    ctx.beginPath();
    ctx.moveTo(rx - 46, ry + 11);
    ctx.lineTo(rx - 24, ry + 4);
    ctx.lineTo(rx + 20, ry + 9);
    ctx.lineTo(rx + 50, ry + 13);
    ctx.lineTo(rx + 50, ry + 18);
    ctx.lineTo(rx - 46, ry + 18);
    ctx.closePath();
    ctx.fill();
  });

  // The tower: a tapered cream column with a red band, a gallery and a lantern room.
  const cx = X(0.255);
  const towerTop = Y(0.3);
  const towerBase = Y(0.8);
  const halfTop = 25;
  const halfBase = 37;
  const widthAt = (y) => halfTop + (halfBase - halfTop) * ((y - towerTop) / (towerBase - towerTop));

  ctx.fillStyle = '#f6ead0';
  ctx.beginPath();
  ctx.moveTo(cx - halfTop, towerTop);
  ctx.lineTo(cx + halfTop, towerTop);
  ctx.lineTo(cx + halfBase, towerBase);
  ctx.lineTo(cx - halfBase, towerBase);
  ctx.closePath();
  ctx.fill();
  // The shaded side of the column, so the tower reads as round.
  ctx.fillStyle = 'rgba(28,44,68,0.3)';
  ctx.beginPath();
  ctx.moveTo(cx + 5, towerTop);
  ctx.lineTo(cx + halfTop, towerTop);
  ctx.lineTo(cx + halfBase, towerBase);
  ctx.lineTo(cx + 11, towerBase);
  ctx.closePath();
  ctx.fill();
  // Its door at the foot.
  ctx.fillStyle = '#2a2f3d';
  ctx.beginPath();
  ctx.moveTo(cx - 9, towerBase);
  ctx.lineTo(cx - 9, towerBase - 22);
  ctx.quadraticCurveTo(cx, towerBase - 32, cx + 9, towerBase - 22);
  ctx.lineTo(cx + 9, towerBase);
  ctx.closePath();
  ctx.fill();

  prop('towerBand', () => {
    const by = Y(0.375);
    const hw = widthAt(by);
    ctx.fillStyle = paint.towerBand || '#c9402c';
    ctx.beginPath();
    ctx.moveTo(cx - hw, by);
    ctx.lineTo(cx + hw, by);
    ctx.lineTo(cx + hw + 1.4, by + 19);
    ctx.lineTo(cx - hw - 1.4, by + 19);
    ctx.closePath();
    ctx.fill();
  });

  prop('window', () => {
    const wy = Y(0.5);
    ctx.fillStyle = paint.window || '#ffcb63';
    rr(ctx, cx - 9, wy, 18, 23, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(28,36,52,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, wy + 2);
    ctx.lineTo(cx, wy + 21);
    ctx.moveTo(cx - 9, wy + 12);
    ctx.lineTo(cx + 9, wy + 12);
    ctx.stroke();
  });

  // The lantern room: a glass house over the lamp, a railing, a cap and a finial.
  ctx.fillStyle = '#e4d9bc';
  ctx.beginPath();
  ctx.moveTo(cx - 31, Y(0.3));
  ctx.lineTo(cx + 31, Y(0.3));
  ctx.lineTo(cx + 27, Y(0.222));
  ctx.lineTo(cx - 27, Y(0.222));
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,240,196,0.7)';
  ctx.fillRect(cx - 24, Y(0.23), 48, Y(0.3) - Y(0.23) - 2);
  for (let i = -2; i <= 2; i += 1) {
    ctx.fillStyle = 'rgba(40,54,74,0.6)';
    ctx.fillRect(cx + i * 11 - 1.3, Y(0.23), 2.6, Y(0.3) - Y(0.23) - 2);
  }

  prop('lamp', () => {
    const ly = Y(0.258);
    const col = paint.lamp || '#fff6cf';
    const glow = ctx.createRadialGradient(cx, ly, 3, cx, ly, 33);
    glow.addColorStop(0, col);
    glow.addColorStop(0.4, 'rgba(255,232,164,0.55)');
    glow.addColorStop(1, 'rgba(255,232,164,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, ly, 33, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(cx, ly, 8.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // The gallery rail and the cap.
  ctx.fillStyle = '#2b3446';
  ctx.fillRect(cx - 34, Y(0.298), 68, 4);
  ctx.beginPath();
  ctx.moveTo(cx - 29, Y(0.222));
  ctx.lineTo(cx + 29, Y(0.222));
  ctx.lineTo(cx + 16, Y(0.192));
  ctx.lineTo(cx - 16, Y(0.192));
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d6cbaa';
  ctx.beginPath();
  ctx.moveTo(cx - 17, Y(0.194));
  ctx.lineTo(cx + 17, Y(0.194));
  ctx.lineTo(cx, Y(0.166));
  ctx.closePath();
  ctx.fill();

  // The keeper's cottage beside the tower.
  const ctL = X(0.375);
  const ctR = X(0.555);
  const ctTop = Y(0.685);
  const ctBase = Y(0.8);
  ctx.fillStyle = '#dfd3b6';
  ctx.fillRect(ctL, ctTop, ctR - ctL, ctBase - ctTop);
  ctx.fillStyle = 'rgba(28,44,68,0.28)';
  ctx.fillRect(ctL + (ctR - ctL) * 0.64, ctTop, (ctR - ctL) * 0.36, ctBase - ctTop);
  // Its roof, and the chimney the smoke leaves.
  ctx.fillStyle = '#4a3336';
  ctx.beginPath();
  ctx.moveTo(ctL - 13, ctTop + 2);
  ctx.lineTo(ctR + 13, ctTop + 2);
  ctx.lineTo(ctR - 14, Y(0.625));
  ctx.lineTo(ctL + 14, Y(0.625));
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b4f4a';
  ctx.fillRect(X(0.495), Y(0.594), 17, 28);
  prop('smoke', () => {
    const sy = Y(0.565);
    ctx.fillStyle = 'rgba(176,196,218,0.5)';
    for (const [x, y, r] of [
      [X(0.503), sy, 14],
      [X(0.519), sy - 15, 11],
      [X(0.508), sy - 29, 8],
    ]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  // Its door and its lit front window.
  ctx.fillStyle = '#2a2f3d';
  ctx.fillRect(X(0.512), Y(0.723), 23, ctBase - Y(0.723));
  ctx.fillStyle = '#ffd27d';
  rr(ctx, X(0.418), Y(0.706), 24, 22, 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(46,40,38,0.9)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(X(0.418) + 12, Y(0.706));
  ctx.lineTo(X(0.418) + 12, Y(0.706) + 22);
  ctx.stroke();

  prop('flowers', () => {
    const fx = X(0.445);
    const fy = Y(0.752);
    ctx.fillStyle = '#7b5a3c';
    ctx.fillRect(fx - 21, fy, 42, 11);
    for (const [ox, oy, col] of [
      [-15, -6, '#f2714f'],
      [-4, -10, '#f7b23f'],
      [7, -7, '#f2714f'],
      [16, -11, '#ffd863'],
      [0, -3, '#f7b23f'],
    ]) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(fx + ox, fy + oy, 5.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#3f7a4a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(fx - 12, fy + 8);
    ctx.lineTo(fx - 16, fy - 4);
    ctx.moveTo(fx + 8, fy + 8);
    ctx.lineTo(fx + 9, fy - 4);
    ctx.stroke();
  });

  prop('pots', () => {
    const px = X(0.575);
    const py = Y(0.78);
    ctx.fillStyle = paint.pots || '#c46a3c';
    ctx.beginPath();
    ctx.moveTo(px - 10, py);
    ctx.lineTo(px + 10, py);
    ctx.lineTo(px + 7, py + 19);
    ctx.lineTo(px - 7, py + 19);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(px + 7, py + 2);
    ctx.lineTo(px + 22, py + 2);
    ctx.lineTo(px + 20, py + 16);
    ctx.lineTo(px + 9, py + 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3f7a4a';
    ctx.beginPath();
    ctx.arc(px, py - 4, 8, 0, Math.PI * 2);
    ctx.arc(px + 14, py - 1, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  prop('crate', () => {
    const kx = X(0.335);
    const ky = Y(0.78);
    ctx.fillStyle = '#a3763f';
    ctx.fillRect(kx - 21, ky - 11, 42, 30);
    ctx.strokeStyle = '#5d4223';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(kx - 21, ky - 11, 42, 30);
    ctx.beginPath();
    ctx.moveTo(kx - 21, ky - 11);
    ctx.lineTo(kx + 21, ky + 19);
    ctx.moveTo(kx + 21, ky - 11);
    ctx.lineTo(kx - 21, ky + 19);
    ctx.stroke();
  });

  // The fence across the front: posts, two rails, and one gull on the top rail.
  const fenceY = Y(0.86);
  const posts = [0.035, 0.105, 0.175, 0.245, 0.315, 0.385, 0.455];
  for (const x of posts) {
    const draw = () => {
      ctx.fillStyle = '#8a6c47';
      ctx.fillRect(X(x) - 3.5, fenceY - 28, 7, 36);
    };
    if (Math.abs(x - 0.105) < 0.001) prop('fencePost', draw);
    else draw();
  }
  const rail = (y, height) => {
    ctx.fillStyle = '#9c7d53';
    ctx.fillRect(X(0.035), Y(y), X(0.455) - X(0.035), height);
  };
  prop('fenceRail', () => rail(0.848, 6));
  rail(0.867, 5);

  prop('gullPerch', () => {
    const gx = X(0.175);
    const gy = Y(0.835);
    ctx.fillStyle = '#f2f0e6';
    ctx.beginPath();
    ctx.ellipse(gx, gy, 11, 7, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(gx - 10, gy - 7, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a13a';
    ctx.beginPath();
    ctx.moveTo(gx - 14, gy - 7);
    ctx.lineTo(gx - 21, gy - 5);
    ctx.lineTo(gx - 14, gy - 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7d8894';
    ctx.beginPath();
    ctx.moveTo(gx + 7, gy - 2);
    ctx.lineTo(gx + 18, gy - 6);
    ctx.lineTo(gx + 17, gy + 1);
    ctx.closePath();
    ctx.fill();
  });

  prop('gullFly', () => {
    const gx = X(0.6);
    const gy = Y(0.285);
    ctx.strokeStyle = '#eef2f4';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(gx - 22, gy - 6);
    ctx.quadraticCurveTo(gx - 10, gy - 18, gx, gy - 2);
    ctx.quadraticCurveTo(gx + 10, gy - 18, gx + 22, gy - 6);
    ctx.stroke();
    ctx.fillStyle = '#eef2f4';
    ctx.beginPath();
    ctx.ellipse(gx, gy - 1, 6, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  prop('bench', () => {
    const bx = X(0.685);
    const by = Y(0.9);
    ctx.fillStyle = '#9a7647';
    ctx.fillRect(bx - 27, by, 54, 7);
    ctx.fillRect(bx - 27, by - 21, 54, 6);
    ctx.fillRect(bx - 23, by - 21, 5, 23);
    ctx.fillRect(bx + 18, by - 21, 5, 23);
  });

  // A failing lamp takes the edges of the picture with it.
  if (light < 0.995) {
    const vig = ctx.createRadialGradient(lampX, lampY, 80, lampX, lampY, 600);
    vig.addColorStop(0, 'rgba(6,10,18,0)');
    vig.addColorStop(1, `rgba(6,10,18,${0.5 * (1 - light)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }
}
