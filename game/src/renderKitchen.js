// renderKitchen.js — the kitchen: oven, carving knife, the glowing door.
// The oven is a character too: iron body, hot orange mouth, flame licking
// out, thick outline and rim-light so it reads as danger at a glance.
// The kitchen door at the end of stage 3 glows: escape, made visible.
import { GROUND_Y, VIEW_W } from './config.js';
import { PALETTE } from './palette.js';

/** Draw a hot oven hazard (an obstacle with kind 'oven'). */
export function drawOven(ctx, ob) {
  const outline = '#2e1d0e';
  const flick = Math.sin(ob.t * 9 + ob.x * 0.05) * 4;
  ctx.save();
  ctx.translate(ob.x, ob.y);

  // Iron body.
  ctx.fillStyle = PALETTE.ovenIron;
  ctx.beginPath();
  ctx.roundRect(0, 0, ob.w, ob.h, 8);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = outline;
  ctx.stroke();
  // Hot rim-light along the top.
  ctx.strokeStyle = 'rgba(255, 176, 46, 0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(6, 4);
  ctx.lineTo(ob.w - 6, 4);
  ctx.stroke();

  // The oven mouth: glowing orange with flame tongues.
  const mx = 14;
  const mw = ob.w - 28;
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.roundRect(mx, 12, mw, 34, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.ovenHot;
  ctx.beginPath();
  ctx.roundRect(mx + 4, 16, mw - 8, 26, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.flame;
  for (let i = 0; i < 3; i++) {
    const fx = mx + 14 + i * (mw / 3);
    const fh = 12 + Math.sin(ob.t * 9 + i * 2) * 4 + flick * 0.3;
    ctx.beginPath();
    ctx.moveTo(fx - 8, 40);
    ctx.quadraticCurveTo(fx, 40 - fh * 1.6, fx + 8, 40);
    ctx.closePath();
    ctx.fill();
  }

  // Dials and a warning label.
  ctx.fillStyle = '#f7ead2';
  ctx.beginPath();
  ctx.arc(16, 54, 4, 0, Math.PI * 2);
  ctx.arc(ob.w - 16, 54, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '900 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', ob.w / 2, 58);
  ctx.restore();
}

/** Draw a carving knife: falling blade, stuck blade, or its ground warning. */
export function drawKnife(ctx, ob) {
  const outline = '#2e1d0e';
  ctx.save();
  if (ob.state === 'falling' && ob.warnT > 0) {
    // Ground warning: a pulsing red X where the blade will land.
    const pulse = 0.5 + 0.4 * Math.sin(ob.warnT * 20);
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = '#d92b1f';
    ctx.lineWidth = 5;
    const cx = ob.x + ob.w / 2;
    ctx.beginPath();
    ctx.moveTo(cx - 16, GROUND_Y - 4);
    ctx.lineTo(cx + 16, GROUND_Y - 22);
    ctx.moveTo(cx + 16, GROUND_Y - 4);
    ctx.lineTo(cx - 16, GROUND_Y - 22);
    ctx.stroke();
    ctx.restore();
    return;
  }
  ctx.translate(ob.x, ob.y);
  // Blade: bright steel with a dark outline and a hot rim-light.
  ctx.fillStyle = '#dfe6ea';
  ctx.beginPath();
  ctx.moveTo(4, 0);
  ctx.lineTo(30, 0);
  ctx.lineTo(30, 62);
  ctx.lineTo(17, 90);
  ctx.lineTo(4, 62);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = outline;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(9, 4);
  ctx.lineTo(9, 58);
  ctx.stroke();
  // Wooden handle.
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.roundRect(6, -22, 22, 24, 5);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = outline;
  ctx.stroke();
  ctx.restore();
}

/** Draw the glowing kitchen door — the escape, at the end of stage 3. */
export function drawDoor(ctx, doorX, time) {
  const outline = '#2e1d0e';
  const glow = 0.6 + 0.3 * Math.sin(time * 5);
  ctx.save();
  ctx.translate(doorX, GROUND_Y - 150);
  ctx.globalAlpha = glow * 0.5;
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.roundRect(-14, -14, 108, 164, 10);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.roundRect(0, 0, 80, 150, 8);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = outline;
  ctx.stroke();
  ctx.fillStyle = '#f7ead2';
  ctx.beginPath();
  ctx.roundRect(10, 12, 60, 110, 6);
  ctx.fill();
  ctx.fillStyle = '#2e7d32';
  ctx.font = '900 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('EXIT', 40, 48);
  ctx.font = '900 12px system-ui, sans-serif';
  ctx.fillText('FREEDOM', 40, 72);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.arc(66, 92, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  void VIEW_W;
}
