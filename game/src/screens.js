// screens.js — title, Rest Stop draft, caught, escaped, pause.
// Big system-ui bold type, high contrast, no custom bitmap font.
// The victory screen leads with 3–4 HERO metrics in very large type;
// the full statistics sit below, smaller, as secondary detail.
import { VIEW_W, VIEW_H, TITLE, TITLE_NUMBERS, MAX_HEARTS } from './config.js';
import { STAGES } from './stages.js';
import { draftCards } from './pickups.js';
import { unlockedCostumes, nextCostume } from './save.js';
import { drawCornIcon } from './hud.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(46, 29, 14, 0.82)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#f2c14e';
  ctx.stroke();
}

function bigText(ctx, text, x, y, size, fill, outline = 8) {
  ctx.font = `900 ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = outline;
  ctx.strokeStyle = '#2e1d0e';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

function smallText(ctx, text, x, y, size, fill) {
  ctx.font = `700 ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#2e1d0e';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

/** Title screen: the promise, the numbers, the turkey, the farmer. */
export function drawTitle(ctx, world, save) {
  ctx.save();
  ctx.fillStyle = 'rgba(46, 29, 14, 0.25)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  bigText(ctx, 'TURKEY RUN', VIEW_W / 2, 150, 92, '#f2a541');
  bigText(ctx, 'Gobble Dash', VIEW_W / 2, 232, 64, '#fff6e3');
  smallText(ctx, TITLE_NUMBERS, VIEW_W / 2, 296, 30, '#f2c14e');
  smallText(ctx, 'A turkey escapes Thanksgiving dinner. The farmer is coming.', VIEW_W / 2, 340, 22, '#fff6e3');

  // Controls, plain and short.
  smallText(ctx, 'SPACE / CLICK — jump      DOWN — slide      H — hide in hay', VIEW_W / 2, 396, 20, '#f7ead2');
  smallText(ctx, 'LEFT / RIGHT — dodge      M — mute      P — pause', VIEW_W / 2, 426, 20, '#f7ead2');

  // Costume line: what is unlocked, what is next (proof the unlock exists).
  const unlocked = unlockedCostumes(save.bestM);
  const next = nextCostume(save.bestM);
  const costumeName = (world.costume || 'plain');
  smallText(
    ctx,
    `COSTUME: ${costumeName.toUpperCase()}  (C to change · ${unlocked.length} unlocked${next ? ` · next: ${next.name} at ${next.needM}m` : ' · all unlocked!'})`,
    VIEW_W / 2, 470, 18, '#f2c14e',
  );

  if (save.bestM > 0) {
    smallText(ctx, `BEST: ${save.bestM}m · ${save.bestScore} pts · ${save.escaped} escapes`, VIEW_W / 2, 500, 20, '#fff6e3');
  }

  // The big start button.
  ctx.fillStyle = '#d92b1f';
  ctx.beginPath();
  ctx.roundRect(VIEW_W / 2 - 170, 540, 340, 74, 16);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#fff6e3';
  ctx.stroke();
  bigText(ctx, '▶  START RUN', VIEW_W / 2, 578, 34, '#fff6e3', 6);
  smallText(ctx, 'or press SPACE', VIEW_W / 2, 640, 18, '#f7ead2');
  ctx.restore();
}

/** Rest Stop: pick 1 of 3 cards between stages (corn is the currency). */
export function drawRestStop(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(46, 29, 14, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  bigText(ctx, 'REST STOP', VIEW_W / 2, 90, 64, '#f2c14e');
  const next = STAGES[world.restStage];
  smallText(ctx, `Stage ${world.restStage} done — ${next.name} is next. Spend your corn (pick 1):`, VIEW_W / 2, 150, 22, '#fff6e3');

  const cards = draftCards(world.corn);
  const cw = 300;
  const gap = 30;
  const totalW = cards.length * cw + (cards.length - 1) * gap;
  const x0 = (VIEW_W - totalW) / 2;
  world.restCardRects = [];
  cards.forEach((card, i) => {
    const x = x0 + i * (cw + gap);
    const y = 200;
    const afford = card.affordable;
    ctx.fillStyle = afford ? 'rgba(255, 246, 227, 0.96)' : 'rgba(120, 100, 80, 0.9)';
    ctx.beginPath();
    ctx.roundRect(x, y, cw, 260, 16);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = afford ? '#e8821e' : '#6b5a44';
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#2e1d0e';
    ctx.font = '900 26px system-ui, sans-serif';
    ctx.fillText(card.name, x + cw / 2, y + 52);
    ctx.font = '700 19px system-ui, sans-serif';
    wrapText(ctx, card.blurb, x + cw / 2, y + 108, cw - 36, 26);
    // Price, with a drawn corn icon.
    drawCornIcon(ctx, x + cw / 2 - 40, y + 190);
    ctx.font = '900 30px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${card.cost}`, x + cw / 2 - 22, y + 190);
    ctx.textAlign = 'center';
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.fillStyle = afford ? '#3f8f3a' : '#d92b1f';
    ctx.fillText(afford ? `PRESS ${i + 1} — BUY` : 'NOT ENOUGH CORN', x + cw / 2, y + 232);
    world.restCardRects.push({ x, y, w: cw, h: 260, id: card.id, affordable: afford });
  });

  // The free snack, for a run that could afford nothing.
  if (!cards.some((c) => c.affordable)) {
    smallText(ctx, 'No card affordable — take the free Gobble Snack instead: +1 heart (press 0)', VIEW_W / 2, 500, 20, '#f2c14e');
  }
  smallText(ctx, `Your corn: ${world.corn}  ·  Hearts: ${world.hearts}/${MAX_HEARTS}`, VIEW_W / 2, 540, 20, '#fff6e3');
  smallText(ctx, 'Click a card or press 1 / 2 / 3', VIEW_W / 2, 580, 18, '#f7ead2');
  ctx.restore();
}

function wrapText(ctx, text, cx, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, cx, yy);
      line = w;
      yy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, cx, yy);
}

/** Caught screen: the farmer got his dinner. Restart is one key away. */
export function drawCaught(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(60, 10, 5, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  bigText(ctx, 'CAUGHT!', VIEW_W / 2, 170, 96, '#ff6b5e');
  smallText(ctx, 'The farmer got his Thanksgiving dinner. This time.', VIEW_W / 2, 250, 24, '#fff6e3');
  smallText(ctx, `${Math.floor(world.distanceM)}m · ${world.score} pts · ${world.cornCollected} corn · ${world.nearMisses} near-misses`, VIEW_W / 2, 310, 24, '#f2c14e');
  smallText(ctx, `Best: ${world.saveBestM}m`, VIEW_W / 2, 350, 20, '#fff6e3');
  ctx.fillStyle = '#d92b1f';
  ctx.beginPath();
  ctx.roundRect(VIEW_W / 2 - 170, 420, 340, 74, 16);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#fff6e3';
  ctx.stroke();
  bigText(ctx, '↻  RUN AGAIN', VIEW_W / 2, 458, 32, '#fff6e3', 6);
  smallText(ctx, 'or press R', VIEW_W / 2, 530, 18, '#f7ead2');
  ctx.restore();
}

/** Escaped screen: hero metrics huge, full stats below, smaller. */
export function drawEscaped(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 60, 20, 0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  bigText(ctx, 'ESCAPED!', VIEW_W / 2, 110, 96, '#f2c14e');
  smallText(ctx, 'Out the kitchen door — no dinner tonight. The turkey lives!', VIEW_W / 2, 180, 24, '#fff6e3');

  // HERO metrics: 4 numbers, very large.
  const heroes = [
    { v: `${Math.floor(world.distanceM)}m`, l: 'DISTANCE' },
    { v: `${world.score}`, l: 'SCORE' },
    { v: `${world.cornCollected}`, l: 'CORN' },
    { v: `${world.nearMisses}`, l: 'NEAR-MISS' },
  ];
  const hw = 240;
  const gap = 24;
  const totalW = heroes.length * hw + (heroes.length - 1) * gap;
  const x0 = (VIEW_W - totalW) / 2;
  heroes.forEach((h, i) => {
    const x = x0 + i * (hw + gap);
    panel(ctx, x, 220, hw, 150);
    ctx.textAlign = 'center';
    ctx.font = '900 52px system-ui, sans-serif';
    ctx.fillStyle = '#f2c14e';
    ctx.fillText(h.v, x + hw / 2, 285);
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.fillStyle = '#fff6e3';
    ctx.fillText(h.l, x + hw / 2, 335);
  });

  // Full statistics, secondary, smaller, below.
  const mins = Math.floor(world.time / 60);
  const secs = Math.floor(world.time % 60).toString().padStart(2, '0');
  smallText(ctx, `Time ${mins}:${secs}  ·  Jumps ${world.stats.jumps}  ·  Slides ${world.stats.slides}  ·  Hides ${world.stats.hides}`, VIEW_W / 2, 420, 20, '#f7ead2');
  smallText(ctx, `Hearts left ${world.hearts}/${MAX_HEARTS}  ·  Combo best x${Math.max(1, world.combo)}  ·  Best distance ${world.saveBestM}m`, VIEW_W / 2, 452, 20, '#f7ead2');
  smallText(ctx, world.saveBestScore > 0 ? `Best score ${world.saveBestScore} pts` : '', VIEW_W / 2, 484, 20, '#f7ead2');

  ctx.fillStyle = '#3f8f3a';
  ctx.beginPath();
  ctx.roundRect(VIEW_W / 2 - 170, 530, 340, 74, 16);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#fff6e3';
  ctx.stroke();
  bigText(ctx, '↻  RUN AGAIN', VIEW_W / 2, 568, 32, '#fff6e3', 6);
  smallText(ctx, 'or press R', VIEW_W / 2, 640, 18, '#f7ead2');
  ctx.restore();
}

/** Pause overlay. */
export function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(46, 29, 14, 0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  bigText(ctx, 'PAUSED', VIEW_W / 2, 300, 72, '#fff6e3');
  smallText(ctx, 'Press P to keep running', VIEW_W / 2, 380, 22, '#f7ead2');
  ctx.restore();
}

export { TITLE };
