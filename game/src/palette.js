// palette.js — one coherent autumn palette for the whole game.
// Every screen draws from these colours so the farm, barn and kitchen feel
// like the same Thanksgiving morning, just later and warmer.
export const PALETTE = {
  // Autumn core
  orange: '#e8821e',
  orangeDeep: '#c85f0e',
  pumpkin: '#f2a541',
  cream: '#f7ead2',
  creamDark: '#e8d3ae',
  brown: '#6b4423',
  brownDark: '#4a2c14',
  soil: '#8a5a33',
  fieldGreen: '#7d9b4a',
  fieldGreenDark: '#5d7a35',
  leafRed: '#b83a26',
  leafGold: '#d9a441',
  // Turkey
  turkeyBody: '#7a5230',
  turkeyDark: '#5d3c1e',
  turkeyWing: '#8a6136',
  feather: '#a9713f',
  wattle: '#c62f2f',
  beak: '#e8a13a',
  // Farmer
  farmerShirt: '#3f6fb5',
  farmerOveralls: '#33507e',
  farmerSkin: '#e8b98a',
  farmerHat: '#8a5a33',
  farmerBeard: '#d8c9a8',
  // Kitchen
  ovenIron: '#4a4a52',
  ovenHot: '#ff7a1a',
  flame: '#ffb02e',
  tile: '#f2e6cf',
  // UI
  ink: '#2e1d0e',
  paper: '#fff6e3',
  danger: '#d92b1f',
  good: '#3f8f3a',
  gold: '#f2c14e',
  shadow: 'rgba(46,29,14,0.35)',
};

// Per-stage sky, ground and accent so each stage reads differently at a glance.
export const STAGE_PALETTE = [
  {
    name: 'Farmyard',
    skyTop: '#ffd98a',
    skyBottom: '#ffedb8',
    sun: '#ffcf4d',
    hillFar: '#a8bf6a',
    hillNear: '#7d9b4a',
    ground: '#c98f4e',
    groundDark: '#a96f33',
    accent: '#e8821e',
    fog: 'rgba(255, 217, 138, 0.25)',
  },
  {
    name: 'Barn',
    skyTop: '#8a5a4a',
    skyBottom: '#c98f5f',
    sun: '#f2a541',
    hillFar: '#6b4a33',
    hillNear: '#54371f',
    ground: '#7a5230',
    groundDark: '#5d3c1e',
    accent: '#d9a441',
    fog: 'rgba(90, 60, 35, 0.35)',
  },
  {
    name: 'Kitchen',
    skyTop: '#e8b04a',
    skyBottom: '#f7ead2',
    sun: '#ffb02e',
    hillFar: '#c98f4e',
    hillNear: '#a9713f',
    ground: '#b5763a',
    groundDark: '#8a5a33',
    accent: '#d92b1f',
    fog: 'rgba(255, 122, 26, 0.18)',
  },
];

/** Blend two hex colours by t (0..1). */
export function mixHex(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const out = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `#${out.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
