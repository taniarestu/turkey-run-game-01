// world.js — the whole run state in one plain object, and the functions
// that create and reset it. No module owns the run except through this.
import {
  MAX_HEARTS,
  FARMER_START_GAP_M,
  STAGE_LENGTH_M,
} from './config.js';
import { mulberry32 } from './random.js';

/** A fresh run state. `seed` makes practice and screenshot runs repeatable. */
export function createWorld(seed = 20261128) {
  return {
    mode: 'title', // title | playing | reststop | paused | caught | escaped
    time: 0, // seconds since the run started
    distanceM: 0,
    score: 0,
    corn: 0,
    cornCollected: 0,
    hearts: MAX_HEARTS,
    combo: 0,
    comboTimer: 0,
    nearMisses: 0,
    stage: 0,
    stageAnnounced: -1,
    speed: 0,
    farmerGapM: FARMER_START_GAP_M,
    farmerState: 'chase', // chase | search | slip
    farmerSearchT: 0,
    farmerSlipT: 0,
    farmerSpotted: false, // red "!" above the farmer's head
    shield: false, // Feather Shield owned
    magnet: false, // Corn Magnet owned
    boots: false, // Sprint Boots owned
    hidden: false, // tucked inside a haystack
    hideT: 0,
    invulnT: 0,
    shakeT: 0,
    shakeMag: 0,
    hitStopT: 0,
    turkey: {
      x: 250,
      y: 0, // feet position (ground = GROUND_Y)
      vy: 0,
      onGround: true,
      coyoteT: 0,
      sliding: false,
      slideT: 0,
      runPhase: 0,
      face: 1,
    },
    obstacles: [], // {kind, x, y, w, h, state, ...}
    pickups: [], // {kind:'corn', x, y, taken}
    haystacks: [], // {x, w, used}
    nextSpawnX: 900,
    chunksSpawned: 0,
    callouts: [], // {text, sub, x, y, t, ttl, color}
    particles: [], // {x, y, vx, vy, life, ttl, size, color, kind}
    restCards: null, // the 3 draft cards offered at a Rest Stop
    restStage: 0, // which stage the Rest Stop leads into
    doorX: null, // kitchen door position once stage 3 is nearly done
    stats: { jumps: 0, slides: 0, hides: 0 },
    rng: mulberry32(seed),
    seed,
  };
}

/** Reset a world for a brand-new run, keeping the same seed stream. */
export function resetRun(world) {
  const fresh = createWorld(world.seed);
  fresh.mode = 'playing';
  Object.assign(world, fresh);
  world.mode = 'playing';
}

/** Distance (m) left in the current stage. */
export function stageRemainingM(world) {
  const into = world.distanceM % STAGE_LENGTH_M;
  return STAGE_LENGTH_M - into;
}

/** Add a big on-screen callout (the game's comic voice). */
export function addCallout(world, text, sub, color = '#fff6e3') {
  world.callouts.push({ text, sub: sub || '', x: 640, y: 210, t: 0, ttl: 1.4, color });
  if (world.callouts.length > 3) world.callouts.shift();
}
