// spawner.js — what appears ahead of the turkey, and when.
// Spawns in chunks so the run has a rhythm: hazard, breathing room, corn,
// hazard. Gaps are always at least the reaction window (see tuning.js),
// so a death is the player's fault, never the spawner's.
import { makeObstacle } from './obstacles.js';
import { cornArc, makeHaystack } from './pickups.js';
import { minHazardGapPx } from './tuning.js';
import { stageDef } from './stages.js';
import { randPick, randRange } from './random.js';
import { GROUND_Y } from './config.js';

/** Spawn everything up to the right edge of the screen.
 * Chunks always spawn just off the right edge (x = 1360) so nothing ever
 * pops in mid-screen; `nextSpawnX` is the scrolling cursor that says when
 * the next chunk is due (it falls as the world scrolls left). */
export function spawnAhead(world) {
  const stage = stageDef(world.distanceM);
  const speed = world.speed;
  const gap = minHazardGapPx(speed);
  const rng = world.rng;
  const hazardChance = 0.5 + world.stage * 0.06;

  while (world.nextSpawnX < 1360) {
    const x = 1360;
    const roll = rng();
    world.chunksSpawned += 1;

    // The very first chunk is always a fence with a corn arc over it:
    // the player meets the game's first verb within seconds of starting.
    if (world.chunksSpawned === 1 || roll < hazardChance) {
      // A hazard from this stage's set (the first chunk is always a fence).
      const kind = world.chunksSpawned === 1 ? 'fence' : randPick(rng, stage.hazards);
      if (kind === 'haystack') {
        world.haystacks.push(makeHaystack(x));
      } else {
        world.obstacles.push(makeObstacle(kind, x, world.stage, rng));
      }
      // Corn often arcs over a jumpable hazard, so the risk pays.
      if (kind === 'fence' || kind === 'pitchfork' || kind === 'oven') {
        if (rng() < 0.7) world.pickups.push(...cornArc(x - 20, true, rng));
      }
      world.nextSpawnX = x + gap + randRange(rng, 40, 180);
    } else if (roll < 0.72) {
      // A flat line of corn on the ground: free, but it pulls you forward.
      world.pickups.push(...cornArc(x, false, rng));
      world.nextSpawnX = x + gap + randRange(rng, 30, 120);
    } else {
      // Breathing room: nothing but sky and the farmer's footsteps.
      world.nextSpawnX = x + gap + randRange(rng, 150, 300);
    }
  }
}

/** Scroll everything left by the frame's travel, dropping what left the screen.
 * Obstacles scroll inside updateObstacle (which also drops the knife);
 * this moves the pickups, haystacks, the door and the spawn cursor. */
export function scrollWorld(world, scrollPx) {
  for (const p of world.pickups) p.x -= scrollPx;
  for (const h of world.haystacks) h.x -= scrollPx;
  world.obstacles = world.obstacles.filter((o) => o.x + o.w > -100);
  world.pickups = world.pickups.filter((p) => !p.taken && p.x > -60);
  world.haystacks = world.haystacks.filter((h) => h.x + h.w > -100);
  world.nextSpawnX -= scrollPx;
  if (world.doorX !== null) world.doorX -= scrollPx;
  void GROUND_Y;
}
