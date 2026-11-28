// particles.js — feathers, dust, sparks and victory confetti.
// Particles are pure feedback: they never change the run, only how it feels.
export function spawnBurst(world, x, y, n, colors, speed = 160, kind = 'dot') {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.4 + Math.random() * 0.8);
    world.particles.push({
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 80,
      life: 0,
      ttl: 0.5 + Math.random() * 0.6,
      size: 3 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      kind,
    });
  }
  if (world.particles.length > 240) world.particles.splice(0, world.particles.length - 240);
}

/** Feather burst when the turkey is hit. */
export function featherBurst(world, x, y) {
  spawnBurst(world, x, y, 22, ['#a9713f', '#7a5230', '#f7ead2', '#e8d3ae'], 200, 'feather');
}

/** Dust puffs from running feet. */
export function dustPuff(world, x, y) {
  spawnBurst(world, x, y, 3, ['#d8c9a8', '#c9b183'], 60, 'dot');
}

/** Golden sparks when corn is collected. */
export function cornSparkle(world, x, y) {
  spawnBurst(world, x, y, 6, ['#f2c14e', '#ffd98a'], 120, 'dot');
}

/** Victory confetti from the kitchen door. */
export function confettiBurst(world, x, y) {
  spawnBurst(world, x, y, 60, ['#e8821e', '#f2c14e', '#b83a26', '#7d9b4a', '#f7ead2'], 260, 'confetti');
}

/** One step: gravity, drift, fade. */
export function updateParticles(world, dt) {
  for (const p of world.particles) {
    p.life += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += p.kind === 'feather' ? 320 * dt : 500 * dt;
    p.vx *= 1 - 1.4 * dt;
    if (p.kind === 'confetti') p.vy += 60 * dt;
  }
  world.particles = world.particles.filter((p) => p.life < p.ttl && p.y < 760);
}

/** Draw every particle (feathers spin, confetti flutters). */
export function drawParticles(ctx, world) {
  for (const p of world.particles) {
    const a = Math.max(0, 1 - p.life / p.ttl);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    if (p.kind === 'feather') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.life * 6);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'confetti') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.life * 9);
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
