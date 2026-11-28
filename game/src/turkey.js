// turkey.js — the turkey's body: run, jump, slide, hide.
// Physics live here; drawing lives in renderTurkey.js.
import {
  GRAVITY,
  JUMP_VELOCITY,
  RUN_SPEED_X,
  COYOTE_TIME,
  JUMP_BUFFER,
  SLIDE_TIME,
  TURKEY_X_MIN,
  TURKEY_X_MAX,
  GROUND_Y,
  TURKEY_H,
} from './config.js';

/** One fixed step of turkey physics. `jumpBuffered` is true while a jump press is live. */
export function updateTurkey(world, input, dt, jumpBuffered) {
  const t = world.turkey;
  const now = world.time;

  // Left / right shuffle inside the lane.
  let mx = 0;
  if (input.held('ArrowLeft') || input.held('KeyA')) mx -= 1;
  if (input.held('ArrowRight') || input.held('KeyD')) mx += 1;
  t.x = Math.min(TURKEY_X_MAX, Math.max(TURKEY_X_MIN, t.x + mx * RUN_SPEED_X * dt));
  if (mx !== 0) t.face = mx;

  // Slide: Down arrow / S, only on the ground, for SLIDE_TIME seconds.
  if ((input.held('ArrowDown') || input.held('KeyS')) && t.onGround && !t.sliding) {
    t.sliding = true;
    t.slideT = SLIDE_TIME;
    world.stats.slides += 1;
  }
  if (t.sliding) {
    t.slideT -= dt;
    if (t.slideT <= 0) t.sliding = false;
  }

  // Jump: buffered press + coyote window, so a slightly early press still works.
  if (t.onGround) t.coyoteT = COYOTE_TIME;
  else t.coyoteT -= dt;
  if (jumpBuffered && (t.onGround || t.coyoteT > 0) && !t.sliding) {
    t.vy = JUMP_VELOCITY;
    t.onGround = false;
    t.coyoteT = 0;
    input.jumpBufferUntil = 0; // one press, one jump
    world.stats.jumps += 1;
  }

  // Gravity and landing.
  if (!t.onGround) {
    t.vy += GRAVITY * dt;
    t.y += t.vy * dt;
    if (t.y >= 0) {
      t.y = 0;
      t.vy = 0;
      t.onGround = true;
    }
  }

  // Run cycle for the leg animation (faster when the world scrolls faster).
  t.runPhase += dt * (6 + world.speed / 60);
  void now;
  void TURKEY_H;
}

/** The turkey's current hitbox in screen space. */
export function turkeyBox(world) {
  const t = world.turkey;
  const h = t.sliding ? 30 : TURKEY_H;
  return {
    x: t.x - 26,
    y: GROUND_Y + t.y - h,
    w: 52,
    h,
  };
}

/** Feet position on screen (for particles and the farmer's chase line). */
export function turkeyFeet(world) {
  return { x: world.turkey.x, y: GROUND_Y + world.turkey.y };
}
