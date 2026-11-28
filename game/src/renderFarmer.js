// renderFarmer.js — the farmer, drawn procedurally on canvas.
// One man, big and close behind: blue shirt, overalls, straw hat, beard.
// Thick dark outline + rim-light like the turkey, so he reads at a glance.
// His AI state is VISIBLE: a red "!" and a line of sight when he is close,
// a "?" while he searches the haystack, and a slip pose when he falls.
import { GROUND_Y } from './config.js';
import { PALETTE } from './palette.js';
import { farmerScreenX } from './farmer.js';

/** Draw the farmer and his AI status indicator. */
export function drawFarmer(ctx, world) {
  const x = farmerScreenX(world);
  const feetY = GROUND_Y;
  const outline = '#2e1d0e';
  const slipping = world.farmerState === 'slip';
  const searching = world.farmerState === 'search';
  const phase = world.time * 9;

  ctx.save();
  ctx.translate(x, feetY);
  if (slipping) ctx.rotate(-0.5);

  // Legs: mid-stride, or flailing in the air while slipping.
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  const swing = slipping ? 16 : Math.sin(phase) * 12;
  ctx.beginPath();
  ctx.moveTo(-8, -34);
  ctx.lineTo(-8 + swing, 0);
  ctx.moveTo(8, -34);
  ctx.lineTo(8 - swing, 0);
  ctx.stroke();

  // Body: overalls over a blue shirt.
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.beginPath();
  ctx.roundRect(-20, -78, 40, 48, 8);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = outline;
  ctx.stroke();
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.beginPath();
  ctx.roundRect(-16, -58, 32, 28, 6);
  ctx.fill();
  ctx.stroke();

  // Arms: pumping while running, reaching while searching, flailing while slipping.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 7;
  const armSwing = slipping ? -26 : Math.sin(phase) * 12;
  ctx.beginPath();
  ctx.moveTo(-18, -70);
  ctx.lineTo(-30, -48 + armSwing);
  ctx.moveTo(18, -70);
  if (searching) ctx.lineTo(38, -62);
  else ctx.lineTo(30, -48 - armSwing);
  ctx.stroke();

  // Head + beard.
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(0, -88, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = outline;
  ctx.stroke();
  ctx.fillStyle = PALETTE.farmerBeard;
  ctx.beginPath();
  ctx.ellipse(2, -78, 10, 7, 0, 0, Math.PI);
  ctx.fill();

  // Eyes: angry dots, fixed on the turkey.
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(5, -90, 2, 0, Math.PI * 2);
  ctx.arc(11, -90, 2, 0, Math.PI * 2);
  ctx.fill();

  // Straw hat.
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(0, -98, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, -102, 11, 6, 0, Math.PI, 0);
  ctx.fill();
  ctx.stroke();

  // Rim-light on the leading edge.
  ctx.strokeStyle = 'rgba(255, 214, 140, 0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -88, 13, -0.6, 0.9);
  ctx.stroke();
  ctx.restore();

  // ---- AI status indicator, above his head ----
  const hx = x;
  const hy = feetY - 132;
  if (world.farmerSpotted && world.mode === 'playing') {
    // Red "!" + a line of sight to the turkey: he has seen you.
    ctx.save();
    ctx.strokeStyle = 'rgba(217, 43, 31, 0.55)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(hx + 10, hy + 18);
    ctx.lineTo(world.turkey.x - 20, GROUND_Y - 40);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '900 40px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#2e1d0e';
    const bob = Math.sin(world.time * 10) * 3;
    ctx.strokeText('!', hx, hy + bob);
    ctx.fillStyle = '#d92b1f';
    ctx.fillText('!', hx, hy + bob);
    ctx.restore();
  } else if (searching) {
    ctx.save();
    ctx.font = '900 36px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#2e1d0e';
    const bob = Math.sin(world.time * 6) * 3;
    ctx.strokeText('?', hx, hy + bob);
    ctx.fillStyle = '#f2c14e';
    ctx.fillText('?', hx, hy + bob);
    ctx.restore();
  }
}
