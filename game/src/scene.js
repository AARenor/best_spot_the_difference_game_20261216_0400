// The harbour, painted flat: a postcard of the same quay at dusk, drawn wholly from code into a
// 600x560 panel. paintHarbour(ctx, changed) paints the print; `changed` is the set of slip ids the
// right-hand plate has been altered on, so the two panels are one painting with a few things moved.
//
// The scene is read from the back forward: sky bands and stars, the far shore (warehouse, house,
// clock tower, lighthouse), the water with two boats and buoys, then the quay in front of us with
// the stall, the lamp, the cat and the freight.
import { GLOW, INK, LAMP, PAPER, STONE, WOOD, box, disc, line, poly, shape, text } from './theme.js';

export const PANEL_W = 600;
export const PANEL_H = 560;

/** Whether a slip id is one of the changes this plate carries. */
function has(changed, id) {
  return changed !== null && changed.has(id);
}

function paintSky(ctx, sky) {
  for (let i = 0; i < sky.length; i += 1) {
    ctx.fillStyle = sky[i];
    ctx.fillRect(0, i * 25, PANEL_W, 26);
  }
  // A warm band of last light right above the far shore, so the horizon reads at a glance.
  ctx.fillStyle = 'rgba(246, 178, 63, 0.35)';
  ctx.fillRect(0, 138, PANEL_W, 14);
  // The sun's own afterglow sitting on the horizon line: the brightest strip in the print.
  ctx.fillStyle = 'rgba(255, 226, 140, 0.55)';
  ctx.fillRect(0, 148, PANEL_W, 6);
}

function paintStars(ctx, changed) {
  const stars = [[120, 28, 7], [210, 52, 6], [330, 34, 8], [88, 62, 5.5], [296, 88, 6.5], [392, 26, 5.5], [30, 44, 6]];
  for (const [x, y, r] of stars) {
    if (has(changed, 'star-gone') && x === 330) continue;
    // Four-point sparkles, big enough that one going out is a fair thing to spot.
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + r * 0.22, y - r * 0.22, x + r, y);
    ctx.quadraticCurveTo(x + r * 0.22, y + r * 0.22, x, y + r);
    ctx.quadraticCurveTo(x - r * 0.22, y + r * 0.22, x - r, y);
    ctx.quadraticCurveTo(x - r * 0.22, y - r * 0.22, x, y - r);
    ctx.closePath();
    ctx.fillStyle = PAPER;
    ctx.fill();
  }
  // The moon, low and full over the water, with a thin ring of haze round it on some plates.
  if (!has(changed, 'moon-ring')) disc(ctx, 455, 58, 33, 'rgba(255, 244, 208, 0.32)', null, 0);
  disc(ctx, 455, 58, 22, '#fff4d0', INK, 2);
  disc(ctx, 448, 52, 4, '#e8dbb2', null, 0);
  disc(ctx, 462, 66, 3, '#e8dbb2', null, 0);
}

function paintGulls(ctx, changed) {
  const turned = has(changed, 'gull-turn');
  // Two gulls over the water, in cream so they read against every plate's sky; the near one beats
  // its wings down on the second print, so its V inverts and the change reads at a glance instead
  // of hiding in a symmetric arc. A third, larger bird crosses low on the last plate.
  const gulls = [[200, 70, turned ? 1 : -1, 1], [238, 86, -1, 1]];
  if (has(changed, 'gull-count')) gulls.push([300, 42, 1, 1.7]);
  for (const [x, y, lift, size] of gulls) {
    const span = 15 * size;
    ctx.beginPath();
    ctx.moveTo(x - span, y + lift * 6 * size);
    ctx.quadraticCurveTo(x - span / 2, y + lift * -2 * size, x, y);
    ctx.quadraticCurveTo(x + span / 2, y + lift * -2 * size, x + span, y + lift * 6 * size);
    ctx.lineWidth = 5 * size;
    ctx.strokeStyle = '#2a1c3d';
    ctx.stroke();
    ctx.lineWidth = 2.6 * size;
    ctx.strokeStyle = '#f2ead6';
    ctx.stroke();
  }
}

function paintCloud(ctx, changed) {
  // A long low cloud bank over the left of the sky, there or not.
  if (has(changed, 'cloud-band')) return;
  ctx.save();
  ctx.fillStyle = 'rgba(247, 236, 214, 0.46)';
  ctx.beginPath();
  ctx.moveTo(62, 128);
  ctx.quadraticCurveTo(96, 100, 132, 120);
  ctx.quadraticCurveTo(166, 96, 196, 122);
  ctx.quadraticCurveTo(176, 140, 132, 138);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(247, 236, 214, 0.3)';
  ctx.beginPath();
  ctx.moveTo(108, 150);
  ctx.quadraticCurveTo(146, 134, 184, 148);
  ctx.quadraticCurveTo(148, 160, 108, 150);
  ctx.fill();
  ctx.restore();
}

function paintHills(ctx) {
  poly(ctx, [[0, 152], [0, 116], [62, 96], [128, 122], [186, 100], [244, 126], [300, 152]], '#3d2a63', null, 0);
  poly(ctx, [[300, 152], [360, 132], [420, 148], [470, 140], [520, 152]], '#33224f', null, 0);
}

function paintVillage(ctx, changed) {
  // The warehouse: gable roof, a chimney with smoke, two lit windows and a loading door.
  box(ctx, 12, 140, 138, 66, STONE[0], INK, 2.5);
  poly(ctx, [[8, 140], [81, 106], [154, 140]], STONE[3], INK, 2.5);
  box(ctx, 26, 96, 14, 46, WOOD[3], INK, 2.5);
  if (!has(changed, 'chimney-smoke')) {
    ctx.beginPath();
    ctx.moveTo(33, 94);
    ctx.bezierCurveTo(20, 80, 52, 74, 36, 58);
    ctx.lineWidth = 7;
    ctx.strokeStyle = 'rgba(247, 236, 214, 0.5)';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  box(ctx, 34, 158, 22, 26, LAMP, INK, 2);
  box(ctx, 104, 158, 22, 26, LAMP, INK, 2);
  box(ctx, 64, 172, 26, 34, has(changed, 'door-open') ? '#e2a45c' : WOOD[0], INK, 2.5);
  line(ctx, 12, 148, 150, 148, STONE[3], 3);

  // The house next door, with one upper window that a neighbour has put out.
  box(ctx, 158, 150, 72, 56, STONE[2], INK, 2.5);
  box(ctx, 154, 138, 80, 14, STONE[3], INK, 2.5);
  box(ctx, 170, 160, 20, 24, has(changed, 'house-window') ? '#3a2364' : LAMP, INK, 2);
  box(ctx, 198, 160, 20, 24, LAMP, INK, 2);
  box(ctx, 180, 186, 24, 20, WOOD[3], INK, 2);

  // The clock tower: the harbour's one piece of civic pride.
  box(ctx, 238, 100, 56, 106, WOOD[1], INK, 2.5);
  poly(ctx, [[232, 100], [266, 74], [300, 100]], '#5e2a6e', INK, 2.5);
  line(ctx, 266, 74, 266, 64, INK, 3);
  disc(ctx, 266, 142, 24, '#fdf6e3', INK, 3.4);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, 266 + Math.cos(a) * 18, 142 + Math.sin(a) * 18, 266 + Math.cos(a) * 21, 142 + Math.sin(a) * 21, INK, 1.6);
  }
  line(ctx, 266, 142, 266, 134, INK, 4);
  const minute = has(changed, 'clock-hand') ? -0.95 : 0;
  line(ctx, 266, 142, 266 + Math.sin(minute) * 19, 142 - Math.cos(minute) * 19, '#b8353a', 4.6);
  disc(ctx, 266, 142, 3.4, INK, null, 0);
  box(ctx, 256, 176, 20, 30, WOOD[3], INK, 2);

  // A third house, red-roofed, then the mole the lighthouse stands on.
  box(ctx, 300, 152, 74, 54, '#cf8b52', INK, 2.5);
  poly(ctx, [[296, 152], [337, 124], [378, 152]], '#8c4526', INK, 2.5);
  box(ctx, 312, 162, 20, 22, LAMP, INK, 2);
  box(ctx, 344, 162, 20, 22, '#3a2364', INK, 2);
  box(ctx, 330, 186, 22, 20, WOOD[3], INK, 2);

  box(ctx, 388, 190, 212, 16, STONE[3], INK, 2.5);
  for (let x = 396; x < 596; x += 24) line(ctx, x, 190, x, 206, STONE[1], 2);
  disc(ctx, 402, 184, 3, LAMP, null, 0);
  disc(ctx, 470, 184, 3, LAMP, null, 0);

  // The lighthouse, its lamp room either awake or put out.
  poly(ctx, [[478, 208], [494, 190], [520, 186], [552, 192], [564, 208]], WOOD[3], INK, 2.5);
  poly(ctx, [[500, 196], [514, 104], [538, 104], [552, 196]], PAPER, INK, 2.5);
  poly(ctx, [[508, 154], [543, 154], [545, 168], [506, 168]], '#e8443f', INK, 1.6);
  poly(ctx, [[512, 126], [540, 126], [542, 138], [510, 138]], '#e8443f', INK, 1.6);
  box(ctx, 508, 96, 36, 9, INK, null, 0);
  const lit = !has(changed, 'lighthouse-lamp');
  box(ctx, 514, 74, 24, 23, lit ? LAMP : '#2b2050', INK, 2.5);
  poly(ctx, [[510, 74], [526, 58], [542, 74]], '#b8353a', INK, 2.5);
  if (lit) {
    const glow = ctx.createRadialGradient(526, 86, 4, 526, 86, 70);
    glow.addColorStop(0, GLOW);
    glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(450, 10, 160, 160);
  }
}

function paintWater(ctx, changed, sea) {
  for (let i = 0; i < sea.length; i += 1) {
    ctx.fillStyle = sea[i];
    ctx.fillRect(0, 205 + i * 25, PANEL_W, 26);
  }
  // Wave ticks, laid out by hand so they never look like noise.
  ctx.strokeStyle = 'rgba(247, 236, 214, 0.35)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  const ticks = [[40, 224], [150, 232], [260, 220], [360, 228], [470, 222], [540, 234], [90, 250], [210, 258], [310, 252], [420, 262], [520, 258], [60, 286], [180, 296], [300, 288], [440, 292], [560, 300], [120, 316], [260, 322], [400, 318], [520, 324]];
  for (const [x, y] of ticks) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 18, y);
    ctx.stroke();
  }
  // The moon's broken path on the water.
  ctx.fillStyle = 'rgba(255, 244, 208, 0.5)';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(444 + (i % 2) * 8, 214 + i * 22, 20 - i * 2, 5);

  // The far boat under full sail; on the changed plate the cloth is furled down to a bundle.
  poly(ctx, [[96, 258], [178, 258], [166, 274], [108, 274]], WOOD[3], INK, 2.5);
  line(ctx, 137, 258, 137, 196, INK, 3.4);
  if (has(changed, 'sail-furl')) {
    poly(ctx, [[140, 202], [168, 246], [140, 252]], '#f7ecd6', INK, 2.5);
  } else {
    poly(ctx, [[140, 200], [178, 254], [140, 254]], PAPER, INK, 2.5);
  }
  line(ctx, 137, 196, 168, 200, INK, 2);

  // The near rowboat, one oar or two.
  poly(ctx, [[248, 284], [336, 284], [322, 300], [262, 300]], '#a24f2b', INK, 2.5);
  line(ctx, 258, 292, 236, 310, '#d9b98a', 5);
  if (!has(changed, 'oar-out')) {
    line(ctx, 330, 290, 356, 314, '#d9b98a', 5);
    poly(ctx, [[356, 314], [364, 318], [360, 322], [352, 318]], '#cfc7b2', INK, 1.6);
  }

  // Buoys: the far one has drifted on the tide.
  disc(ctx, 402, 240, 8, '#e8443f', INK, 2);
  poly(ctx, [[398, 233], [406, 233], [402, 226]], '#f2a72e', INK, 2);
  const drift = has(changed, 'buoy-drift') ? 26 : 0;
  disc(ctx, 64 + drift, 304, 9, '#22a08c', INK, 2);
  poly(ctx, [[58 + drift, 296], [70 + drift, 296], [64 + drift, 288]], LAMP, INK, 2);
}

function paintQuay(ctx, changed) {
  // The stone edge, then the planked deck in front of it.
  ctx.fillStyle = STONE[0];
  ctx.fillRect(0, 330, PANEL_W, 40);
  ctx.strokeStyle = STONE[3];
  ctx.lineWidth = 2.5;
  for (let x = 0; x < PANEL_W; x += 46) line(ctx, x, 330, x, 370, STONE[3], 2.5);
  line(ctx, 0, 348, PANEL_W, 348, STONE[3], 2);
  ctx.fillStyle = STONE[2];
  ctx.fillRect(0, 330, PANEL_W, 7);

  ctx.fillStyle = WOOD[1];
  ctx.fillRect(0, 370, PANEL_W, PANEL_H - 370);
  ctx.strokeStyle = WOOD[0];
  ctx.lineWidth = 2.5;
  for (let y = 398; y < PANEL_H; y += 42) line(ctx, 0, y, PANEL_W, y, WOOD[0], 2.5);
  ctx.strokeStyle = 'rgba(107, 54, 32, 0.45)';
  for (let i = 0; i < 14; i += 1) {
    const x = (i * 97) % PANEL_W;
    const y = 400 + ((i * 61) % 150);
    line(ctx, x, y, x + 22, y, 'rgba(107, 54, 32, 0.4)', 2);
  }

  // Mooring bollard on the left, its rope still over the edge on most nights.
  box(ctx, 22, 342, 34, 46, '#33224f', INK, 2.5);
  box(ctx, 16, 334, 46, 12, '#33224f', INK, 2.5);
  if (!has(changed, 'bollard-rope')) {
    ctx.beginPath();
    ctx.moveTo(39, 380);
    ctx.quadraticCurveTo(16, 402, 6, 430);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#d9b98a';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(24, 384);
    ctx.quadraticCurveTo(34, 392, 44, 384);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#c6a271';
    ctx.stroke();
  }
}

function paintStall(ctx, changed) {
  // The fish stall: two posts, a striped awning, a counter with crates and jars, pennants on the hem.
  box(ctx, 96, 396, 10, 90, WOOD[0], INK, 2.5);
  box(ctx, 242, 396, 10, 90, WOOD[0], INK, 2.5);
  poly(ctx, [[84, 396], [100, 330], [252, 330], [264, 396]], '#f7ecd6', INK, 2.5);
  const stripes = ['#e8443f', '#f2a72e', '#22a08c', '#f7d34a', '#3f6bc4', '#e0559a'];
  for (let i = 0; i < 6; i += 1) {
    const t0 = i / 6;
    const t1 = (i + 1) / 6;
    const topX = 100 + 152 * t0;
    const topY = 330;
    const botX = 84 + 180 * t0;
    poly(ctx, [[topX, topY], [100 + 152 * t1, topY], [84 + 180 * t1, 396], [botX, 396]], stripes[i], INK, 1.6);
  }
  box(ctx, 88, 486, 180, 16, WOOD[0], INK, 2.5);
  // Fish laid out on the counter in rows: the stall's whole reason for being.
  for (let i = 0; i < 4; i += 1) {
    const x = 100 + i * 42;
    shape(ctx, (c) => {
      c.moveTo(x, 476);
      c.quadraticCurveTo(x + 16, 462, x + 32, 476);
      c.quadraticCurveTo(x + 16, 484, x, 476);
    }, '#bcd7e0', INK, 2);
    disc(ctx, x + 6, 474, 1.6, INK, null, 0);
  }
  // Jars of bait behind the fish.
  box(ctx, 108, 452, 22, 34, 'rgba(247, 236, 214, 0.75)', INK, 2);
  box(ctx, 136, 458, 18, 28, 'rgba(247, 236, 214, 0.75)', INK, 2);
  box(ctx, 216, 456, 30, 30, WOOD[2], INK, 2);
  // Pennants on the awning hem, one of them re-cut in another cloth.
  const pennants = ['#f7d34a', '#3f6bc4', '#22a08c', '#e0559a', '#f7d34a', '#3f6bc4', '#22a08c'];
  for (let i = 0; i < 7; i += 1) {
    const x = 100 + i * 24;
    const colour = has(changed, 'pennant') && i === 3 ? '#f7d34a' : pennants[i];
    poly(ctx, [[x, 396], [x + 20, 396], [x + 10, 414]], colour, INK, 1.6);
  }
}

function paintNet(ctx, changed) {
  // A fishing net hung across the stall's open front, with fat cork floats along its hem, one of
  // which has been swapped for a float of another colour.
  const left = 152;
  const right = 214;
  const top = 414;
  const bottom = 450;
  ctx.save();
  for (let x = left; x <= right; x += 10) line(ctx, x, top, x + 6, bottom, 'rgba(247, 236, 214, 0.5)', 2);
  for (let y = top; y <= bottom; y += 9) line(ctx, left, y, right, y + 4, 'rgba(247, 236, 214, 0.5)', 2);
  line(ctx, left - 4, top, right + 4, top, '#d9b98a', 3.4);
  const floats = [[left + 2, '#f2a72e'], [left + 22, '#e8443f'], [left + 42, '#f2a72e'], [left + 60, '#e8443f']];
  floats.forEach(([x, colour], i) => {
    const swapped = has(changed, 'net-float') && i === 1;
    // A cork float: a fat lozenge with a groove, 26 px wide, so its colour is unmistakable.
    shape(ctx, (c) => {
      c.moveTo(x - 13, bottom + 10);
      c.quadraticCurveTo(x - 13, bottom - 4, x, bottom - 4);
      c.quadraticCurveTo(x + 13, bottom - 4, x + 13, bottom + 10);
      c.quadraticCurveTo(x + 13, bottom + 24, x, bottom + 24);
      c.quadraticCurveTo(x - 13, bottom + 24, x - 13, bottom + 10);
    }, swapped ? '#22a08c' : colour, INK, 2.2);
    line(ctx, x - 11, bottom + 10, x + 11, bottom + 10, 'rgba(27,16,38,0.45)', 2);
  });
  ctx.restore();
}

function paintFreight(ctx, changed) {
  // A crate on the deck, its side either three slats or two.
  box(ctx, 272, 400, 74, 74, WOOD[2], INK, 3);
  const slats = has(changed, 'crate-slat') ? [414] : [414, 442];
  for (const y of slats) box(ctx, 276, y, 66, 14, WOOD[0], INK, 2);
  poly(ctx, [[272, 400], [309, 386], [346, 400]], WOOD[1], INK, 3);
  // A second crate, turned, and a barrel beside it.
  box(ctx, 250, 440, 52, 56, WOOD[1], INK, 3);
  line(ctx, 250, 468, 302, 468, WOOD[3], 2.5);

  // The barrel at the right-hand end of the quay.
  shape(ctx, (c) => {
    c.moveTo(496, 424);
    c.quadraticCurveTo(486, 460, 496, 496);
    c.lineTo(556, 496);
    c.quadraticCurveTo(566, 460, 556, 424);
    c.closePath();
  }, '#8a4b2a', INK, 3);
  const hoops = has(changed, 'barrel-hoop') ? [436, 484] : [436, 460, 484];
  for (const y of hoops) {
    ctx.beginPath();
    ctx.moveTo(488, y);
    ctx.quadraticCurveTo(526, y + 8, 564, y);
    ctx.lineWidth = 11;
    ctx.strokeStyle = '#2b1a12';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(488, y - 2);
    ctx.quadraticCurveTo(526, y + 6, 564, y - 2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#8a7a6a';
    ctx.stroke();
  }
  disc(ctx, 526, 424, 28, WOOD[2], INK, 3);
  disc(ctx, 526, 424, 12, WOOD[3], INK, 2);
}

function paintLamp(ctx, changed, plateLit) {
  const lit = plateLit && !has(changed, 'lamp-out');
  box(ctx, 372, 526, 34, 14, '#33224f', INK, 2.5);
  box(ctx, 384, 378, 10, 150, '#33224f', INK, 2.5);
  line(ctx, 389, 392, 366, 372, INK, 4);
  line(ctx, 389, 392, 412, 372, INK, 4);
  if (lit) {
    const glow = ctx.createRadialGradient(389, 366, 6, 389, 366, 120);
    glow.addColorStop(0, 'rgba(255, 209, 102, 0.46)');
    glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(270, 250, 240, 240);
  }
  box(ctx, 368, 344, 42, 26, lit ? LAMP : '#2b2050', INK, 3);
  poly(ctx, [[362, 344], [389, 328], [416, 344]], '#33224f', INK, 3);
  line(ctx, 372, 358, 406, 358, lit ? '#8a5f1d' : '#1a1330', 2);
}

/** The chalkboard the stall keeps its prices on, and a bucket of the morning's catch beside it. */
function paintBoard(ctx, changed) {
  box(ctx, 96, 506, 84, 46, '#1f2b2a', '#0e1413', 3);
  box(ctx, 92, 502, 92, 6, '#7a5230', INK, 2);
  text(ctx, 'FISH', 138, 522, { size: 13, weight: '700', color: 'rgba(247,236,214,0.9)', align: 'center', tracking: 0.18 });
  if (has(changed, 'price-chalk')) {
    // The stall has sold out and rubbed the price off: a chalk smear, then the new line.
    ctx.save();
    ctx.strokeStyle = 'rgba(200, 210, 200, 0.28)';
    ctx.lineWidth = 9;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(102, 532 + i * 5);
      ctx.quadraticCurveTo(138, 528 + i * 5, 174, 534 + i * 5);
      ctx.stroke();
    }
    ctx.restore();
    text(ctx, 'SOLD OUT', 138, 545, { size: 21, weight: '700', color: '#f2ead6', align: 'center', tracking: 0.04 });
  } else {
    text(ctx, '3 FOR 6', 138, 545, { size: 25, weight: '700', color: LAMP, align: 'center', tracking: 0.02 });
  }
  line(ctx, 100, 549, 176, 549, 'rgba(247,236,214,0.35)', 1.6);

  // The bucket, its handle up, with a couple of fish tails over the rim.
  poly(ctx, [[190, 512], [232, 512], [226, 552], [196, 552]], '#5f7d8c', INK, 2.6);
  ctx.beginPath();
  ctx.moveTo(192, 512);
  ctx.quadraticCurveTo(211, 490, 230, 512);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#cfd8dc';
  ctx.stroke();
  poly(ctx, [[202, 512], [210, 500], [216, 512]], '#bcd7e0', INK, 1.8);
  poly(ctx, [[214, 512], [222, 502], [227, 512]], '#a9c8d2', INK, 1.8);
}

/** Lobster pots stacked by the bollard: the harbour's own furniture, and a place to hide a change. */
function paintPots(ctx, changed) {
  const stack = [
    [6, 452, '#c9a06a'],
    [12, 476, '#b98d55'],
    [4, 500, '#c9a06a'],
  ];
  stack.forEach(([x, y, tone], i) => {
    const swapped = has(changed, 'pot-tone') && i === 1;
    // A pot: a rounded frame with lath slats and a funnel mouth.
    shape(ctx, (c) => {
      c.moveTo(x + 4, y);
      c.quadraticCurveTo(x - 6, y + 20, x + 4, y + 40);
      c.lineTo(x + 62, y + 40);
      c.quadraticCurveTo(x + 72, y + 20, x + 62, y);
      c.closePath();
    }, swapped ? '#2f8f7a' : tone, INK, 2.6);
    ctx.strokeStyle = 'rgba(60, 38, 22, 0.55)';
    ctx.lineWidth = 2;
    for (let k = 1; k < 4; k += 1) {
      const yy = y + k * 10;
      line(ctx, x + 2, yy, x + 64, yy, 'rgba(60, 38, 22, 0.5)', 2);
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(x + 33, y + 18, 8, 0, Math.PI * 2);
    ctx.stroke();
  });
}

/** A gull standing on the quay edge, hunched, watching the water; on the last plate it has flown. */
function paintStandingGull(ctx, changed) {
  if (has(changed, 'gull-perch')) return;
  const x = 560;
  const y = 336;
  shape(ctx, (c) => {
    c.ellipse(x, y - 12, 12, 15, 0.15, 0, Math.PI * 2);
  }, '#f2ead6', INK, 2.2);
  disc(ctx, x - 1, y - 27, 6.5, '#f7f1e2', INK, 2.2);
  poly(ctx, [[x - 6, y - 29], [x - 15, y - 26], [x - 6, y - 24]], '#f2a72e', INK, 1.6);
  disc(ctx, x - 2, y - 28, 1.6, INK, null, 0);
  line(ctx, x - 4, y + 2, x - 5, y + 10, '#f2a72e', 2.4);
  line(ctx, x + 4, y + 2, x + 5, y + 10, '#f2a72e', 2.4);
  poly(ctx, [[x + 4, y - 18], [x + 16, y - 12], [x + 16, y - 6]], '#cfc7b2', INK, 1.8);
}

function paintCat(ctx, changed) {
  // The harbour cat, sitting on the stone edge, looking one way or the other.
  const dir = has(changed, 'cat-head') ? -1 : 1;
  const x = 460;
  const y = 338;
  shape(ctx, (c) => {
    c.ellipse(x, y - 10, 17, 15, 0, Math.PI, 0);
    c.closePath();
  }, '#33224f', INK, 2.5);
  disc(ctx, x + dir * 12, y - 26, 10, '#33224f', INK, 2.5);
  poly(ctx, [[x + dir * 6, y - 34], [x + dir * 8, y - 44], [x + dir * 14, y - 33]], '#33224f', INK, 2);
  poly(ctx, [[x + dir * 15, y - 33], [x + dir * 20, y - 42], [x + dir * 22, y - 30]], '#33224f', INK, 2);
  disc(ctx, x + dir * 15, y - 27, 2, LAMP, null, 0);
  ctx.beginPath();
  ctx.moveTo(x - dir * 14, y - 8);
  ctx.quadraticCurveTo(x - dir * 30, y - 4, x - dir * 26, y - 20);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#33224f';
  ctx.stroke();
}

function paintDeckProps(ctx, changed) {
  // A coil of rope and a flower pot at the front of the deck.
  ctx.beginPath();
  ctx.ellipse(452, 512, 34, 14, 0, 0, Math.PI * 2);
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#d9b98a';
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(452, 512, 18, 7, 0, 0, Math.PI * 2);
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#c6a271';
  ctx.stroke();

  box(ctx, 298, 494, 32, 34, '#b8613a', INK, 2.5);
  line(ctx, 296, 494, 332, 494, INK, 3);
  if (!has(changed, 'flower-gone')) {
    line(ctx, 314, 494, 314, 472, '#2f7a4a', 3);
    disc(ctx, 314, 468, 8, '#f7d34a', INK, 2);
    disc(ctx, 302, 476, 6, '#e0559a', INK, 2);
    disc(ctx, 326, 476, 6, '#e8443f', INK, 2);
  } else {
    line(ctx, 314, 494, 312, 484, '#2f7a4a', 3);
  }
}

/** Paint the whole print into `ctx`, whose origin is the panel's top-left and whose scale is 1. */
export function paintHarbour(ctx, plate, changed) {
  ctx.save();
  paintSky(ctx, plate.sky);
  paintStars(ctx, changed);
  paintGulls(ctx, changed);
  paintHills(ctx);
  paintCloud(ctx, changed);
  paintVillage(ctx, changed);
  paintWater(ctx, changed, plate.sea);
  paintQuay(ctx, changed);
  paintPots(ctx, changed);
  paintStall(ctx, changed);
  paintNet(ctx, changed);
  paintBoard(ctx, changed);
  paintFreight(ctx, changed);
  paintLamp(ctx, changed, plate.lampsLit);
  paintCat(ctx, changed);
  paintStandingGull(ctx, changed);
  paintDeckProps(ctx, changed);
  // A last dark wash along the bottom, as a print's own edge burn.
  ctx.fillStyle = 'rgba(27, 16, 38, 0.18)';
  ctx.fillRect(0, PANEL_H - 26, PANEL_W, 26);
  ctx.restore();
}

/** The scene's own title, painted on a plate only when asked (used by the title screen plate). */
export function paintPlateMark(ctx, label) {
  text(ctx, label, 12, PANEL_H - 10, { size: 13, weight: '700', color: 'rgba(27,16,38,0.55)', tracking: 0.08 });
}
