// obstacles.js — every hazard's data and behaviour: fence, clothesline,
// falling carving knife, pitchfork, oven. Each kind has one job:
// fence/pitchfork/oven = jump it, clothesline = slide under it,
// knife = step aside, then jump the blade it leaves behind.
import { GROUND_Y } from './config.js';
import { knifeFallSpeed } from './tuning.js';

export const OBSTACLE_KINDS = ['fence', 'clothesline', 'knife', 'pitchfork', 'oven'];

/**
 * Make an obstacle at screen x. `stage` picks the speed for falling knives.
 * y is the TOP of the obstacle in screen space; h is its height.
 */
export function makeObstacle(kind, x, stage, rng) {
  switch (kind) {
    case 'fence':
      return { kind, x, y: GROUND_Y - 78, w: 26, h: 78, state: 'idle', t: 0 };
    case 'clothesline':
      // A washing line at head height: slide under it, don't jump into it.
      return { kind, x, y: GROUND_Y - 108, w: 110, h: 10, state: 'idle', t: 0 };
    case 'knife': {
      // Falls from the sky onto a marked spot, then sticks in the ground.
      const targetX = x + (rng ? (rng() - 0.5) * 60 : 0);
      return {
        kind, x: targetX, y: -90, w: 34, h: 90,
        state: 'falling', t: 0,
        fallSpeed: knifeFallSpeed(stage),
        warnT: 0.55, // seconds of ground warning before the blade lands
      };
    }
    case 'pitchfork':
      return { kind, x, y: GROUND_Y - 92, w: 22, h: 92, state: 'idle', t: 0 };
    case 'oven':
      // A hot oven on the kitchen floor: a wide jump, never a landing spot.
      return { kind, x, y: GROUND_Y - 64, w: 150, h: 64, state: 'hot', t: 0 };
    default:
      return { kind: 'fence', x, y: GROUND_Y - 78, w: 26, h: 78, state: 'idle', t: 0 };
  }
}

/** Move an obstacle one step (scroll + knife fall). Returns false when off-screen. */
export function updateObstacle(ob, scrollPx, dt) {
  ob.x -= scrollPx;
  if (ob.kind === 'knife') {
    if (ob.state === 'falling') {
      if (ob.warnT > 0) {
        ob.warnT -= dt;
      } else {
        ob.y += ob.fallSpeed * dt;
        if (ob.y >= GROUND_Y - ob.h) {
          ob.y = GROUND_Y - ob.h;
          ob.state = 'stuck';
          ob.t = 2.6; // seconds the blade stays stuck before it fades
        }
      }
    } else if (ob.state === 'stuck') {
      ob.t -= dt;
    }
  }
  if (ob.kind === 'oven') ob.t += dt; // flame flicker clock
  return ob.x + ob.w > -80 && (ob.kind !== 'knife' || ob.state !== 'stuck' || ob.t > 0);
}

/** The solid box of an obstacle (what can hit the turkey). */
export function obstacleBox(ob) {
  if (ob.kind === 'knife' && ob.state === 'falling' && ob.warnT > 0) {
    return null; // still in the sky, only the warning marker shows
  }
  if (ob.kind === 'knife' && ob.state === 'falling') {
    // The falling blade itself, thin and fast.
    return { x: ob.x + 8, y: ob.y, w: 18, h: ob.h };
  }
  if (ob.kind === 'clothesline') {
    // Only the line and the sheet above it: the gap underneath is safe.
    return { x: ob.x, y: ob.y, w: ob.w, h: 34 };
  }
  return { x: ob.x, y: ob.y, w: ob.w, h: ob.h };
}

/** Where the knife will land (the warning marker on the ground). */
export function knifeTarget(ob) {
  return { x: ob.x - 14, y: GROUND_Y - 6, w: ob.w + 28, h: 10 };
}
