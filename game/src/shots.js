// shots.js — stages the game for the three press photographs.
//
// `?shot=start` is the title card over plate I, `?shot=play` is mid-hunt on
// plate III with a few slips ringed and the meter half spent, `?shot=end` is the
// win card with every ring on the last plate. None of these is a separate view:
// they set the session's own numbers, then the ordinary frame draws them.

import { PLATES } from './content.js';

export const SHOT_NAMES = ['start', 'play', 'end'];

export function shotFromQuery(search) {
  const params = new URLSearchParams(search);
  const name = params.get('shot');
  const seed = Number(params.get('seed') || '1');
  if (!SHOT_NAMES.includes(name)) return { name: null, seed };
  return { name, seed };
}

// Named finds for a believable casebook: the given slips of a plate, rung a
// moment apart so their rings sit still in the photograph.
function ringPlate(S, plate, indices, at) {
  indices.forEach((index, k) => S.place(plate, index, at - 6 + k * 0.8));
}

export function stageShot(name, S, seed = 1) {
  const st = S.state;
  if (name === 'start') {
    S.start();
    st.phase = 'title';
    st.clock = 120;
    st.elapsed = 0;
    st.plate = 0;
    return;
  }
  if (name === 'play') {
    S.start();
    st.plate = 2;
    st.phase = 'hunt';
    st.score = 2140;
    st.streak = 4;
    st.bestStreak = 6;
    // Plates I and II cleared, plate III three slips in (18 of 23 named).
    ringPlate(S, 0, [0, 1, 2, 3, 4, 5, 6], 100);
    ringPlate(S, 1, [0, 1, 2, 3, 4, 5, 6, 7], 200);
    ringPlate(S, 2, [0, 2, 6], 240);
    st.named = 18;
    st.casebook = [
      { number: 8, name: PLATES[0].slips[6].name, plate: 'I', plateIndex: 0, gain: 100, streak: 1 },
      { number: 15, name: PLATES[1].slips[7].name, plate: 'II', plateIndex: 1, gain: 175, streak: 2 },
      { number: 18, name: PLATES[2].slips[2].name, plate: 'III', plateIndex: 2, gain: 200, streak: 3 },
      { number: 22, name: PLATES[2].slips[6].name, plate: 'III', plateIndex: 2, gain: 225, streak: 4 },
    ];
    st.hintsUsed = 1;
    st.hintsLeft = 2;
    st.blinkUsed = 2;
    st.clock = 79;
    st.elapsed = 262;
    st.hint = { slip: 1, plate: 2, until: 266 };
    return;
  }
  if (name === 'end') {
    S.start();
    st.plate = 2;
    st.phase = 'won';
    for (let p = 0; p < 3; p += 1) {
      ringPlate(S, p, PLATES[p].slips.map((_, i) => i), 120 + p * 90);
    }
    st.named = 23;
    st.score = 4825;
    st.bestStreak = 11;
    st.streak = 11;
    st.hintsUsed = 2;
    st.hintsLeft = 1;
    st.blinkUsed = 3;
    st.clock = 74;
    st.elapsed = 318;
    st.casebook = [
      { number: 20, name: PLATES[2].slips[4].name, plate: 'III', plateIndex: 2, gain: 300, streak: 9 },
      { number: 21, name: PLATES[2].slips[5].name, plate: 'III', plateIndex: 2, gain: 325, streak: 10 },
      { number: 22, name: PLATES[2].slips[6].name, plate: 'III', plateIndex: 2, gain: 350, streak: 11 },
      { number: 23, name: PLATES[2].slips[7].name, plate: 'III', plateIndex: 2, gain: 375, streak: 12 },
    ];
    st.hint = null;
  }
}
