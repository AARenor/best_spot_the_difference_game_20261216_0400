// The three plates of the casebook and the slips on each: the fiction is an observatory plate room
// where the same harbour was photographed three times between dusk and dawn, and a slip is one thing
// that moved between the two prints of a plate. Every slip names itself in plain words for the
// casebook and carries the patch of picture it lives on, so a click can be judged fairly.
//
// Palettes are the plate's own light: dusk gold, deep blue hour, and the last plate lit only by lamps.

export const PLATES = [
  {
    number: 1,
    title: 'DUSK, FIRST PRINT',
    stamp: '18:40',
    sky: ['#2c2a63', '#4a3572', '#7a3f74', '#ac4f63', '#d9714b', '#efa24a', '#f7c968'],
    sea: ['#0d5568', '#156a75', '#1d8285', '#28a08f', '#3bb79c'],
    lampsLit: false,
    slips: [
      { change: 'gull-turn', name: 'A GULL TURNS ON THE WING', x: 200, y: 70, r: 34 },
      { change: 'clock-hand', name: 'THE TOWER CLOCK IS A MINUTE ON', x: 266, y: 142, r: 30 },
      { change: 'sail-furl', name: 'THE FAR BOAT HAS FURLED HER SAIL', x: 158, y: 228, r: 44 },
      { change: 'buoy-drift', name: 'THE NEAR BUOY HAS DRIFTED ON THE TIDE', x: 64, y: 304, r: 30 },
      { change: 'flower-gone', name: 'THE FLOWERS ON THE POT ARE CUT', x: 314, y: 476, r: 32 },
      { change: 'bollard-rope', name: 'THE BOLLARD HAS LOST ITS ROPE', x: 38, y: 386, r: 30 },
      { change: 'pot-tone', name: 'ONE LOBSTER POT IS ANOTHER COLOUR', x: 40, y: 496, r: 34 },
    ],
  },
  {
    number: 2,
    title: 'BLUE HOUR, SECOND PRINT',
    stamp: '19:20',
    sky: ['#161436', '#221a49', '#331f5a', '#4d2463', '#6a2b62', '#8f3659', '#b04a4c'],
    sea: ['#082f45', '#0a3d52', '#0d5364', '#127076', '#1a8b83'],
    lampsLit: true,
    slips: [
      { change: 'star-gone', name: 'ONE STAR OF THE TRIO HAS GONE OUT', x: 330, y: 34, r: 30 },
      { change: 'lighthouse-lamp', name: 'THE LIGHTHOUSE LAMP IS DARK', x: 526, y: 86, r: 36 },
      { change: 'house-window', name: 'A NEIGHBOUR HAS PUT OUT A WINDOW', x: 180, y: 171, r: 28 },
      { change: 'oar-out', name: 'THE ROWBOAT SHIPS HER FAR OAR', x: 336, y: 296, r: 28 },
      { change: 'crate-slat', name: 'A CRATE IS ONE SLAT SHORT', x: 309, y: 428, r: 42 },
      { change: 'cat-head', name: 'THE CAT TURNS ITS HEAD', x: 474, y: 308, r: 34 },
      { change: 'net-float', name: 'A FLOAT ON THE NET IS ANOTHER COLOUR', x: 174, y: 458, r: 30 },
      { change: 'price-chalk', name: 'THE CHALKED PRICE HAS BEEN REWRITTEN', x: 138, y: 532, r: 46 },
    ],
  },
  {
    number: 3,
    title: 'LAST LIGHT, THIRD PRINT',
    stamp: '20:05',
    sky: ['#0d0c26', '#151232', '#1e173f', '#2a1c4c', '#3a2356', '#4e2a58', '#673355'],
    sea: ['#051f2e', '#072a38', '#0a3743', '#0d474f', '#125a58'],
    lampsLit: true,
    slips: [
      { change: 'moon-ring', name: 'THE MOON HAS LOST ITS RING OF HAZE', x: 455, y: 58, r: 42 },
      { change: 'chimney-smoke', name: 'THE WAREHOUSE CHIMNEY STOPS SMOKING', x: 36, y: 80, r: 34 },
      { change: 'door-open', name: 'THE LOADING DOOR STANDS OPEN', x: 77, y: 189, r: 28 },
      { change: 'lamp-out', name: 'THE QUAY LAMP IS OUT', x: 389, y: 357, r: 40 },
      { change: 'pennant', name: 'A PENNANT IS RE-CUT IN ANOTHER CLOTH', x: 172, y: 405, r: 26 },
      { change: 'barrel-hoop', name: 'THE BARREL IS A HOOP SHORT', x: 526, y: 460, r: 46 },
      { change: 'cloud-band', name: 'A CLOUD HAS BLOWN IN OVER THE MOLE', x: 130, y: 120, r: 40 },
      { change: 'gull-count', name: 'A GULL CROSSES LOW OVER THE WATER', x: 300, y: 42, r: 40 },
      { change: 'gull-perch', name: 'THE GULL ON THE QUAY EDGE HAS FLOWN', x: 560, y: 320, r: 34 },
    ],
  },
];

/** Every slip of every plate, flattened, with its plate number kept. */
export const ALL_SLIPS = PLATES.flatMap((plate) => plate.slips.map((slip) => ({ ...slip, plate: plate.number })));

export const TOTAL_SLIPS = ALL_SLIPS.length;

/**
 * The twelve kinds of change a slip can be, so the header can state the variety plainly rather than
 * counting slips: a thing gone, a thing added, a thing moved, a thing turned, a colour swapped, a
 * lamp out, a lamp lit, a window dark, a count short, a price rewritten, a haze gone, a shape cut.
 */
export const KINDS = {
  'star-gone': 'A THING GONE',
  'flower-gone': 'A THING GONE',
  'bollard-rope': 'A THING GONE',
  'chimney-smoke': 'A THING GONE',
  'moon-ring': 'A THING GONE',
  'gull-count': 'A THING ADDED',
  'cloud-band': 'A THING ADDED',
  'buoy-drift': 'A THING MOVED',
  'cat-head': 'A THING TURNED',
  'gull-turn': 'A THING TURNED',
  'gull-perch': 'A BIRD FLOWN',
  'pot-tone': 'A COLOUR SWAPPED',
  'pennant': 'A COLOUR SWAPPED',
  'net-float': 'A COLOUR SWAPPED',
  'lamp-out': 'A LAMP OUT',
  'lighthouse-lamp': 'A LAMP OUT',
  'house-window': 'A WINDOW DARK',
  'crate-slat': 'A COUNT SHORT',
  'barrel-hoop': 'A COUNT SHORT',
  'oar-out': 'A COUNT SHORT',
  'price-chalk': 'A PRICE REWRITTEN',
  'clock-hand': 'A MINUTE ON',
  'sail-furl': 'A SHAPE CUT',
  'door-open': 'A SHAPE CUT',
};

export const KIND_COUNT = new Set(ALL_SLIPS.map((slip) => KINDS[slip.change] ?? slip.change)).size;

/** The changes a plate's right-hand print carries: every slip on the plate, found or not. */
export function changesOf(plate) {
  return new Set(plate.slips.map((slip) => slip.change));
}

export function slipKey(plate, slip) {
  return `${plate.number}:${slip.change}`;
}
