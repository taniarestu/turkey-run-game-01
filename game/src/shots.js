// shots.js — deterministic screenshot scenes (?shot=title|farmyard|kitchen|escaped).
// Each shot seeds the world, places the actors and hazards by hand, and
// freezes the frame, so the screenshots are exact renders of the game's own
// code — and repeatable. Composition follows the rule of thirds:
// left = the farmer, centre = the turkey over the danger, right = corn
// leading to the glowing door.
import { createWorld } from './world.js';
import { makeObstacle } from './obstacles.js';
import { makeCorn, makeHaystack } from './pickups.js';
import { GROUND_Y } from './config.js';

/** Build a world frozen in the requested shot. Returns the world. */
export function applyShot(name) {
  const world = createWorld(777);
  world.time = 12.5;

  if (name === 'title') {
    world.mode = 'title';
    return world;
  }

  if (name === 'farmyard') {
    // Mid-play stage 1: HUD busy, a near-miss callout fresh on screen,
    // fence ahead, corn arc overhead, haystack behind, farmer at 9 m.
    world.mode = 'playing';
    world.distanceM = 132;
    world.score = 1840;
    world.corn = 23;
    world.cornCollected = 23;
    world.hearts = 3;
    world.nearMisses = 4;
    world.combo = 3;
    world.stage = 0;
    world.speed = 330;
    world.farmerGapM = 9;
    world.farmerSpotted = true;
    world.turkey.x = 250;
    world.turkey.y = -70; // mid-jump over the fence
    world.turkey.onGround = false;
    world.turkey.vy = -220;
    world.obstacles.push(makeObstacle('fence', 330, 0, world.rng));
    world.obstacles.push(makeObstacle('clothesline', 700, 0, world.rng));
    world.haystacks.push(makeHaystack(880));
    for (const c of [
      [380, GROUND_Y - 120], [430, GROUND_Y - 165], [480, GROUND_Y - 180],
      [530, GROUND_Y - 165], [580, GROUND_Y - 120],
    ]) world.pickups.push(makeCorn(c[0], c[1]));
    world.callouts.push({ text: 'NEAR MISS +150', sub: 'COMBO x3 — CLOSE ONE!', x: 640, y: 210, t: 0.2, ttl: 1.4, color: '#f2c14e' });
    return world;
  }

  if (name === 'kitchen') {
    // Rule of thirds: LEFT farmer big (20–25% of screen height) + red "!",
    // CENTRE turkey mid-jump with a feather trail over a knife + a flaming
    // oven, one big black-outlined callout, RIGHT golden corn to the door.
    world.mode = 'playing';
    world.distanceM = 1040;
    world.score = 7420;
    world.corn = 41;
    world.cornCollected = 41;
    world.hearts = 2;
    world.nearMisses = 11;
    world.combo = 4;
    world.stage = 2;
    world.speed = 470;
    world.farmerGapM = 2.5; // right behind the turkey: danger
    world.farmerSpotted = true;
    world.turkey.x = 560;
    world.turkey.y = -95; // high jump, clearing the oven
    world.turkey.onGround = false;
    world.turkey.vy = -180;
    const knife = makeObstacle('knife', 600, 2, world.rng);
    knife.state = 'stuck';
    knife.y = GROUND_Y - knife.h;
    world.obstacles.push(knife);
    const oven = makeObstacle('oven', 640, 2, world.rng);
    oven.t = 0.7;
    world.obstacles.push(oven);
    world.obstacles.push(makeObstacle('fence', 1080, 2, world.rng));
    for (const c of [
      [900, GROUND_Y - 60], [950, GROUND_Y - 60], [1000, GROUND_Y - 60],
      [1050, GROUND_Y - 100], [1100, GROUND_Y - 140],
    ]) world.pickups.push(makeCorn(c[0], c[1]));
    world.doorX = 1120;
    world.callouts.push({ text: 'CLOSE CALL! +200', sub: 'COMBO x4', x: 640, y: 200, t: 0.15, ttl: 1.4, color: '#f2c14e' });
    // Feather trail behind the jumping turkey.
    for (let i = 0; i < 10; i++) {
      world.particles.push({
        x: 520 - i * 8, y: GROUND_Y - 60 - i * 6,
        vx: -40, vy: 10, life: i * 0.04, ttl: 0.8,
        size: 4, color: '#a9713f', kind: 'feather',
      });
    }
    return world;
  }

  if (name === 'escaped') {
    world.mode = 'escaped';
    world.distanceM = 1200;
    world.score = 9850;
    world.corn = 52;
    world.cornCollected = 52;
    world.nearMisses = 14;
    world.combo = 5;
    world.hearts = 2;
    world.time = 187;
    world.stats = { jumps: 46, slides: 9, hides: 3 };
    world.saveBestM = 1200;
    world.saveBestScore = 9850;
    return world;
  }

  if (name === 'reststop') {
    world.mode = 'reststop';
    world.distanceM = 400;
    world.score = 3210;
    world.corn = 31;
    world.cornCollected = 31;
    world.hearts = 2;
    world.stage = 0;
    world.restStage = 1;
    return world;
  }

  if (name === 'hidden') {
    // The turkey tucked in the haystack while the farmer searches.
    world.mode = 'playing';
    world.distanceM = 512;
    world.score = 2980;
    world.corn = 27;
    world.cornCollected = 27;
    world.hearts = 3;
    world.stage = 1;
    world.speed = 380;
    world.farmerGapM = 6;
    world.farmerState = 'search';
    world.hidden = true;
    world.turkey.x = 300;
    world.haystacks.push(makeHaystack(240));
    world.callouts.push({ text: 'HIDDEN!', sub: 'Hold still… he is looking for you', x: 640, y: 210, t: 0.2, ttl: 1.4, color: '#f2c14e' });
    return world;
  }

  return world;
}
