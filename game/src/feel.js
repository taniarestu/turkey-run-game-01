// feel.js — screenshake, hit-stop, callouts and flashes.
// The game feel file: everything that makes a hit feel like a hit and a
// near-miss feel like a triumph, in one place.
import { VIEW_W } from './config.js';

/** Shake offset for this frame (decays with shakeT). */
export function shakeOffset(world) {
  if (world.shakeT <= 0) return { x: 0, y: 0 };
  const m = world.shakeMag * (world.shakeT / 0.35);
  return { x: (Math.random() - 0.5) * 2 * m, y: (Math.random() - 0.5) * 2 * m };
}

/** Tick the feel clocks down one frame. */
export function updateFeel(world, dt) {
  if (world.shakeT > 0) world.shakeT -= dt;
  if (world.invulnT > 0) world.invulnT -= dt;
  if (world.hitStopT > 0) world.hitStopT -= dt;
  for (const c of world.callouts) c.t += dt;
  world.callouts = world.callouts.filter((c) => c.t < c.ttl);
}

/** Draw the big comic callouts (NEAR MISS, HIDDEN!, CLOSE ONE!) centre-screen. */
export function drawCallouts(ctx, world) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  world.callouts.forEach((c, i) => {
    const age = c.t / c.ttl;
    const pop = c.t < 0.15 ? 0.6 + (c.t / 0.15) * 0.4 : 1;
    const alpha = age > 0.7 ? 1 - (age - 0.7) / 0.3 : 1;
    const y = c.y + i * 64 - age * 24;
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.translate(c.x, y);
    ctx.scale(pop, pop);
    ctx.font = '900 44px system-ui, sans-serif';
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#2e1d0e';
    ctx.strokeText(c.text, 0, 0);
    ctx.fillStyle = c.color;
    ctx.fillText(c.text, 0, 0);
    if (c.sub) {
      ctx.font = '700 22px system-ui, sans-serif';
      ctx.lineWidth = 6;
      ctx.strokeText(c.sub, 0, 34);
      ctx.fillStyle = '#fff6e3';
      ctx.fillText(c.sub, 0, 34);
    }
    ctx.restore();
  });
  void VIEW_W;
}

/** Red danger vignette while the farmer is right behind the turkey. */
export function drawDangerVignette(ctx, world) {
  if (world.farmerGapM >= 4 || world.mode !== 'playing') return;
  const pulse = 0.12 + 0.08 * Math.sin(world.time * 8);
  const g = ctx.createRadialGradient(640, 360, 300, 640, 360, 720);
  g.addColorStop(0, 'rgba(217,43,31,0)');
  g.addColorStop(1, `rgba(217,43,31,${pulse})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);
}
