// tuning.js — the difficulty sawtooth: speed climbs inside each stage, then
// the Rest Stop resets the pressure before the next stage starts harder.
// Reaction window is guarded here: gaps between hazards are never shorter
// than MIN_REACTION_S of travel time, at any speed.
import {
  STAGE_SPEED,
  SPEED_RAMP_PER_100M,
  SPRINT_BOOTS_BONUS,
  MIN_REACTION_S,
  MIN_GAP_PX,
  STAGE_LENGTH_M,
} from './config.js';

/** Which stage (0..2) a distance in metres belongs to. */
export function stageFor(distanceM) {
  return Math.min(2, Math.floor(distanceM / STAGE_LENGTH_M));
}

/** Scroll speed (px/s) at a distance, with the sawtooth ramp and boots bonus. */
export function speedFor(distanceM, hasBoots) {
  const stage = stageFor(distanceM);
  const intoStage = distanceM - stage * STAGE_LENGTH_M;
  const ramp = 1 + (intoStage / 100) * SPEED_RAMP_PER_100M;
  let speed = STAGE_SPEED[stage] * ramp;
  if (hasBoots) speed *= 1 + SPRINT_BOOTS_BONUS;
  return speed;
}

/** Minimum horizontal gap (px) between two hazards at this speed. */
export function minHazardGapPx(speed) {
  return Math.max(MIN_GAP_PX, Math.ceil(speed * MIN_REACTION_S));
}

/** Hazard density: how many hazards per 100 m, rising per stage. */
export function hazardsPer100m(stage) {
  return [2.2, 3.0, 3.8][stage];
}

/** Knife fall speed (px/s) — fast enough to threaten, slow enough to dodge. */
export function knifeFallSpeed(stage) {
  return [620, 700, 800][stage];
}
