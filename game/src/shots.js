// The three frames the entry hands in, staged from a seed so a frame is reproducible.

import { Night, SCREEN } from './hunt.js';
import { nearestMiddle } from './puzzle.js';

const centre = (rect) => [rect[0] + rect[2] / 2, rect[1] + rect[3] / 2];

function setOil(night, fraction) {
  night.oil = night.seconds * fraction;
}

// Mark the first `count` slips of the print, in the order they are dealt.
function markSome(night, count) {
  const slips = night.current.slice(0, count);
  for (const slip of slips) {
    const [ax, ay] = centre(slip.rect);
    night.markAt(ax, ay, 1);
  }
}

function stagePlay(seed) {
  const night = new Night(seed);
  // The first print is cleared by the watch, honestly: every slip marked at its centre.
  const first = night.current.slice();
  for (const slip of first) {
    const [ax, ay] = centre(slip.rect);
    night.markAt(ax, ay, 0);
  }
  night.clearPrint();
  markSome(night, 3);
  night.oil = night.seconds * 0.62;
  night.line = `${night.current.length - 3} slips still hiding in the second print: the boxes show what is already marked.`;
  return night;
}

function stageGlass(seed) {
  const night = new Night(seed);
  for (let print = 0; print < 2; print += 1) {
    for (const slip of night.current.slice()) {
      const [ax, ay] = centre(slip.rect);
      night.markAt(ax, ay, 1);
    }
    night.clearPrint();
  }
  markSome(night, 4);
  night.oil = night.seconds * 0.5;
  const target = nearestMiddle(night.remaining(), new Set());
  night.line = 'The glass doubles the print: use it on a slip the eye cannot settle.';
  return { night, glass: target ? { side: 1, ax: centre(target.rect)[0], ay: centre(target.rect)[1] } : null };
}

function stageEnd(seed) {
  const night = new Night(seed);
  for (let print = 0; print < 3; print += 1) {
    for (const slip of night.current.slice()) {
      const [ax, ay] = centre(slip.rect);
      night.markAt(ax, ay, 1);
    }
    night.clearPrint();
  }
  if (night.screen !== SCREEN.PROVED) {
    // A night that marks everything is proved; guard the shot anyway.
    night.screen = SCREEN.PROVED;
  }
  night.oil = Math.max(0, night.oil);
  return night;
}

// name: 'start' | 'play' | 'glass' | 'end'. Returns { night, glass }.
export function stageShot(name, seed) {
  const s = seed === undefined ? 1 : seed;
  if (name === 'play') return { night: stagePlay(s), glass: null };
  if (name === 'glass') return stageGlass(s);
  if (name === 'end') return { night: stageEnd(s), glass: null };
  // 'start': the first bell, nothing marked, the lamp full.
  const night = new Night(s);
  setOil(night, 1);
  night.line = 'The first bell. Two prints of one harbour dawn are laid out: find what moved between them.';
  return { night, glass: null };
}
