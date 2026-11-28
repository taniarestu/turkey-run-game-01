// renderTurkey.js — the turkey, drawn procedurally on canvas.
// Flat 2D art, autumn colours, a THICK dark outline (2–3 px) plus a warm
// rim-light, so the brown bird never melts into the autumn background.
// Costumes: plain / pilgrim hat / chef hat / golden feathers.
import { GROUND_Y, TURKEY_H } from './config.js';
import { PALETTE } from './palette.js';

/** Draw the turkey at its feet position. `world` carries costume + state. */
export function drawTurkey(ctx, world) {
  const t = world.turkey;
  const x = t.x;
  const feetY = GROUND_Y + t.y;
  const sliding = t.sliding;
  const hidden = world.hidden;
  const costume = world.costume || 'plain';

  ctx.save();
  if (hidden) ctx.globalAlpha = 0.35; // a ghost in the hay: the player sees it, the farmer does not
  if (world.invulnT > 0 && Math.floor(world.time * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  ctx.translate(x, feetY);

  const squash = sliding ? 0.55 : 1;
  const stretch = t.onGround ? 1 : 1.08;
  ctx.scale(1, squash * stretch);

  const body = costume === 'golden' ? '#d9a441' : PALETTE.turkeyBody;
  const dark = costume === 'golden' ? '#a97e1e' : PALETTE.turkeyDark;
  const outline = '#2e1d0e';

  // Tail feathers, fanned behind (the turkey's silhouette).
  ctx.lineWidth = 3;
  ctx.strokeStyle = outline;
  for (let i = -2; i <= 2; i++) {
    const ang = -Math.PI / 2 + i * 0.34;
    const fx = Math.cos(ang) * 34;
    const fy = Math.sin(ang) * 34 - 34;
    ctx.fillStyle = i % 2 === 0 ? PALETTE.feather : dark;
    ctx.beginPath();
    ctx.ellipse(-14 + fx * 0.7, -30 + fy * 0.7, 9, 20, ang * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Body: a plump oval.
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, -34, 26, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = outline;
  ctx.stroke();
  // Warm rim-light on the top edge so the bird pops off the background.
  ctx.strokeStyle = 'rgba(255, 214, 140, 0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -34, 26, 30, 0, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  // Wing, flapping with the run cycle.
  const flap = t.onGround ? Math.sin(t.runPhase * 2) * 6 : -14;
  ctx.fillStyle = PALETTE.turkeyWing;
  ctx.beginPath();
  ctx.ellipse(-6, -32 + flap * 0.4, 16, 11, -0.4 + flap * 0.02, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = outline;
  ctx.stroke();

  // Legs, running (or tucked when sliding).
  if (!sliding) {
    const legSwing = t.onGround ? Math.sin(t.runPhase * 2) * 9 : 6;
    ctx.strokeStyle = PALETTE.beak;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(6, -8);
    ctx.lineTo(6 - legSwing, 0);
    ctx.stroke();
  }

  // Neck and head.
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(16, -58, 11, 18, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = outline;
  ctx.stroke();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(24, -72, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Beak + wattle.
  ctx.fillStyle = PALETTE.beak;
  ctx.beginPath();
  ctx.moveTo(32, -74);
  ctx.lineTo(44, -70);
  ctx.lineTo(32, -66);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.wattle;
  ctx.beginPath();
  ctx.ellipse(30, -62, 4, 7, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Eye: wide, worried, looking right (toward escape).
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(26, -76, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(27.5, -76, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Costumes.
  if (costume === 'pilgrim') drawPilgrimHat(ctx, outline);
  if (costume === 'chef') drawChefHat(ctx, outline);
  if (costume === 'golden') {
    ctx.fillStyle = 'rgba(242, 193, 78, 0.9)';
    ctx.font = '900 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★', -2, -88);
  }
  ctx.restore();
  void TURKEY_H;
}

function drawPilgrimHat(ctx, outline) {
  ctx.fillStyle = '#3a3a3a';
  ctx.beginPath();
  ctx.ellipse(24, -80, 15, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.rect(16, -94, 16, 15);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(16, -82, 16, 4);
}

function drawChefHat(ctx, outline) {
  ctx.fillStyle = '#fff6e3';
  ctx.beginPath();
  ctx.arc(18, -86, 8, 0, Math.PI * 2);
  ctx.arc(26, -90, 9, 0, Math.PI * 2);
  ctx.arc(32, -84, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillRect(16, -82, 20, 5);
}
