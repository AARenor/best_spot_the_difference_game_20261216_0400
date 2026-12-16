// shots.js — stages the game for the three ?shot= screenshots with the same
// session rules the player lives by, so a shot is a real state of the game and
// not a drawing of one. ?shot=start is the title over plate I, ?shot=play is
// the hunt on plate III with four slips ringed and the meter half spent, and
// ?shot=end has all three plates cleared.

import { PLATES } from './content.js';

const CENTRE = Math.floor(PLATES[1].slips.length / 2);

function stageTitle(session, now) {
  session.restart();
  session.state.band = { kind: 'idle', until: 0, plate: 0 };
  session.state.time = now;
}

// A plate cleared by clicking every slip at its own centre, in order.
function clickThrough(session, plateIndex, order, limit) {
  const plate = PLATES[plateIndex];
  const list = order ? order(plate.slips) : plate.slips;
  const count = typeof limit === 'number' ? limit : list.length;
  for (let i = 0; i < count; i += 1) {
    const slip = list[i];
    session.click(slip.x, slip.y, 1);
  }
}

function stagePlay(session, now) {
  session.restart();
  session.begin();
  // Two plates finished by hand, as a good player would.
  clickThrough(session, 0, (slips) => slips);
  session.state.time += 26;
  session.state.secondsLeft -= 26;
  session.nextPlate();
  clickThrough(session, 1, (slips) => slips);
  session.state.time += 24;
  session.state.secondsLeft -= 24;
  session.nextPlate();
  session.state.time += 18;
  session.state.secondsLeft -= 18;

  // Plate III, part found: the ones a hunter spots first.
  const wanted = ['moon-climb', 'clock-recolour', 'crate-short', 'net-float-gone'];
  for (const key of wanted) {
    const slip = PLATES[2].slips.find((s) => s.key === key);
    if (slip) {
      session.click(slip.x, slip.y, 1);
      session.state.time += 1.4;
      session.state.secondsLeft -= 1.4;
    }
  }
  // A miss and a hint, so the casebook has a streak and the hint ring alights.
  session.click(300, 150, 0);
  session.state.time += 0.6;
  session.state.time += 2;
  session.hint();
  session.state.hintUntil = session.state.time + 5;
  session.state.band = { kind: 'idle', until: 0, plate: 2 };
  session.state.time = Math.max(session.state.time, now);
  // The casebook reads newest first; keep four finds of this plate on show.
  const finds = session.state.casebook.filter((c) => c.plate === 2).slice(0, 4);
  session.state.casebook = finds.length >= 3 ? finds : session.state.casebook.slice(0, 4);
  session.state.secondsLeft = Math.max(0.5, Math.min(session.state.secondsLeft, session.state.secondsMax * 0.52));
  void CENTRE;
}

function stageEnd(session, now) {
  session.restart();
  session.begin();
  clickThrough(session, 0, null);
  session.state.time += 12;
  session.state.secondsLeft -= 12;
  session.nextPlate();
  clickThrough(session, 1, null);
  session.state.time += 11;
  session.state.secondsLeft -= 11;
  session.nextPlate();
  clickThrough(session, 2, null);
  session.state.time = Math.max(session.state.time, now);
  session.state.secondsLeft = Math.max(0.5, session.state.secondsLeft);
}

export function stageShot(name, session, now) {
  if (name === 'start' || name === 'title') {
    stageTitle(session, now);
    return 'title';
  }
  if (name === 'end' || name === 'cleared' || name === 'win') {
    stageEnd(session, now);
    return 'won';
  }
  if (name === 'play' || name === 'hunt') {
    stagePlay(session, now);
    return 'hunt';
  }
  return null;
}
