// Feather Ledger tuning: canvas size, the four escape zones, speeds, and upgrade cards.

export const VIEW_W = 960;
export const VIEW_H = 540;
export const TRACK_TOP = 146;
export const TRACK_BOTTOM = 492;

export const TURKEY_RADIUS = 17;
export const TURKEY_BASE_SPEED = 232;
export const FARMER_RADIUS = 19;

export const FEATHER_BURST_COST = 3;
export const FEATHER_SCORE = 25;
export const DISTRACT_SECONDS = 2.9;
export const START_LIVES = 3;
export const MAX_LIVES = 6;
export const INVULN_SECONDS = 2.0;

// The run east: each zone is a stretch of world x with its own palette, hazards, and farmer temper.
export const ZONES = [
  {
    id: 'barnyard',
    name: 'ZONE 1 · THE BARNYARD',
    short: 'Barnyard',
    from: 0,
    to: 1600,
    farmerSpeed: 187,
    ground: '#e9cf92',
    groundDark: '#d9b96f',
    sky: '#f7e7bd',
    accent: '#a53f2a',
    banner: 'Out of the coop!',
  },
  {
    id: 'cornfield',
    name: 'ZONE 2 · CORNFIELD MAZE',
    short: 'Cornfield',
    from: 1600,
    to: 3400,
    farmerSpeed: 209,
    ground: '#dfc06a',
    groundDark: '#c8a44c',
    sky: '#f3dfa4',
    accent: '#5d7a2e',
    banner: 'Through the corn!',
  },
  {
    id: 'kitchen',
    name: 'ZONE 3 · KITCHEN GAUNTLET',
    short: 'Kitchen',
    from: 3400,
    to: 5200,
    farmerSpeed: 225,
    ground: '#e8dcc4',
    groundDark: '#cbb894',
    sky: '#efe3cb',
    accent: '#b3541e',
    banner: 'Mind the oven!',
  },
  {
    id: 'forest',
    name: 'ZONE 4 · FOREST FREEDOM',
    short: 'Forest',
    from: 5200,
    to: 6600,
    farmerSpeed: 233,
    ground: '#cdbb7d',
    groundDark: '#b09a58',
    sky: '#e9e0b8',
    accent: '#33512e',
    banner: 'Almost free!',
  },
];

export const WORLD_END = ZONES[ZONES.length - 1].to;
export const FINISH_X = WORLD_END - 90;

export function zoneAt(x) {
  for (const zone of ZONES) {
    if (x < zone.to) return zone;
  }
  return ZONES[ZONES.length - 1];
}

export function zoneIndexAt(x) {
  for (let i = 0; i < ZONES.length; i++) {
    if (x < ZONES[i].to) return i;
  }
  return ZONES.length - 1;
}

// Between zones the turkey picks one of these three stamped cards; picks stack.
export const UPGRADE_CARDS = [
  {
    id: 'swift-legs',
    name: 'SWIFT LEGS',
    stamp: '+12% RUN SPEED',
    blurb: 'Little legs, big hurry. Outrun the farmer\'s enraged sprint.',
  },
  {
    id: 'thick-plumage',
    name: 'THICK PLUMAGE',
    stamp: '+1 LIFE',
    blurb: 'A prouder fan of tail feathers. One more narrow escape.',
  },
  {
    id: 'corn-decoy',
    name: 'CORN DECOY',
    stamp: 'AUTO-DISTRACT',
    blurb: 'Every 12 seconds a corn decoy pops and steals the farmer\'s eye.',
  },
];

export const INK = '#2b1a0e';
export const PARCHMENT = '#f3e2b8';
export const STAMP_RED = '#a53f2a';
