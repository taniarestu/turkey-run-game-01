// hud.js — the HUD, kept to THREE big elements (Gemini's contact-sheet rule):
// 1. hearts (top-left), 2. corn + big number (top-right), 3. the stage
// progress bar Farm → Barn → Kitchen (top-centre). Everything else — score,
// mute, upgrade icons, farmer distance — is small and secondary.
import { VIEW_W, MAX_HEARTS, STAGE_LENGTH_M, TOTAL_DISTANCE_M } from './config.js';
import { STAGES } from './stages.js';

/** Draw the HUD over a playing run. */
export function drawHUD(ctx, world, muted) {
  ctx.save();
  ctx.textBaseline = 'middle';

  // 1 — Hearts, top-left, big.
  for (let i = 0; i < MAX_HEARTS; i++) {
    const x = 36 + i * 44;
    const y = 36;
    const filled = i < world.hearts;
    ctx.font = '38px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#2e1d0e';
    ctx.strokeText('♥', x, y);
    ctx.fillStyle = filled ? '#d92b1f' : 'rgba(247, 234, 210, 0.45)';
    ctx.fillText('♥', x, y);
  }
  // Score, small, under the hearts.
  ctx.textAlign = 'left';
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#2e1d0e';
  ctx.strokeText(`SCORE ${world.score}`, 22, 74);
  ctx.fillStyle = '#fff6e3';
  ctx.fillText(`SCORE ${world.score}`, 22, 74);

  // 2 — Corn + big number, top-right (corn drawn, never an emoji glyph,
  // so it renders the same in headless Chrome as on a player's machine).
  drawCornIcon(ctx, VIEW_W - 118, 38);
  ctx.textAlign = 'right';
  ctx.font = '900 40px system-ui, sans-serif';
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#2e1d0e';
  ctx.strokeText(`${world.corn}`, VIEW_W - 24, 38);
  ctx.fillStyle = '#f2c14e';
  ctx.fillText(`${world.corn}`, VIEW_W - 24, 38);

  // Mute state, small text under the corn (M toggles it).
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillStyle = '#fff6e3';
  ctx.strokeText(muted ? 'SOUND OFF (M)' : 'SOUND ON (M)', VIEW_W - 24, 76);
  ctx.fillText(muted ? 'SOUND OFF (M)' : 'SOUND ON (M)', VIEW_W - 24, 76);

  // Upgrade icons, small text under the mute line (proof the draft exists).
  const ups = [];
  if (world.shield) ups.push('SHIELD');
  if (world.magnet) ups.push('MAGNET');
  if (world.boots) ups.push('BOOTS');
  if (ups.length > 0) {
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.fillStyle = '#f2c14e';
    ctx.strokeText(ups.join('  '), VIEW_W - 24, 102);
    ctx.fillText(ups.join('  '), VIEW_W - 24, 102);
  }

  // 3 — Stage progress bar, top-centre: Farmyard → Barn → Kitchen.
  const bw = 420;
  const bx = (VIEW_W - bw) / 2;
  const by = 22;
  ctx.textAlign = 'center';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillStyle = '#fff6e3';
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#2e1d0e';
  STAGES.forEach((s, i) => {
    const sx = bx + (i + 0.5) * (bw / 3);
    ctx.strokeText(s.name.toUpperCase(), sx, by);
    ctx.fillText(s.name.toUpperCase(), sx, by);
  });
  ctx.fillStyle = 'rgba(46, 29, 14, 0.55)';
  ctx.beginPath();
  ctx.roundRect(bx, by + 14, bw, 14, 7);
  ctx.fill();
  const prog = Math.min(1, world.distanceM / TOTAL_DISTANCE_M);
  const g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  g.addColorStop(0, '#e8821e');
  g.addColorStop(0.66, '#d9a441');
  g.addColorStop(1, '#d92b1f');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(bx, by + 14, Math.max(14, bw * prog), 14, 7);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#2e1d0e';
  ctx.beginPath();
  ctx.roundRect(bx, by + 14, bw, 14, 7);
  ctx.stroke();
  // Distance + farmer gap, small, under the bar.
  ctx.font = '700 18px system-ui, sans-serif';
  const gapTxt = world.farmerGapM < 4 ? `FARMER ${world.farmerGapM.toFixed(0)}m BEHIND!` : `${Math.floor(world.distanceM)}m · farmer ${world.farmerGapM.toFixed(0)}m back`;
  ctx.lineWidth = 4;
  ctx.strokeText(gapTxt, VIEW_W / 2, by + 50);
  ctx.fillStyle = world.farmerGapM < 4 ? '#ff6b5e' : '#fff6e3';
  ctx.fillText(gapTxt, VIEW_W / 2, by + 50);

  ctx.restore();
}

/** A small corn cob icon, drawn with shapes (no emoji dependency). */
export function drawCornIcon(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 17, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#2e1d0e';
  ctx.stroke();
  ctx.strokeStyle = '#c85f0e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-4, -11);
  ctx.lineTo(-4, 11);
  ctx.moveTo(2, -13);
  ctx.lineTo(2, 13);
  ctx.stroke();
  ctx.fillStyle = '#5d7a35';
  ctx.beginPath();
  ctx.moveTo(2, 15);
  ctx.lineTo(-6, 26);
  ctx.lineTo(9, 26);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
