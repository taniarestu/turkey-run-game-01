// main.js — bootstrap + fixed-step game loop + the state machine.
// Title → playing → (Rest Stop) → playing → escaped / caught → title.
// One file wires the modules together; the rules live in the modules.
import { VIEW_W, VIEW_H, GROUND_Y, JUMP_BUFFER, PX_PER_M, STAGE_LENGTH_M, TOTAL_DISTANCE_M, DRAFT_CARDS } from './config.js';
import { Input } from './input.js';
import { AudioEngine } from './audio.js';
import { createWorld, resetRun, addCallout } from './world.js';
import { updateTurkey, turkeyBox } from './turkey.js';
import { updateFarmer, farmerSlip } from './farmer.js';
import { spawnAhead, scrollWorld } from './spawner.js';
import { updateObstacle } from './obstacles.js';
import { magnetPull, buyCard } from './pickups.js';
import { checkCollisions, applyHit } from './collisions.js';
import { updateParticles, featherBurst, dustPuff, cornSparkle, confettiBurst } from './particles.js';
import { updateFeel } from './feel.js';
import { drawWorld } from './render.js';
import { drawHUD } from './hud.js';
import { drawTitle, drawRestStop, drawCaught, drawEscaped, drawPaused } from './screens.js';
import { stageDef, crossedStageBoundary, reachedDoor } from './stages.js';
import { speedFor } from './tuning.js';
import { loadSave, storeSave, unlockedCostumes } from './save.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = new Input();
input.attach(canvas);
const audio = new AudioEngine();
const save = loadSave();

let world = createWorld(20261128);
world.costume = save.costume || 'plain';
world.saveBestM = save.bestM;
world.saveBestScore = save.bestScore;

let pausedFrom = null; // mode to return to after pause
let lastTs = 0;
let acc = 0;
const STEP = 1 / 60;

// Exposed for playtesting (Playwright reads these, players never see them).
window.__game = { world, save, audio };

// ---- Screenshot mode: one frozen frame, no loop, no audio. ----
const shotName = new URLSearchParams(window.location.search).get('shot');
if (shotName) {
  world = applyShot(shotName);
  world.costume = save.costume || 'plain';
  // A shot may define its own best values (escaped); otherwise use the save.
  world.saveBestM = world.saveBestM ?? save.bestM;
  world.saveBestScore = world.saveBestScore ?? save.bestScore;
  window.__game.world = world;
  renderFrame();
} else {
  requestAnimationFrame(loop);
}

function loop(ts) {
  requestAnimationFrame(loop);
  if (!lastTs) lastTs = ts;
  let dt = (ts - lastTs) / 1000;
  lastTs = ts;
  if (dt > 0.1) dt = 0.1;
  acc += dt;
  let steps = 0;
  while (acc >= STEP && steps < 5) {
    update(STEP);
    acc -= STEP;
    steps++;
  }
  renderFrame();
}

function startRun() {
  resetRun(world);
  world.costume = save.costume || 'plain';
  world.saveBestM = save.bestM;
  world.saveBestScore = save.bestScore;
  audio.ensure();
  audio.startMusic(0);
  audio.sfxGobble();
}

function endRun(escaped) {
  const bestM = Math.max(save.bestM, Math.floor(world.distanceM));
  const bestScore = Math.max(save.bestScore, world.score);
  save.bestM = bestM;
  save.bestScore = bestScore;
  save.runs += 1;
  if (escaped) save.escaped += 1;
  storeSave(save);
  world.saveBestM = bestM;
  world.saveBestScore = bestScore;
  audio.stopMusic();
  if (escaped) {
    audio.sfxVictory();
    confettiBurst(world, world.turkey.x + 40, GROUND_Y - 120);
  } else {
    audio.sfxCaught();
  }
}

function update(dt) {
  // One snapshot per update: every press/click in it belongs to this update.
  input.snapshot();

  // Global keys, in any mode.
  if (input.pressed('KeyM')) {
    audio.ensure();
    audio.setMuted(!audio.muted);
  }
  if (input.pressed('KeyP') && (world.mode === 'playing' || world.mode === 'paused')) {
    if (world.mode === 'playing') {
      pausedFrom = 'playing';
      world.mode = 'paused';
    } else {
      world.mode = pausedFrom || 'playing';
    }
  }

  if (world.mode === 'title') {
    if (input.pressed('Space') || input.pressed('Enter') || input.clicksNow.length > 0) {
      audio.ensure();
      audio.sfxClick();
      startRun();
    }
    if (input.pressed('KeyC')) {
      const unlocked = unlockedCostumes(save.bestM);
      const idx = unlocked.findIndex((c) => c.id === world.costume);
      const next = unlocked[(idx + 1) % unlocked.length];
      world.costume = next.id;
      save.costume = next.id;
      storeSave(save);
      audio.sfxClick();
    }
    return;
  }

  if (world.mode === 'paused') return;

  if (world.mode === 'reststop') {
    handleRestStop();
    return;
  }

  if (world.mode === 'caught' || world.mode === 'escaped') {
    if (input.pressed('KeyR') || input.pressed('Space') || input.clicksNow.length > 0) {
      audio.sfxClick();
      startRun();
    }
    updateParticles(world, dt);
    updateFeel(world, dt);
    return;
  }

  if (world.mode !== 'playing') return;

  // ---- Playing ----
  if (world.hitStopT > 0) {
    updateFeel(world, dt);
    return; // hit-stop: the world holds its breath for one beat
  }
  world.time += dt;
  world.speed = speedFor(world.distanceM, world.boots);
  const scrollPx = world.speed * dt;
  world.distanceM += (scrollPx / PX_PER_M) * (world.hidden ? 0.25 : 1);

  // Stage changes and the Rest Stop.
  const prevStage = world.stage;
  world.stage = Math.min(2, Math.floor(world.distanceM / STAGE_LENGTH_M));
  if (world.stage !== prevStage) {
    const def = stageDef(world.distanceM);
    addCallout(world, `${def.name.toUpperCase()}!`, def.tagline, '#f2c14e');
    audio.setStage(world.stage);
    audio.sfxStage();
  }
  if (crossedStageBoundary(world, world.distanceM - scrollPx / PX_PER_M)) {
    world.mode = 'reststop';
    world.restStage = world.stage;
    world.restCards = DRAFT_CARDS.map((c) => ({ ...c, affordable: world.corn >= c.cost }));
    audio.sfxStage();
    return;
  }

  // The kitchen door appears near the end of stage 3.
  if (world.distanceM >= TOTAL_DISTANCE_M - 60 && world.doorX === null) {
    world.doorX = 1350;
  }
  if (reachedDoor(world) && world.doorX !== null && world.doorX <= world.turkey.x + 30) {
    world.mode = 'escaped';
    endRun(true);
    return;
  }

  // Turkey: jump (buffered), slide, shuffle, hide.
  const jumpBuffered = input.bufferJump(world.time, JUMP_BUFFER);
  updateTurkey(world, input, dt, jumpBuffered);

  // Hiding: hold H while overlapping a haystack.
  const nearHay = world.haystacks.some((h) => world.turkey.x > h.x - 30 && world.turkey.x < h.x + h.w + 30);
  if (input.held('KeyH') && nearHay && !world.hidden && world.turkey.onGround) {
    world.hidden = true;
    world.stats.hides += 1;
    audio.sfxHide();
    addCallout(world, 'HIDDEN!', 'Hold still… he is looking for you', '#f2c14e');
  } else if (world.hidden && !input.held('KeyH')) {
    // Slipped out early: the farmer spots the movement.
    world.hidden = false;
    world.farmerGapM = Math.max(1, world.farmerGapM - 2);
    audio.sfxSpotted();
  }

  updateFarmer(world, dt);

  // Spawning (not in the last 60 m — the door run is clear).
  if (world.distanceM < TOTAL_DISTANCE_M - 60) spawnAhead(world);
  scrollWorld(world, scrollPx);
  for (const ob of world.obstacles) updateObstacle(ob, scrollPx, dt);
  world.obstacles = world.obstacles.filter((o) => o.x + o.w > -100 && (o.kind !== 'knife' || o.state !== 'stuck' || o.t > 0));
  magnetPull(world, dt);

  // Corn sparkle on pickup.
  const cornBefore = world.cornCollected;
  checkCollisions(world, onHit, onNearMiss);
  if (world.cornCollected > cornBefore) {
    audio.sfxCorn();
    cornSparkle(world, world.turkey.x, GROUND_Y + world.turkey.y - 40);
  }

  // Running dust.
  if (world.turkey.onGround && Math.floor(world.time * 10) !== Math.floor((world.time - dt) * 10)) {
    dustPuff(world, world.turkey.x - 20, GROUND_Y);
  }

  // The farmer catches the turkey.
  if (world.farmerGapM <= 0) {
    world.mode = 'caught';
    endRun(false);
    return;
  }
  if (world.hearts <= 0) {
    world.mode = 'caught';
    endRun(false);
    return;
  }

  updateParticles(world, dt);
  updateFeel(world, dt);
}

function onHit(ob) {
  const result = applyHit(world);
  const box = turkeyBox(world);
  featherBurst(world, box.x + box.w / 2, box.y + box.h / 2);
  if (result === 'hurt') {
    audio.sfxHit();
    addCallout(world, 'OUCH!', 'The farmer gains on you', '#ff6b5e');
    if (Math.random() < 0.35) farmerSlip(world);
  } else {
    audio.sfxNearMiss();
  }
}

function onNearMiss(ob, pts, mult) {
  audio.sfxNearMiss();
  addCallout(world, `NEAR MISS +${pts}`, mult > 1 ? `COMBO x${mult}` : 'CLOSE ONE!', '#f2c14e');
}

function handleRestStop() {
  // Keyboard: 1/2/3 buy a card, 0 takes the free snack.
  const cards = world.restCards || DRAFT_CARDS.map((c) => ({ ...c, affordable: world.corn >= c.cost }));
  for (let i = 0; i < 3; i++) {
    if (input.pressed(`Digit${i + 1}`) || input.pressed(`Numpad${i + 1}`)) {
      const card = cards[i];
      if (card && card.affordable) {
        buyCard(world, card.id);
        audio.sfxClick();
        world.mode = 'playing';
        addCallout(world, `${card.name.toUpperCase()}!`, card.blurb, '#f2c14e');
        return;
      }
    }
  }
  if (input.pressed('Digit0') || input.pressed('Numpad0')) {
    if (!cards.some((c) => c.affordable)) {
      world.hearts = Math.min(3, world.hearts + 1);
      audio.sfxClick();
      world.mode = 'playing';
      addCallout(world, 'GOBBLE SNACK!', '+1 heart, on the house', '#f2c14e');
      return;
    }
  }
  // Mouse: click a card rect.
  if (input.clicksNow.length > 0 && world.restCardRects) {
    for (const click of input.clicksNow) {
      for (const rect of world.restCardRects) {
        if (rect.affordable && click.x >= rect.x && click.x <= rect.x + rect.w && click.y >= rect.y && click.y <= rect.y + rect.h) {
          buyCard(world, rect.id);
          audio.sfxClick();
          world.mode = 'playing';
          const card = DRAFT_CARDS.find((c) => c.id === rect.id);
          addCallout(world, `${card.name.toUpperCase()}!`, card.blurb, '#f2c14e');
          return;
        }
      }
    }
  }
  // Skip the draft with Enter/Space when the player wants nothing.
  if (input.pressed('Enter')) {
    world.mode = 'playing';
  }
}

function renderFrame() {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (world.mode === 'title') {
    drawWorldTitle(ctx);
    drawTitle(ctx, world, save);
    return;
  }
  drawWorld(ctx, world);
  if (world.mode === 'playing' || world.mode === 'paused') {
    drawHUD(ctx, world, audio.muted);
  }
  if (world.mode === 'reststop') drawRestStop(ctx, world);
  if (world.mode === 'caught') drawCaught(ctx, world);
  if (world.mode === 'escaped') drawEscaped(ctx, world);
  if (world.mode === 'paused') drawPaused(ctx);
}

/** Title backdrop: the farm at rest, turkey + farmer facing off. */
function drawWorldTitle(ctx) {
  const backdrop = createWorld(7);
  backdrop.mode = 'title';
  backdrop.distanceM = 0;
  backdrop.stage = 0;
  backdrop.speed = 0;
  backdrop.time = 6;
  backdrop.farmerGapM = 14;
  drawWorld(ctx, backdrop);
}
