// Boot, input and the one loop. The board is painted at a fixed 1280x800; the page scales the
// canvas into the window with the same 1.6 ratio as the two prints, so the frame keeps its shape at
// any size. Clicks land in plate pixels through the print's own rectangle, so a find is judged on
// the picture, not on the screen.
//
// ?seed=N picks the run's seed (the plates are painted by hand, so the seed only feeds the marks'
// order and is recorded in the frame). ?shot=start|play|end stages that still instead of running
// the loop, paints it twice and sets window.__shotReady for the screenshot.
import { makeRandom } from './rng.js';
import { drawBoard } from './hud.js';
import { BOARD_H, BOARD_W, BUTTONS, PRINTS, inside, toPanel } from './layout.js';
import { soundBlink, soundClear, soundFind, soundLose, soundMiss, warmAudio } from './audio.js';
import { SCREEN_LOST, SCREEN_PLAY, SCREEN_PLATE_CLEAR, SCREEN_TITLE, SCREEN_WON, clickPlate, createSession, leftOnPlate, nextPlate, plateOf, startRun, takeBlink, takeHint, tick } from './session.js';
import { stageShot } from './shots.js';

const STEP = 1 / 60;
const params = new URLSearchParams(window.location.search);const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 7;
makeRandom(seed);

const canvas = document.getElementById('plate');
const say = document.getElementById('say');
const ctx = canvas.getContext('2d');
canvas.width = BOARD_W;
canvas.height = BOARD_H;

const session = createSession();

function announce(message) {
  say.textContent = message;
}

/** Where a window event falls on the board, in board pixels. */
function boardPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * BOARD_W,
    y: (event.clientY - rect.top) / rect.height * BOARD_H,
  };
}

/** The print a board point falls on, with the point in that print's own pixels. */
function printAt(point) {
  for (const print of PRINTS) {
    if (inside(print, point.x, point.y)) return { print, at: toPanel(print, point.x, point.y) };
  }
  return null;
}

function start() {
  warmAudio();
  startRun(session, session.now);
  announce('Plate one open. Five slips to find.');
}

function handleBoardClick(point) {
  warmAudio();
  if (inside(BUTTONS.hint, point.x, point.y)) {
    if (takeHint(session)) soundBlink();
    return;
  }
  if (inside(BUTTONS.blink, point.x, point.y)) {
    if (takeBlink(session)) soundBlink();
    return;
  }
  const hit = printAt(point);
  if (hit === null) {
    if (session.screen !== SCREEN_PLAY) advance();
    return;
  }
  if (session.screen !== SCREEN_PLAY) {
    advance();
    return;
  }
  const slip = clickPlate(session, hit.at.x, hit.at.y);
  if (slip === 'found') {
    soundFind(session.streak);
    announce(session.toast);
    if (session.screen === SCREEN_WON) {
      soundClear();
      announce(`All three plates cleared. Score ${session.score}.`);
    } else if (session.screen === SCREEN_PLATE_CLEAR) {
      soundClear();
      announce(session.toast);
    }
  } else if (slip === 'miss') {
    soundMiss();
    announce(`Nothing there. ${session.secondsLeft <= 0 ? 'The dawn came first.' : 'Four seconds off the dawn meter.'}`);
  }
}

/** The next step after a clear, or a new run after either ending: what Space and N do. */
function advance() {
  if (session.screen === SCREEN_TITLE) start();
  else if (session.screen === SCREEN_PLATE_CLEAR) {
    nextPlate(session);
    announce(session.toast);
  } else if (session.screen === SCREEN_LOST || session.screen === SCREEN_WON) start();
}

canvas.addEventListener('click', (event) => handleBoardClick(boardPoint(event)));

canvas.addEventListener('mousemove', (event) => {
  const point = boardPoint(event);
  const hit = printAt(point);
  session.pointer = hit === null ? null : { x: hit.print.x + hit.at.x / 600 * hit.print.w, y: hit.print.y + hit.at.y / 560 * hit.print.h };
  session.hover = inside(BUTTONS.hint, point.x, point.y) ? 'hint' : inside(BUTTONS.blink, point.x, point.y) ? 'blink' : null;
  canvas.style.cursor = hit !== null || session.hover !== null ? 'crosshair' : 'default';
});

canvas.addEventListener('mouseleave', () => {
  session.pointer = null;
  session.hover = null;
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === ' ' || key === 'enter' || key === 'n') {
    event.preventDefault();
    advance();
    return;
  }
  if (key === 'h') {
    if (takeHint(session)) soundBlink();
    return;
  }
  if (key === 'b') {
    if (takeBlink(session)) soundBlink();
    return;
  }
  if (key === 'r') {
    start();
    return;
  }
  if (key === 'p') {
    if (session.screen !== SCREEN_PLAY) return;
    session.paused = !session.paused;
    announce(session.paused ? 'Plates held. The dawn meter is stopped.' : 'The plates run on.');
    return;
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && session.screen === SCREEN_PLAY) announce('Paused while the tab is hidden.');
});

function runShot(name) {
  stageShot(name, session);
  let painted = 0;
  function paint() {
    drawBoard(ctx, session);
    painted += 1;
    // The marks' ages and the hint's pulse are read from session.now, which a still does not move,
    // so two paints give one stable frame; the second paint is the one the screenshot takes.
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let last = performance.now();
  let accumulated = 0;
  announce('Second Light. Click or press Space to open the first plate.');

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    session.now += dt;
    accumulated += dt;
    while (accumulated >= STEP) {
      tick(session, STEP);
      accumulated -= STEP;
    }
    if (session.screen === SCREEN_LOST) {
      if (session.lostAnnounced !== true) {
        session.lostAnnounced = true;
        soundLose();
        announce(`The dawn came first. ${session.totalFound} of ${session.totalSlips} slips named.`);
      }
    } else {
      session.lostAnnounced = false;
    }
    drawBoard(ctx, session);
  }

  requestAnimationFrame(frame);
}

if (shot !== null) runShot(shot);
else runGame();

// A hint of the plate's own content for anyone who reads the page's text: the slips still hiding.
export function hidingOnPlate(index = 0) {
  const plate = plateOf({ plateIndex: index });
  return plate.slips.map((slip) => slip.name);
}

// The play test and a curious player can read the run's state without touching the canvas: the
// screen, the plate, what is found, the score and the seconds left. It changes nothing.
window.__state = () => ({
  screen: session.screen,
  plate: plateOf(session).number,
  found: session.totalFound,
  left: leftOnPlate(session),
  score: session.score,
  seconds: Math.round(session.secondsLeft),
  streak: session.streak,
  hints: session.hints,
  blinks: session.blinks,
  misses: session.misses,
});
