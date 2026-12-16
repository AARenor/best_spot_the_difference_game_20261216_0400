// The game itself: one survey, three sites, a diver's air clock, and the loop that turns clicks into
// marked slips. It builds each site from the seed, runs the clock, keeps the log and the ledger, and
// hands all of that to frame.js to paint. ?seed=N fixes the reef; ?shot=start|play|end stages one
// frame of a dive for the screenshots, so the three pictures are this code's own renders.

import { makeRng, seedFrom } from './rng.js';
import { buildScene } from './painter.js';
import { makePass, findSlipAt, kindTally } from './puzzle.js';
import { SITES, KINDS } from './sites.js';
import { drawBoard, panelPoint, BOARD_W, BOARD_H, PANEL_Y, PANEL_X } from './frame.js';
import { playFind, playMiss, playHint, playSite, playWin } from './audio.js';

// Air for each site, in seconds. Three sites at 26, 30 and 34 seconds: a player who marks every slip
// without dawdling finishes the whole survey in under ninety seconds, so the win state is reached
// inside the two minutes a game of this kind is given.
const AIR = [26, 30, 34];
const MISS_COST = 3;

const query = new URLSearchParams(location.search);
const seed = Number(query.get('seed') ?? 1) || 1;
const shot = query.get('shot');

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');

const app = {
  seed,
  siteIndex: 0,
  site: SITES[0],
  scene: null,
  pass: null,
  slips: [],
  tally: {},
  remaining: 0,
  foundCount: 0,
  timeLeft: AIR[0],
  airTotal: AIR[0],
  score: 0,
  streak: 1,
  misses: 0,
  hint: null,
  hintsLeft: 2,
  sonarLine: 'press H to sound the reef',
  pingHistory: [],
  miss: null,
  card: null,
  flash: 0,
  blink: false,
  won: false,
  started: false,
  totalMarked: 0,
  totalSlips: 0,
  panels: [],
};

// ---- building a site ----

function loadSite(index) {
  const site = SITES[index];
  const rng = makeRng(seedFrom(`${seed}:${site.numeral}:${site.name}`));
  const scene = buildScene(site, rng);
  const pass = makePass(scene, site, rng);
  // The ladder, the banner and the ledger print the site's real count, not the plan's target, so a
  // site that could not fit every slip still tells the truth about itself.
  site.slips = pass.slips.length;
  app.siteIndex = index;
  app.site = site;
  app.scene = scene;
  app.pass = pass;
  app.slips = pass.slips;
  app.tally = kindTally(pass.slips);
  app.remaining = pass.slips.length;
  app.foundCount = 0;
  app.airTotal = AIR[index];
  app.timeLeft = AIR[index];
  app.hint = null;
  app.hintsLeft = 2;
  app.pingHistory = [];
  app.miss = null;
  app.card = null;
  app.sonarLine = index === 0 ? 'press H to sound the reef' : `${pass.slips.length} slips since the first sweep`;
}

// Where a slip is, in the words the sonar line and the log use.
function describePlace(slip) {
  const vertical = slip.y < 120 ? 'high in the frame' : slip.y > 240 ? 'low, near the sand' : 'mid-water';
  const side = slip.x < 160 ? 'at the left' : slip.x > 320 ? 'at the right' : 'mid-frame';
  return `${vertical}, ${side}`;
}

// ---- playing ----

function mark(slip) {
  slip.found = true;
  slip.flash = 1;
  app.foundCount += 1;
  app.totalMarked += 1;
  app.remaining = app.slips.length - app.foundCount;
  const gain = Math.round((90 + app.timeLeft * 4) * app.streak);
  slip.points = gain;
  app.score += gain;
  app.streak = Math.min(5, app.streak + 1);
  app.flash = 0.5;
  playFind();
  if (app.remaining === 0) {
    const next = SITES[app.siteIndex + 1];
    app.card = {
      title: 'SITE CLEARED',
      lines: [
        `${app.foundCount} slips marked with ${Math.ceil(app.timeLeft)} seconds of air left.`,
        `Score ${app.score} · longest streak x${app.streak}`,
        next ? `Next: ${next.name}, ${next.slips} slips and air for ${AIR[app.siteIndex + 1]} seconds.` : 'That was the last site of the survey.',
      ],
      foot: next ? 'press N to descend to the next site' : 'press N to close the survey',
    };
    playSite();
  }
}

function missAt(panel, x, y) {
  app.timeLeft = Math.max(0, app.timeLeft - MISS_COST);
  app.misses += 1;
  app.streak = 1;
  app.miss = { panel, x, y, life: 0.9 };
  playMiss();
}

function clickAt(canvasX, canvasY) {
  if (app.card || !app.started) return;
  const spot = panelPoint(canvasX, canvasY);
  if (!spot) return;
  const slip = findSlipAt(app.slips, spot.x, spot.y);
  if (slip) mark(slip);
  else missAt(spot.panel, spot.x, spot.y);
}

function soundSonar() {
  const unfound = app.slips.filter((slip) => !slip.found);
  if (app.card || unfound.length === 0) return;
  if (app.hintsLeft <= 0) {
    app.sonarLine = 'the sonar is spent for this site';
    return;
  }
  app.hintsLeft -= 1;
  // The middle one of what is left: a hint that narrows the water without handing over the answer.
  const pick = unfound[Math.min(unfound.length - 1, Math.floor(unfound.length / 2))];
  app.hint = { x: pick.x, y: pick.y, life: 4.2, age: 0 };
  app.timeLeft = Math.max(1, app.timeLeft - 6);
  app.sonarLine = `one slip ${describePlace(pick)} · 6 s of air spent`;
  app.pingHistory = [...app.pingHistory, 1].slice(-6);
  playHint();
}

function nextSite() {
  if (!app.card) return;
  if (app.siteIndex + 1 >= SITES.length) {
    finishSurvey();
    return;
  }
  loadSite(app.siteIndex + 1);
  playSite();
}

function finishSurvey() {
  app.won = true;
  app.card = {
    title: 'SURVEY COMPLETE',
    lines: [
      `${app.totalMarked} slips marked over three sites.`,
      `Score ${app.score} · ${app.misses} near misses · seed ${seed}`,
      'Every difference between the two sweeps is named in the surveyor\u2019s log.',
    ],
    foot: 'press R to run the survey again',
  };
  playWin();
}

function restart() {
  app.score = 0;
  app.streak = 1;
  app.misses = 0;
  app.totalMarked = 0;
  app.won = false;
  app.started = true;
  loadSite(0);
}

// ---- input ----

function toBoard(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * BOARD_W,
    y: ((event.clientY - rect.top) / rect.height) * BOARD_H,
  };
}

canvas.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  if (app.card || !app.started) {
    app.started = true;
    return;
  }
  const point = toBoard(event);
  clickAt(point.x, point.y);
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'r') {
    restart();
    return;
  }
  if (key === 'n') {
    nextSite();
    return;
  }
  if (key === 'h') {
    soundSonar();
    return;
  }
  if (key === 'b') app.blink = true;
  if (key === ' ') app.started = true;
});

window.addEventListener('keyup', (event) => {
  if (event.key.toLowerCase() === 'b') app.blink = false;
});

// ---- the loop ----

let last = 0;
function step(now) {
  const dt = last === 0 ? 0 : Math.min(0.05, (now - last) / 1000);
  last = now;
  if (app.started && !app.card) {
    app.timeLeft = Math.max(0, app.timeLeft - dt);
    if (app.timeLeft <= 0) {
      app.card = {
        title: 'AIR OUT',
        lines: [
          `The dive ends with ${app.remaining} slips still unmarked.`,
          `Score ${app.score} · ${app.foundCount} of ${app.slips.length} marked at ${app.site.name}`,
          'The next sweep needs a fresher diver.',
        ],
        foot: 'press R to run the survey again',
      };
    }
  }
  if (app.hint) {
    app.hint.life -= dt;
    app.hint.age += dt;
    if (app.hint.life <= 0) app.hint = null;
  }
  if (app.miss) {
    app.miss.life -= dt;
    if (app.miss.life <= 0) app.miss = null;
  }
  for (const slip of app.slips) if (slip.flash > 0) slip.flash = Math.max(0, slip.flash - dt * 1.6);
  if (app.flash > 0) app.flash = Math.max(0, app.flash - dt * 1.6);

  drawBoard(ctx, app);
  if (!shot) requestAnimationFrame(step);
}

// ---- the three staged frames ----

function stageShot(which) {
  app.started = true;
  if (which === 'start') {
    loadSite(0);
    app.started = true;
    app.sonarLine = 'press H to sound the reef';
    return;
  }
  if (which === 'play') {
    loadSite(0);
    // Three slips marked, one sonar ring still on the reef, one near miss still fading: the frame a
    // player sees halfway through a hunt.
    const found = [0, 2, 3];
    for (const index of found) {
      const slip = app.slips[index];
      if (!slip) continue;
      slip.found = true;
      slip.points = 90 + Math.round(index * 7);
      app.foundCount += 1;
      app.score += slip.points;
    }
    app.remaining = app.slips.length - app.foundCount;
    app.streak = 3;
    app.timeLeft = 15.4;
    const hintAt = app.slips.find((slip) => !slip.found) ?? app.slips[4];
    app.hint = { x: hintAt.x, y: hintAt.y, life: 4, age: 0.7 };
    app.sonarLine = `one slip ${describePlace(hintAt)} · 6 s of air spent`;
    app.pingHistory = [1, 1];
    app.miss = { panel: 1, x: 120, y: 288, life: 0.7 };
    return;
  }
  if (which === 'end') {
    loadSite(2);
    for (const slip of app.slips) {
      slip.found = true;
      slip.points = 96 + Math.round(slip.id * 6);
      app.score += slip.points;
    }
    app.foundCount = app.slips.length;
    app.remaining = 0;
    app.airTotal = AIR[2];
    app.timeLeft = 7.4;
    app.streak = 5;
    app.misses = 1;
    // The three sites' slips together, which is what the completed survey has marked.
    app.totalMarked = SITES.reduce((sum, site) => sum + site.slips, 0);
    app.sonarLine = 'the reef is clean · every slip named';
    app.pingHistory = [1, 1, 1];
    app.card = {
      title: 'SURVEY COMPLETE',
      lines: [
        `${app.totalMarked} slips marked across three sites with 7 seconds of air to spare.`,
        `Score ${app.score} · longest streak x5 · 1 near miss · seed ${seed}`,
        'Every difference between the two sweeps is named in the surveyor\u2019s log.',
      ],
      foot: 'press R to run the survey again',
    };
    return;
  }
  loadSite(0);
}

function fit() {
  const scale = Math.min(window.innerWidth / BOARD_W, window.innerHeight / BOARD_H);
  const stage = document.getElementById('stage');
  if (stage) stage.style.transform = `scale(${scale})`;
}

window.addEventListener('resize', fit);

loadSite(0);
fit();
// The board's own state, exposed for a check to play the game through the page's real input.
window.__sweep = app;
app.panels = [0, 1].map((index) => ({ x: PANEL_X[index], y: PANEL_Y }));
if (shot) {
  stageShot(shot);
  drawBoard(ctx, app);
} else {
  requestAnimationFrame(step);
}

export { app, PANEL_X, PANEL_Y, KINDS };
