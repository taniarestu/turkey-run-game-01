// farmer.js — the farmer's AI: chase, search, corner, slip.
// The farmer is one man, and the whole game is about his distance in metres.
// He closes in when the turkey is hurt or slow, falls back when it runs
// clean, and when the turkey hides he hunts the haystack, then gives up.
import {
  FARMER_MAX_GAP_M,
  FARMER_RECOVER_M_S,
  FARMER_SEARCH_TIME_S,
  GROUND_Y,
  PX_PER_M,
} from './config.js';

/** Screen x of the farmer, from his gap in metres behind the turkey. */
export function farmerScreenX(world) {
  return world.turkey.x - world.farmerGapM * PX_PER_M - 30;
}

/** One step of the farmer AI. */
export function updateFarmer(world, dt) {
  const f = world;

  if (f.farmerState === 'slip') {
    f.farmerSlipT -= dt;
    if (f.farmerSlipT <= 0) f.farmerState = 'chase';
    return;
  }

  if (f.hidden) {
    // The turkey is in the haystack: the farmer slows, peers in, searches.
    if (f.farmerState !== 'search') {
      f.farmerState = 'search';
      f.farmerSearchT = FARMER_SEARCH_TIME_S;
      f.farmerSpotted = false;
    }
    f.farmerSearchT -= dt;
    f.farmerGapM = Math.max(5, f.farmerGapM - 1.2 * dt); // creeps closer, peering
    if (f.farmerSearchT <= 0) {
      // Gives up, muttering, and falls back — the turkey slips away.
      f.farmerState = 'chase';
      f.farmerGapM = Math.min(FARMER_MAX_GAP_M, f.farmerGapM + 6);
      f.hidden = false;
      f.hideT = 0;
    }
    return;
  }

  if (f.farmerState === 'search') f.farmerState = 'chase';

  // Chase: the gap reopens while the turkey runs clean.
  f.farmerGapM = Math.min(FARMER_MAX_GAP_M, f.farmerGapM + FARMER_RECOVER_M_S * dt);

  // Spotted flag: red "!" when he is close enough to be a threat.
  f.farmerSpotted = f.farmerGapM < 6;
}

/** The farmer slips on a corn cob (comic timing) and loses ground. */
export function farmerSlip(world) {
  world.farmerState = 'slip';
  world.farmerSlipT = 1.1;
  world.farmerGapM = Math.min(FARMER_MAX_GAP_M, world.farmerGapM + 4);
}

/** The farmer's hitbox (for the rare case the turkey runs into him). */
export function farmerBox(world) {
  const x = farmerScreenX(world);
  return { x: x - 30, y: GROUND_Y - 96, w: 60, h: 96 };
}
