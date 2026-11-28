// render.js — the world: parallax sky, hills, ground, and every object in it.
// Backgrounds are deliberately DESATURATED and low-contrast so the outlined
// turkey, farmer, oven and knife pop off them (Gemini's silhouette note).
import { VIEW_W, VIEW_H, GROUND_Y } from './config.js';
import { STAGE_PALETTE } from './palette.js';
import { stageDef } from './stages.js';
import { drawTurkey } from './renderTurkey.js';
import { drawFarmer } from './renderFarmer.js';
import { drawOven, drawKnife, drawDoor } from './renderKitchen.js';
import { drawParticles } from './particles.js';
import { drawCallouts, drawDangerVignette, shakeOffset } from './feel.js';
import { farmerScreenX } from './farmer.js';

/** Draw the whole playing world (background, objects, actors, particles). */
export function drawWorld(ctx, world) {
  const pal = stageDef(world.distanceM).palette;
  const scroll = world.distanceM * 12; // px scrolled, for parallax
  ctx.save();
  const sh = shakeOffset(world);
  ctx.translate(sh.x, sh.y);

  drawSky(ctx, pal, scroll);
  drawGround(ctx, pal, scroll);
  drawHaystacks(ctx, world);
  drawPickups(ctx, world);
  drawObstacles(ctx, world);
  if (world.doorX !== null) drawDoor(ctx, world.doorX, world.time);
  drawFarmer(ctx, world);
  drawTurkey(ctx, world);
  drawParticles(ctx, world);
  drawCallouts(ctx, world);
  drawDangerVignette(ctx, world);
  ctx.restore();
}

function drawSky(ctx, pal, scroll) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, pal.skyTop);
  g.addColorStop(1, pal.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(-20, -20, VIEW_W + 40, GROUND_Y + 20);

  // Sun, soft and low.
  ctx.fillStyle = pal.sun;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.arc(1050 - (scroll * 0.02) % 200, 110, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Far hills (slow parallax) and near hills (faster), muted on purpose.
  ctx.fillStyle = pal.hillFar;
  ctx.globalAlpha = 0.75;
  hillRow(ctx, scroll * 0.15, 420, 90);
  ctx.fillStyle = pal.hillNear;
  ctx.globalAlpha = 0.85;
  hillRow(ctx, scroll * 0.3, 480, 70);
  ctx.globalAlpha = 1;

  // A few drifting clouds.
  ctx.fillStyle = 'rgba(255, 246, 227, 0.8)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 - scroll * 0.1) % 1400 + 1400) % 1400 - 60;
    cloud(ctx, cx, 80 + i * 36);
  }
}

function hillRow(ctx, off, baseY, amp) {
  ctx.beginPath();
  ctx.moveTo(-20, GROUND_Y);
  for (let x = -20; x <= VIEW_W + 20; x += 40) {
    const y = baseY + Math.sin((x + off) * 0.008) * amp;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW_W + 20, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function cloud(ctx, x, y) {
  ctx.beginPath();
  ctx.ellipse(x, y, 46, 16, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 30, y + 6, 34, 13, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 32, y + 6, 30, 12, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawGround(ctx, pal, scroll) {
  ctx.fillStyle = pal.ground;
  ctx.fillRect(-20, GROUND_Y, VIEW_W + 40, VIEW_H - GROUND_Y);
  ctx.fillStyle = pal.groundDark;
  ctx.fillRect(-20, GROUND_Y, VIEW_W + 40, 10);
  // Fence posts and grass tufts scrolling past, muted.
  ctx.fillStyle = pal.groundDark;
  ctx.globalAlpha = 0.55;
  for (let x = -((scroll) % 140); x < VIEW_W + 40; x += 140) {
    ctx.fillRect(x, GROUND_Y + 26, 8, 26);
    ctx.fillRect(x + 4, GROUND_Y + 18, 4, 10);
  }
  ctx.globalAlpha = 1;
  // A soft shadow under the turkey's lane.
  ctx.fillStyle = 'rgba(46, 29, 14, 0.12)';
  ctx.fillRect(-20, GROUND_Y + 96, VIEW_W + 40, 24);
}

function drawHaystacks(ctx, world) {
  for (const h of world.haystacks) {
    ctx.save();
    ctx.translate(h.x, GROUND_Y);
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(h.w / 2, -86, h.w, 0);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#2e1d0e';
    ctx.stroke();
    ctx.strokeStyle = 'rgba(122, 82, 48, 0.7)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const hx = (h.w / 6) * (i + 0.5);
      ctx.beginPath();
      ctx.moveTo(hx, -14);
      ctx.lineTo(hx + 6, -52);
      ctx.stroke();
    }
    if (world.hidden) {
      ctx.font = '900 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#2e1d0e';
      ctx.strokeText('HIDDEN!', h.w / 2, -96);
      ctx.fillStyle = '#f2c14e';
      ctx.fillText('HIDDEN!', h.w / 2, -96);
    }
    ctx.restore();
  }
}

function drawPickups(ctx, world) {
  for (const p of world.pickups) {
    if (p.taken) continue;
    const bob = Math.sin(world.time * 4 + p.bob) * 3;
    ctx.save();
    ctx.translate(p.x, p.y + bob);
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 16, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#2e1d0e';
    ctx.stroke();
    ctx.strokeStyle = '#c85f0e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-4, -10);
    ctx.lineTo(-4, 10);
    ctx.moveTo(1, -12);
    ctx.lineTo(1, 12);
    ctx.moveTo(6, -8);
    ctx.lineTo(6, 8);
    ctx.stroke();
    ctx.fillStyle = '#5d7a35';
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.lineTo(-7, 26);
    ctx.lineTo(7, 26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawObstacles(ctx, world) {
  for (const ob of world.obstacles) {
    if (ob.kind === 'oven') {
      drawOven(ctx, ob);
    } else if (ob.kind === 'knife') {
      drawKnife(ctx, ob);
    } else if (ob.kind === 'fence') {
      drawFence(ctx, ob);
    } else if (ob.kind === 'clothesline') {
      drawClothesline(ctx, ob);
    } else if (ob.kind === 'pitchfork') {
      drawPitchfork(ctx, ob);
    }
  }
}

function drawFence(ctx, ob) {
  const outline = '#2e1d0e';
  ctx.save();
  ctx.translate(ob.x, ob.y);
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(2, 6, 22, ob.h - 6);
  ctx.fillRect(-6, 10, 38, 12);
  ctx.fillRect(-6, 34, 38, 12);
  ctx.lineWidth = 3;
  ctx.strokeStyle = outline;
  ctx.strokeRect(2, 6, 22, ob.h - 6);
  ctx.strokeRect(-6, 10, 38, 12);
  ctx.strokeRect(-6, 34, 38, 12);
  ctx.restore();
}

function drawClothesline(ctx, ob) {
  ctx.save();
  ctx.translate(ob.x, ob.y);
  // Posts.
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-4, 0, 8, 108);
  ctx.fillRect(ob.w - 4, 0, 8, 108);
  // The line with a sheet flapping on it; slide under the sheet.
  ctx.strokeStyle = '#2e1d0e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.lineTo(ob.w, 4);
  ctx.stroke();
  ctx.fillStyle = '#f7ead2';
  ctx.beginPath();
  ctx.moveTo(14, 4);
  ctx.lineTo(14, 38);
  ctx.lineTo(52, 38);
  ctx.lineTo(52, 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2e1d0e';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#b83a26';
  ctx.font = '900 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SLIDE!', ob.w / 2, 56);
  ctx.restore();
}

function drawPitchfork(ctx, ob) {
  const outline = '#2e1d0e';
  ctx.save();
  ctx.translate(ob.x, ob.y);
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(11, 92);
  ctx.lineTo(11, 18);
  ctx.stroke();
  ctx.strokeStyle = '#dfe6ea';
  ctx.lineWidth = 4;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(11 + i * 8, 18);
    ctx.lineTo(11 + i * 8, 0);
    ctx.stroke();
  }
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(3, 0);
  ctx.lineTo(19, 0);
  ctx.stroke();
  ctx.restore();
}

/** Draw the farmer's distance meter is the HUD's job; this is unused here. */
export function farmerMarker() {
  return farmerScreenX;
}
