// stages.js — the three stages: Farmyard, Barn, Kitchen.
// Each stage has a name, a palette, its own hazards and its own flavour line,
// so the run reads as one escape in three places, not one arena repeated.
import { STAGE_PALETTE } from './palette.js';
import { STAGE_LENGTH_M, STAGE_COUNT } from './config.js';

export const STAGES = [
  {
    name: 'Farmyard',
    tagline: 'Out of the pen — run!',
    hazards: ['fence', 'clothesline', 'knife', 'haystack'],
    palette: STAGE_PALETTE[0],
  },
  {
    name: 'Barn',
    tagline: 'Dark, dusty, full of forks.',
    hazards: ['pitchfork', 'fence', 'knife', 'haystack'],
    palette: STAGE_PALETTE[1],
  },
  {
    name: 'Kitchen',
    tagline: 'The oven is lit. The door is near.',
    hazards: ['oven', 'knife', 'fence', 'pitchfork'],
    palette: STAGE_PALETTE[2],
  },
];

/** Stage definition for a distance in metres. */
export function stageDef(distanceM) {
  const idx = Math.min(STAGE_COUNT - 1, Math.floor(distanceM / STAGE_LENGTH_M));
  return STAGES[idx];
}

/** True when the run has crossed into a new stage since the last check. */
export function crossedStageBoundary(world, prevDistanceM) {
  const before = Math.floor(prevDistanceM / STAGE_LENGTH_M);
  const after = Math.floor(world.distanceM / STAGE_LENGTH_M);
  return after > before && after < STAGE_COUNT;
}

/** True when the run has reached the kitchen door (1200 m). */
export function reachedDoor(world) {
  return world.distanceM >= STAGE_LENGTH_M * STAGE_COUNT;
}
