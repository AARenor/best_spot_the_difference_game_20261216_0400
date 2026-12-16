// The reef painter. One scene description (water, rock, sand, and a list of placed creatures) is
// painted twice: the second pass takes the same scene with the slips applied, so the two pictures
// differ only where a slip was set. Nothing here knows about time, score or input.
//
// The look is a flat survey plate: bright teal water, warm sand, and creatures in few, strong colours
// with a dark outline, so each one reads as a shape even at 360 pixels wide.

import { between, whole, pick } from './rng.js';

export const SCENE_W = 470;
export const SCENE_H = 344;

// The base size of a creature in pixels: the painters and the slips' click patches both use it, so a
// patch always covers the paint that changed.
export const BASE_SIZE = 72;

const CREATURES = [
  'fan',
  'kelpStrand',
  'tubes',
  'anemone',
  'shoal',
  'boulder',
  'urchin',
  'starfish',
  'shell',
  'brainCoral',
];

const COLS = 6;
const ROWS = 3;
const OUTLINE = 'rgba(8, 32, 36, 0.9)';

function hsl(hue, light, sat, alpha = 1) {
  return `hsla(${Math.round(((hue % 360) + 360) % 360)} ${sat}% ${light}% / ${alpha})`;
}

export function buildScene(site, rng) {
  const bg = { shafts: [], pebbles: [], weed: [], dunes: [], rocks: [] };
  for (let i = 0; i < 4; i += 1) {
    bg.shafts.push({ x: between(rng, -30, SCENE_W * 0.75), w: between(rng, 70, 140), a: between(rng, 0.1, 0.18) });
  }
  for (let i = 0; i < 40; i += 1) {
    bg.pebbles.push({
      x: between(rng, 6, SCENE_W - 6),
      y: between(rng, SCENE_H * 0.78, SCENE_H - 8),
      r: between(rng, 1.8, 5.2),
      light: between(rng, 34, 62),
    });
  }
  for (let i = 0; i < 14; i += 1) {
    bg.weed.push({
      x: between(rng, 8, SCENE_W - 8),
      y: between(rng, SCENE_H * 0.82, SCENE_H - 4),
      h: between(rng, 22, 54),
      lean: between(rng, -0.5, 0.5),
    });
  }
  for (let i = 0; i < 3; i += 1) {
    bg.dunes.push({ x: between(rng, 50, SCENE_W - 50), w: between(rng, 140, 280), light: between(rng, 78, 88) });
  }
  for (let i = 0; i < 3; i += 1) {
    bg.rocks.push({
      x: between(rng, 30, SCENE_W - 30),
      y: between(rng, SCENE_H * 0.6, SCENE_H * 0.84),
      r: between(rng, 26, 46),
      light: between(rng, 20, 28),
    });
  }

  // A jittered grid keeps every creature clear of its neighbours, so a slip is one shape changing.
  const cells = [];
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) cells.push([col, row]);
  }
  for (let i = cells.length - 1; i > 0; i -= 1) {
    const j = whole(rng, 0, i);
    const t = cells[i];
    cells[i] = cells[j];
    cells[j] = t;
  }

  const elements = [];
  const wanted = site.numeral === 'I' ? 12 : site.numeral === 'II' ? 15 : 17;
  const hues = [352, 18, 44, 190, 286];
  const pool = site.numeral === 'I' ? CREATURES.slice(0, 7) : CREATURES;
  for (let i = 0; i < wanted; i += 1) {
    const [col, row] = cells[i];
    // A site that can lose a fish always has a shoal to lose it from.
    const needsShoal = site.kinds.includes('count') && i < 2;
    const kind = needsShoal ? 'shoal' : pick(rng, pool);
    elements.push({
      id: i,
      kind,
      x: (col + 0.5) * (SCENE_W / COLS) + between(rng, -9, 9),
      y: 66 + row * 88 + between(rng, -9, 9),
      s: between(rng, 0.92, 1.26),
      hue: pick(rng, hues) + between(rng, -12, 12),
      flip: rng() < 0.5,
      phase: between(rng, 0, Math.PI * 2),
      count: kind === 'shoal' ? whole(rng, 3, 5) : 0,
      alive: true,
    });
  }
  return { bg, elements, site };
}

// ---- the creature painters: each is centred on (0, 0) and draws inside a box of about `size` ----

function paintFan(ctx, size, hue) {
  ctx.lineCap = 'round';
  for (let i = -5; i <= 5; i += 1) {
    const lean = i * 0.16;
    ctx.strokeStyle = hsl(hue, 64, 66);
    ctx.lineWidth = 5 - Math.abs(i) * 0.5;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.44);
    ctx.quadraticCurveTo(lean * size * 0.5, -size * 0.04, lean * size, -size * 0.46);
    ctx.stroke();
  }
  ctx.strokeStyle = hsl(hue, 30, 42);
  ctx.lineWidth = 1.6;
  for (let i = -4; i <= 4; i += 1) {
    const lean = i * 0.2;
    ctx.beginPath();
    ctx.moveTo(lean * size * 0.22, size * 0.2);
    ctx.lineTo(lean * size * 0.64, -size * 0.26);
    ctx.stroke();
  }
  ctx.fillStyle = hsl(hue, 26, 50);
  ctx.beginPath();
  ctx.ellipse(0, size * 0.46, size * 0.13, size * 0.07, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintKelp(ctx, size, hue) {
  ctx.lineCap = 'round';
  for (let b = -1; b <= 1; b += 1) {
    ctx.strokeStyle = hsl(hue + 40, 44, 48);
    ctx.lineWidth = 6 - Math.abs(b) * 2;
    ctx.beginPath();
    ctx.moveTo(b * size * 0.14, size * 0.48);
    ctx.bezierCurveTo(b * size * 0.34, size * 0.18, b * size * 0.02, -size * 0.1, b * size * 0.26, -size * 0.5);
    ctx.stroke();
    for (let k = 0; k < 3; k += 1) {
      ctx.fillStyle = hsl(hue + 56, 52, 52);
      ctx.beginPath();
      ctx.ellipse(b * size * 0.21, size * 0.3 - k * size * 0.27, size * 0.14, size * 0.055, b * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function paintTubes(ctx, size, hue) {
  for (let i = 0; i < 3; i += 1) {
    const x = (i - 1) * size * 0.25;
    const h = size * (0.64 - Math.abs(i - 1) * 0.1);
    const grad = ctx.createLinearGradient(x - size * 0.1, 0, x + size * 0.1, 0);
    grad.addColorStop(0, hsl(hue, 38, 48));
    grad.addColorStop(0.42, hsl(hue, 74, 66));
    grad.addColorStop(1, hsl(hue, 30, 40));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(x - size * 0.1, size * 0.46 - h, size * 0.2, h, size * 0.09);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = hsl(hue, 14, 28);
    ctx.beginPath();
    ctx.ellipse(x, size * 0.46 - h, size * 0.088, size * 0.034, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = hsl(hue, 88, 80);
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
}

function paintAnemone(ctx, size, hue) {
  ctx.fillStyle = hsl(hue, 34, 56);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(0, size * 0.36, size * 0.25, size * 0.14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.lineCap = 'round';
  for (let i = -8; i <= 8; i += 1) {
    const lean = i * 0.135;
    ctx.strokeStyle = i % 2 === 0 ? hsl(hue, 80, 74) : hsl(hue, 56, 58);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.32);
    ctx.quadraticCurveTo(lean * size * 0.36, size * 0.02, lean * size * 0.64, -size * 0.32 + Math.abs(i) * size * 0.015);
    ctx.stroke();
  }
}

// The shoal is a dense row of fish that fills its space: with one fish fewer the row closes up a
// little, so the whole shoal reads as changed and the slip can be marked anywhere on it.
function paintShoal(ctx, size, hue, count) {
  const n = Math.max(0, Math.min(5, count));
  const gap = size * 0.2;
  const spread = n > 1 ? gap * (n - 1) : 0;
  for (let i = 0; i < n; i += 1) {
    const x = -spread / 2 + i * gap;
    const y = Math.sin(i * 1.7) * size * 0.07;
    ctx.fillStyle = hsl(hue + 26, 84, 70);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(x, y, size * 0.21, size * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - size * 0.19, y);
    ctx.lineTo(x - size * 0.34, y - size * 0.11);
    ctx.lineTo(x - size * 0.34, y + size * 0.11);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#08221f';
    ctx.beginPath();
    ctx.arc(x + size * 0.1, y - size * 0.015, size * 0.028, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = hsl(hue + 26, 92, 88);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x - size * 0.12, y + size * 0.03);
    ctx.lineTo(x + size * 0.03, y + size * 0.03);
    ctx.stroke();
  }
}

function paintBoulder(ctx, size, hue) {
  const grad = ctx.createLinearGradient(-size * 0.4, -size * 0.4, size * 0.4, size * 0.4);
  grad.addColorStop(0, hsl(hue + 180, 24, 38));
  grad.addColorStop(1, hsl(hue + 200, 18, 18));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-size * 0.48, size * 0.38);
  ctx.quadraticCurveTo(-size * 0.54, -size * 0.16, -size * 0.12, -size * 0.42);
  ctx.quadraticCurveTo(size * 0.32, -size * 0.48, size * 0.48, -size * 0.04);
  ctx.quadraticCurveTo(size * 0.54, size * 0.36, size * 0.16, size * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(4, 20, 24, 0.85)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.strokeStyle = hsl(hue + 90, 46, 44);
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * size * 0.12, -size * 0.3);
    ctx.quadraticCurveTo(i * size * 0.17, -size * 0.45, i * size * 0.11, -size * 0.54);
    ctx.stroke();
  }
}

function paintUrchin(ctx, size, hue) {
  ctx.strokeStyle = hsl(hue + 180, 44, 20);
  ctx.lineCap = 'round';
  for (let i = 0; i < 22; i += 1) {
    const a = (i / 22) * Math.PI * 2;
    ctx.lineWidth = 2.8 - (i % 2) * 0.9;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * size * 0.1, Math.sin(a) * size * 0.1);
    ctx.lineTo(Math.cos(a) * size * 0.38, Math.sin(a) * size * 0.38);
    ctx.stroke();
  }
  ctx.fillStyle = hsl(hue, 30, 46);
  ctx.strokeStyle = hsl(hue, 70, 68);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function paintStarfish(ctx, size, hue) {
  ctx.fillStyle = hsl(hue, 78, 60);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? size * 0.44 : size * 0.2;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // A paler centre disc, so the body is a broad patch of paint and not five thin arms.
  ctx.fillStyle = hsl(hue, 88, 76);
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = hsl(hue, 60, 40, 0.7);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = hsl(hue, 96, 88);
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * size * 0.24, Math.sin(a) * size * 0.24, size * 0.03, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintShell(ctx, size, hue) {
  ctx.fillStyle = hsl(hue, 70, 68);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.34);
  ctx.arc(0, size * 0.34, size * 0.38, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = hsl(hue - 22, 54, 34);
  ctx.lineWidth = 1.8;
  for (let i = -3; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, size * 0.32);
    ctx.lineTo(i * size * 0.12, size * 0.32 - Math.sqrt(Math.max(0, 0.38 * 0.38 - (i * 0.12) ** 2)) * size);
    ctx.stroke();
  }
}

function paintBrainCoral(ctx, size, hue) {
  const grad = ctx.createRadialGradient(-size * 0.12, -size * 0.14, size * 0.02, 0, 0, size * 0.46);
  grad.addColorStop(0, hsl(hue, 74, 70));
  grad.addColorStop(1, hsl(hue, 46, 42));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.42, size * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.strokeStyle = hsl(hue - 16, 50, 30, 0.9);
  ctx.lineWidth = 1.8;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.ellipse(0, i * size * 0.1, size * 0.4, size * 0.062, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

const PAINTERS = {
  fan: paintFan,
  kelpStrand: paintKelp,
  tubes: paintTubes,
  anemone: paintAnemone,
  shoal: paintShoal,
  boulder: paintBoulder,
  urchin: paintUrchin,
  starfish: paintStarfish,
  shell: paintShell,
  brainCoral: paintBrainCoral,
};

// The water, the rock ledge and the sand: identical in both panels, drawn from the one description.
function paintBackground(ctx, bg, depthBand) {
  const water = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  water.addColorStop(0, depthBand === 'deep' ? '#1d7f96' : '#4fc4bb');
  water.addColorStop(0.5, depthBand === 'deep' ? '#15687c' : '#2ea79f');
  water.addColorStop(1, depthBand === 'deep' ? '#185a63' : '#227f7b');
  ctx.fillStyle = water;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);

  for (const shaft of bg.shafts) {
    const grad = ctx.createLinearGradient(shaft.x, 0, shaft.x + shaft.w, SCENE_H);
    grad.addColorStop(0, `rgba(224, 255, 246, ${shaft.a * 1.7})`);
    grad.addColorStop(0.6, `rgba(198, 252, 240, ${shaft.a * 0.6})`);
    grad.addColorStop(1, 'rgba(180, 245, 232, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(shaft.x, -10);
    ctx.lineTo(shaft.x + shaft.w, -10);
    ctx.lineTo(shaft.x + shaft.w * 1.8, SCENE_H);
    ctx.lineTo(shaft.x + shaft.w * 0.55, SCENE_H);
    ctx.closePath();
    ctx.fill();
  }

  // The rock ledge behind the reef: a dark band the creatures sit against.
  ctx.fillStyle = depthBand === 'deep' ? '#134c54' : '#22706a';
  ctx.beginPath();
  ctx.moveTo(0, SCENE_H * 0.66);
  ctx.bezierCurveTo(SCENE_W * 0.26, SCENE_H * 0.58, SCENE_W * 0.62, SCENE_H * 0.7, SCENE_W, SCENE_H * 0.6);
  ctx.lineTo(SCENE_W, SCENE_H);
  ctx.lineTo(0, SCENE_H);
  ctx.closePath();
  ctx.fill();

  for (const rock of bg.rocks) {
    ctx.fillStyle = `hsl(198 26% ${rock.light}%)`;
    ctx.beginPath();
    ctx.ellipse(rock.x, rock.y, rock.r * 1.5, rock.r * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // The sand floor, with its own pale light so the bottom of the panel glows.
  const floor = ctx.createLinearGradient(0, SCENE_H * 0.8, 0, SCENE_H);
  floor.addColorStop(0, 'rgba(226, 208, 166, 0.72)');
  floor.addColorStop(1, 'rgba(244, 228, 190, 0.96)');
  ctx.fillStyle = floor;
  ctx.beginPath();
  ctx.moveTo(0, SCENE_H * 0.86);
  ctx.bezierCurveTo(SCENE_W * 0.3, SCENE_H * 0.8, SCENE_W * 0.66, SCENE_H * 0.9, SCENE_W, SCENE_H * 0.83);
  ctx.lineTo(SCENE_W, SCENE_H);
  ctx.lineTo(0, SCENE_H);
  ctx.closePath();
  ctx.fill();

  for (const dune of bg.dunes) {
    ctx.fillStyle = `hsl(42 52% ${dune.light}% / 0.5)`;
    ctx.beginPath();
    ctx.ellipse(dune.x, SCENE_H * 0.93, dune.w * 0.5, SCENE_H * 0.055, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  for (const pebble of bg.pebbles) {
    ctx.fillStyle = `hsl(202 16% ${pebble.light}% / 0.8)`;
    ctx.beginPath();
    ctx.arc(pebble.x, pebble.y, pebble.r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(16, 78, 64, 0.9)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  for (const w of bg.weed) {
    ctx.beginPath();
    ctx.moveTo(w.x, w.y);
    ctx.quadraticCurveTo(w.x + w.lean * w.h, w.y - w.h * 0.6, w.x + w.lean * w.h * 1.7, w.y - w.h);
    ctx.stroke();
  }

  // A pale rim of light along the top of the water, so the panel has a top edge of its own.
  const rim = ctx.createLinearGradient(0, 0, 0, 64);
  rim.addColorStop(0, 'rgba(226, 255, 248, 0.62)');
  rim.addColorStop(1, 'rgba(226, 255, 248, 0)');
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, SCENE_W, 64);
}

export function paintScene(ctx, scene, elements, options) {
  const { depthBand } = options;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, SCENE_W, SCENE_H);
  ctx.clip();
  paintBackground(ctx, scene.bg, depthBand);

  for (const el of elements) {
    if (!el.alive) continue;
    const painter = PAINTERS[el.kind];
    if (!painter) continue;
    const size = BASE_SIZE * el.s;
    ctx.save();
    ctx.translate(el.x, el.y);
    ctx.rotate(Math.sin(el.phase) * 0.14);
    // A turn is a half turn, not a mirror: a coral fan upside down is a change every shape shows,
    // where a mirror of a left-right symmetric creature shows nothing at all.
    if (el.flip) ctx.rotate(Math.PI);
    if (el.kind === 'shoal') painter(ctx, size, el.hue, el.count);
    else painter(ctx, size, el.hue);
    ctx.restore();
  }
  ctx.restore();
}
