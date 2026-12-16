// The game: state, the air clock, input, and the three staged frames. The reef is built from a
// seed, so `?shot=start|play|end&seed=N` always reproduces the same board.

import { makeRng, seedFrom } from './rng.js';
import { SITES, KINDS, TOTAL_SLIPS, siteKinds } from './sites.js';
import { buildScene, paintScene, SCENE_W, SCENE_H } from './painter.js';
import { makePass, findSlipAt } from './puzzle.js';
import {
  drawBoard, panelPoint, slipPhrase, BOARD_W, BOARD_H,
  PLATE_AX, PLATE_BX, PLATE_Y, PLATE_W, PLATE_H,
} from './frame.js';
import { cue, unlockAudio } from './audio.js';

const params = new URLSearchParams(globalThis.location?.search ?? '');
const SEED = Math.max(1, Math.floor(Number(params.get('seed') ?? 1)) || 1);
const SHOT = params.get('shot');

const canvas = document.getElementById('board');
canvas.width = BOARD_W;
canvas.height = BOARD_H;
const ctx = canvas.getContext('2d');
const live = document.getElementById('live');

function makePlateCanvas() {
  const plate = document.createElement('canvas');
  plate.width = SCENE_W;
  plate.height = SCENE_H;
  return plate;
}

const app = {
  seed: SEED,
  siteIndex: 0,
  site: SITES[0],
  phase: 'ready',
  clock: 0,
  timeLeft: SITES[0].air,
  airMax: SITES[0].air,
  slips: [],
  scene: null,
  plates: [makePlateCanvas(), makePlateCanvas()],
  panels: [{ x: PLATE_AX, y: PLATE_Y }, { x: PLATE_BX, y: PLATE_Y }],
  log: [],
  hint: null,
  miss: null,
  pings: 2,
  score: 0,
  misses: 0,
  streak: 0,
  heldB: false,
  card: null,
  banner: null,
  frozen: false,
  foundCount: 0,
  remaining: SITES[0].slips,
};

function recount() {
  let n = 0;
  for (const slip of app.slips) if (slip.found) n += 1;
  app.foundCount = n;
  app.remaining = app.slips.length - n;
}

function say(message) {
  if (live) live.textContent = message;
}

// ---------------------------------------------------------------- building a site

function setSite(index) {
  const site = SITES[index];
  const rng = makeRng(seedFrom(SEED, site.numeral, site.name));
  const scene = buildScene(site, rng);
  const pass = makePass(scene, site, rng);

  paintScene(app.plates[0].getContext('2d'), scene, pass.before, { depthBand: site.depth >= 12 ? 'deep' : 'shelf' });
  paintScene(app.plates[1].getContext('2d'), scene, pass.after, { depthBand: site.depth >= 12 ? 'deep' : 'shelf' });

  app.siteIndex = index;
  app.site = site;
  app.scene = scene;
  app.slips = pass.slips;
  app.timeLeft = site.air;
  app.airMax = site.air;
  app.pings = 2;
  app.hint = null;
  app.miss = null;
  app.card = null;
  app.banner = null;
  app.heldB = false;
  app.log = [];
  app.misses = 0;
  app.streak = 0;
  app.phase = 'ready';
  recount();
  say(`${site.roman}, ${site.name}, ${site.depth} metres. ${site.slips} slips. ${site.air} seconds of air.`);
}

// ---------------------------------------------------------------- marking

function addLog(slip) {
  const points = app.site.points;
  app.log.push({
    n: app.log.length + 1,
    kind: slip.kind,
    text: slipPhrase(slip),
    points,
  });
  app.score += points + app.streak * 6;
}

function markSlip(slip) {
  slip.found = true;
  app.streak += 1;
  addLog(slip);
  recount();
  cue('found');
  if (app.remaining === 0) clearSite();
}

function clearSite() {
  const site = app.site;
  const next = SITES[app.siteIndex + 1];
  const last = app.siteIndex === SITES.length - 1;
  const row = siteKinds(site)
    .map((key) => `${KINDS[key].word} ${app.slips.filter((slip) => slip.kind === key).length}`)
    .join(' \u00b7 ');
  app.phase = last ? 'done' : 'cleared';
  if (last) {
    app.card = {
      title: 'SURVEY COMPLETE',
      lines: [
        `three sites swept \u00b7 ${TOTAL_SLIPS} slips marked \u00b7 ${app.misses} miss${app.misses === 1 ? '' : 'es'}`,
        `score ${Math.round(app.score)} \u00b7 air to spare ${Math.max(0, Math.ceil(app.timeLeft))} s on the last sweep`,
        `${app.streak} finds without a miss \u00b7 every drift in the log`,
      ],
      foot: 'press R to run the survey again',
      badge: `${Math.round(app.score)} PTS`,
      allowNext: false,
    };
    cue('clear');
    say(`Survey complete. ${TOTAL_SLIPS} slips marked. Press R to run the survey again.`);
  } else {
    app.card = {
      title: 'SITE CLEARED',
      lines: [
        `${site.name} \u00b7 ${site.depth} m \u00b7 all ${site.slips} slips marked`,
        `${row} \u00b7 ${Math.round(app.score)} points banked`,
        `air to spare ${Math.max(0, Math.ceil(app.timeLeft))} s \u00b7 ${app.misses} miss${app.misses === 1 ? '' : 'es'} this site`,
      ],
      foot: `press N to descend to ${next.roman} \u2014 ${next.name} \u00b7 ${next.depth} m`,
      badge: `${Math.round(app.score)} PTS`,
      allowNext: true,
    };
    cue('clear');
    say(`${site.name} cleared. ${next.name} is below. Press N to descend.`);
  }
}

function runOut() {
  app.phase = 'out';
  app.card = {
    title: 'OUT OF AIR',
    lines: [
      `${app.foundCount} of ${app.slips.length} slips marked at ${app.site.name}`,
      `${app.slips.length - app.foundCount} still adrift \u00b7 ${Math.round(app.score)} points banked`,
      'a sweep is only worth the air you spend on it',
    ],
    foot: 'press R to run the survey again',
    badge: 'SURFACE',
    allowNext: false,
  };
  cue('down');
  say('Out of air. Press R to run the survey again.');
}

function missAt(panel, x, y) {
  app.timeLeft -= 3;
  app.misses += 1;
  app.streak = 0;
  app.miss = { panel, x, y, life: 0.9 };
  cue('miss');
  if (app.timeLeft <= 0) {
    app.timeLeft = 0;
    runOut();
  }
}

function beginDive() {
  if (app.phase !== 'ready') return;
  app.phase = 'dive';
  say('Sweep running. Mark what drifted between the two photographs.');
}

function onPlate(panel, x, y) {
  if (x < 0 || y < 0 || x > PLATE_W || y > PLATE_H) return;
  if (app.phase === 'cleared' || app.phase === 'done' || app.phase === 'out') return;
  beginDive();
  const hit = findSlipAt(app.slips, x, y);
  if (hit && !hit.found) {
    markSlip(hit);
  } else if (!hit) {
    missAt(panel, x, y);
  }
}

// ---------------------------------------------------------------- sonar

const BANDS = ['high in the frame', 'mid-water', 'low on the sand'];
const SIDES = ['at the left', 'in the centre', 'at the right'];

function describe(slip) {
  const band = BANDS[Math.min(2, Math.floor((slip.y / PLATE_H) * 3))];
  const side = SIDES[Math.min(2, Math.floor((slip.x / PLATE_W) * 3))];
  return `${band}, ${side}`;
}

function ping() {
  beginDive();
  if (app.phase !== 'dive') return;
  if (app.pings <= 0) {
    say('The sonar tank is empty for this site.');
    return;
  }
  const open = app.slips.filter((slip) => !slip.found);
  if (open.length === 0) return;
  app.pings -= 1;
  app.timeLeft -= 6;
  const rng = makeRng(seedFrom(SEED, app.site.numeral, app.pings, open.length, Math.round(app.clock * 7)));
  const chosen = rng.pick(open);
  app.hint = { slip: chosen.id, life: 4, words: describe(chosen) };
  cue('ping');
  say(`Sonar: one slip ${app.hint.words}.`);
  if (app.timeLeft <= 0) {
    app.timeLeft = 0;
    runOut();
  }
}

// ---------------------------------------------------------------- input

function toBoard(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * BOARD_W,
    y: ((ev.clientY - rect.top) / rect.height) * BOARD_H,
  };
}

function handlePoint(bx, by) {
  unlockAudio();
  if (app.phase === 'done' || app.phase === 'out') return;
  if (app.card && app.card.allowNext && by > 452 && app.siteIndex < SITES.length - 1) {
    descend();
    return;
  }
  const local = panelPoint(bx, by);
  if (local) {
    onPlate(local.panel, local.x, local.y);
    return;
  }
  beginDive();
}

function descend() {
  if (app.siteIndex >= SITES.length - 1) return;
  if (app.phase !== 'cleared') return;
  setSite(app.siteIndex + 1);
  app.phase = 'dive';
  cue('down');
}

function restart() {
  app.score = 0;
  app.misses = 0;
  app.streak = 0;
  setSite(0);
}

canvas.addEventListener('pointerdown', (ev) => {
  ev.preventDefault();
  const p = toBoard(ev);
  handlePoint(p.x, p.y);
});
canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

globalThis.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (key === 'h') {
    unlockAudio();
    ping();
  } else if (key === 'b') {
    app.heldB = true;
  } else if (key === 'n') {
    descend();
  } else if (key === 'r') {
    restart();
  } else if (key === ' ') {
    ev.preventDefault();
    beginDive();
  }
});

globalThis.addEventListener('keyup', (ev) => {
  if (ev.key.toLowerCase() === 'b') app.heldB = false;
});
globalThis.addEventListener('blur', () => {
  app.heldB = false;
});

// ---------------------------------------------------------------- the loop

let last = 0;
function tick(now) {
  const dt = last === 0 ? 0 : Math.min(0.06, (now - last) / 1000);
  last = now;
  if (!app.frozen) {
    app.clock += dt;
    if (app.phase === 'dive') {
      app.timeLeft -= dt;
      if (app.timeLeft <= 0) {
        app.timeLeft = 0;
        runOut();
      }
    }
    if (app.hint && app.hint.life > 0) {
      app.hint.life -= dt;
      if (app.hint.life <= 0) app.hint = null;
    }
    if (app.miss && app.miss.life > 0) {
      app.miss.life -= dt;
      if (app.miss.life <= 0) app.miss = null;
    }
  }
  drawBoard(ctx, app);
  globalThis.requestAnimationFrame(tick);
}

// ---------------------------------------------------------------- staged frames

function stage(kind) {
  if (kind === 'start') {
    setSite(0);
    app.active = true;
    app.clock = 1.4;
    app.phase = 'ready';
    app.timeLeft = app.airMax;
    say('Sweep 01 and sweep 02 are in. Press H for a sonar ping, then mark what drifted.');
  } else if (kind === 'play') {
    app.frozen = true;
    setSite(0);
    app.active = true;
    app.phase = 'dive';
    app.clock = 8.6;
    for (const slip of app.slips.slice(0, 3)) {
      slip.found = true;
      app.streak += 1;
      addLog(slip);
    }
    recount();
    app.timeLeft = 12.6;
    const openSlip = app.slips.find((slip) => !slip.found);
    if (openSlip) app.hint = { slip: openSlip.id, life: 2.9, words: describe(openSlip) };
    app.miss = { panel: 1, x: 352, y: 246, life: 0.3 };
    app.misses = 1;
    say('Three slips marked, three to find.');
  } else if (kind === 'end') {
    setSite(SITES.length - 1);
    app.clock = 22.4;
    app.phase = 'dive';
    app.misses = 2;
    for (const slip of app.slips) {
      slip.found = true;
      app.streak += 1;
      addLog(slip);
    }
    recount();
    app.timeLeft = 9.4;
    clearSite();
    app.frozen = true;
  } else {
    setSite(0);
    app.active = true;
  }
}

window.__sweep = app;

stage(SHOT ?? 'fresh');
recount();
globalThis.requestAnimationFrame(tick);
