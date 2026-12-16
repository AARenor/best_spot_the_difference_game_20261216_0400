// Every word and number the watch is tuned by, in one place.

// Three prints of one harbour dawn. Each bell gives a print a set of slips and a pail of oil.
export const PRINTS = [
  { name: 'FIRST BELL', slips: 5, seconds: 30, bell: 'one strike, slow, over a harbour still asleep' },
  { name: 'SECOND BELL', slips: 6, seconds: 35, bell: 'two strikes, the second quicker than the first' },
  { name: 'THIRD BELL', slips: 7, seconds: 40, bell: 'three strikes, and the market starts to wake' },
];

export const KINDS = ['gone', 'moved', 'colour', 'size'];

export const KIND_WORD = { gone: 'GONE', moved: 'MOVED', colour: 'COLOUR', size: 'SIZE' };

// How the four kinds read in the footer chips.
export const KIND_NOTE = {
  gone: 'missing from the second print',
  moved: 'shifted toward the middle',
  colour: 'a second palette',
  size: 'larger or smaller',
};

export const HINTS = 3;
export const MISS_COST = 5;
export const HINT_COST = 4;
