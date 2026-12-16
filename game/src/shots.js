// shots.js — stages the four frames the screenshots are taken from. Same seed, same frame.

import { PRINTS, HINTS } from './content.js';
import { Night, SCREEN, slipBox } from './hunt.js';

function settle(night, printIndex, take, oilFraction) {
  night.print = printIndex;
  night.foundByPrint = night.deal.prints.map(() => []);
  const slips = night.deal.prints[printIndex];
  for (let i = 0; i < Math.min(take, slips.length); i += 1) {
    night.foundByPrint[printIndex].push(slips[i].id);
  }
  night.marked =
    night.deal.prints.slice(0, printIndex).reduce((n, list) => n + list.length, 0) + Math.min(take, slips.length);
  night.max = PRINTS[printIndex].seconds;
  night.oil = night.max * oilFraction;
  night.printClears = PRINTS.map((_, i) => i < printIndex);
  night.proof = night.deal.prints
    .slice(0, printIndex)
    .flat()
    .concat(slips.slice(0, Math.min(take, slips.length)))
    .reverse()
    .slice(0, 3)
    .map((slip) => ({ ...slip }));
  night.rings = [];
  night.marks = [];
  night.elapsed = [0, 26000, 47000][printIndex];
  night.line = slips[Math.min(take, slips.length) - 1]?.story ?? PRINTS[printIndex].bell;
  night.hints = printIndex === 0 ? HINTS : HINTS - printIndex;
  night.streak = printIndex === 0 ? 0 : 2;
  night.numbers = {};
  let n = 1;
  night.deal.prints.forEach((list, i) => {
    const taken = i < printIndex ? list.length : i === printIndex ? Math.min(take, list.length) : 0;
    for (let k = 0; k < taken; k += 1) night.numbers[list[k].id] = n++;
  });
  return night;
}

/** The unfound slip nearest the middle of the art, for the lens to sit over. */
function middleHiding(night) {
  const open = night.current.filter((s) => !night.found.includes(s.id));
  const pool = open.length ? open : night.current;
  let best = pool[0];
  let bestD = Infinity;
  for (const slip of pool) {
    const box = slipBox(slip);
    const cx = box[0] + box[2] / 2;
    const cy = box[1] + box[3] / 2;
    const d = (cx - 450) ** 2 + (cy - 330) ** 2;
    if (d < bestD) {
      bestD = d;
      best = slip;
    }
  }
  const box = slipBox(best);
  return { slip: best, cx: box[0] + box[2] / 2, cy: box[1] + box[3] / 2 };
}

export function stageShot(name, seed = 1) {
  const night = new Night(seed);
  let glass = null;

  if (name === 'start') {
    night.line = PRINTS[0].bell;
  } else if (name === 'play') {
    settle(night, 1, 3, 0.62);
  } else if (name === 'glass') {
    settle(night, 2, 4, 0.5);
    const spot = middleHiding(night);
    night.rings = [];
    glass = { side: 1, ax: spot.cx, ay: spot.cy };
    night.line = `lens on the second print · ${night.hiding} still hiding`;
  } else if (name === 'end') {
    settle(night, 2, night.deal.prints[2].length, 0.22);
    night.foundByPrint = night.deal.prints.map((list) => list.map((s) => s.id));
    night.printClears = PRINTS.map(() => true);
    night.marked = night.slipsTotal;
    night.misses = 1;
    night.bestStreak = night.slipsTotal;
    night.screen = SCREEN.PROVED;
    night.oil = PRINTS[2].seconds * 0.22;
    night.max = PRINTS[2].seconds;
    night.elapsed = 96000;
    night.line = 'all three prints proved with oil to spare';
    night.streak = night.slipsTotal;
    night.proof = night.deal.prints[2]
      .slice(0, 3)
      .reverse()
      .map((slip) => ({ ...slip }));
    night.numbers = {};
    let at = 1;
    for (const list of night.deal.prints) for (const slip of list) night.numbers[slip.id] = at++;
  } else {
    throw new Error(`unknown shot: ${name}`);
  }

  if (name !== 'end') night.screen = SCREEN.PLAY;
  night.paused = false;
  // Keep the proof book's numbers honest against the staged tally.
  night.proof = night.proof.map((slip, i) => ({ ...slip, number: Math.max(1, night.marked - i) }));
  return { night, glass };
}
