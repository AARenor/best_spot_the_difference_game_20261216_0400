// content.js — the words and the dials of Lantern Watch.

export const PRINTS = [
  {
    name: 'FIRST BELL',
    slips: 5,
    seconds: 30,
    bell: 'the first bell strikes and the harbour is printed once',
  },
  {
    name: 'SECOND BELL',
    slips: 6,
    seconds: 35,
    bell: 'the second bell strikes and the market has shifted a little',
  },
  {
    name: 'THIRD BELL',
    slips: 7,
    seconds: 40,
    bell: 'the third bell strikes; the last oil of the night is on the quay',
  },
];

export const KINDS = ['gone', 'moved', 'colour', 'size'];

export const KIND_WORD = {
  gone: 'GONE',
  moved: 'MOVED',
  colour: 'COLOUR',
  size: 'SIZE',
};

export const HINTS = 3;
export const MISS_COST = 5;
export const HINT_COST = 4;
export const RING_SECONDS = 15;

export const TAGLINE = 'two prints, one night · find the changes';
