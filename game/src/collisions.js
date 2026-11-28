// collisions.js — hits, near-misses and pickups, one overlap test each.
// A hit costs a heart (or the Feather Shield), starts invulnerability and
// shakes the screen. A hazard that passes within 26 px without touching is
// a near-miss: +50, combo up, and a big callout on screen.
import { turkeyBox } from './turkey.js';
import { obstacleBox } from './obstacles.js';
import { addCallout } from './world.js';
import {
  NEAR_MISS_SCORE,
  COMBO_WINDOW_S,
  COMBO_MAX,
  INVULN_TIME_S,
  FARMER_HIT_PENALTY_M,
  GROUND_Y,
} from './config.js';

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/** Distance between two boxes (0 when they touch). */
function gapBetween(a, b) {
  const dx = Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w), 0);
  const dy = Math.max(b.y - (a.y + a.h), a.y - (b.y + b.h), 0);
  return Math.hypot(dx, dy);
}

/**
 * Check every collision for one frame. `onHit` and `onNearMiss` are called
 * with the obstacle; the caller owns hearts, sound and particles.
 */
export function checkCollisions(world, onHit, onNearMiss) {
  const box = turkeyBox(world);
  const now = world.time;

  // Combo clock: a near-miss chain dies after COMBO_WINDOW_S of calm.
  if (world.combo > 0 && now - world.comboTimer > COMBO_WINDOW_S) world.combo = 0;

  for (const ob of world.obstacles) {
    const obBox = obstacleBox(ob);
    if (!obBox) continue;
    if (world.hidden) continue; // tucked in hay: nothing can touch the turkey
    if (overlap(box, obBox)) {
      if (world.invulnT > 0) continue;
      onHit(ob);
      world.invulnT = INVULN_TIME_S;
      continue;
    }
    // Near-miss: the hazard just passed the turkey's nose without touching.
    if (!ob.counted && ob.x + ob.w < box.x && ob.x + ob.w > box.x - 90) {
      const g = gapBetween(box, obBox);
      if (g < 34) {
        ob.counted = true;
        world.nearMisses += 1;
        world.combo = Math.min(COMBO_MAX, world.combo + 1);
        world.comboTimer = now;
        const mult = world.combo;
        const pts = NEAR_MISS_SCORE * mult;
        world.score += pts;
        onNearMiss(ob, pts, mult);
      }
    }
    if (ob.x + ob.w < box.x - 100) ob.counted = true; // too late to count
  }

  // Corn: collect on touch.
  for (const p of world.pickups) {
    if (p.taken) continue;
    if (Math.abs(p.x - world.turkey.x) < 42 && Math.abs(p.y - (GROUND_Y + world.turkey.y - 34)) < 48) {
      p.taken = true;
      world.corn += 1;
      world.cornCollected += 1;
      world.score += 10;
    }
  }
}

/** Apply a hit: shield eats it, otherwise a heart goes and the farmer gains. */
export function applyHit(world) {
  if (world.shield) {
    world.shield = false;
    addCallout(world, 'SHIELD!', 'The Feather Shield took the hit', '#f2c14e');
    return 'shield';
  }
  world.hearts -= 1;
  world.farmerGapM = Math.max(0, world.farmerGapM - FARMER_HIT_PENALTY_M);
  world.shakeT = 0.35;
  world.shakeMag = 10;
  world.hitStopT = 0.09;
  return 'hurt';
}
