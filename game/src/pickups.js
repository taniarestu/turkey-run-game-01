// pickups.js — corn (the second economy) and the Rest Stop draft.
// Corn is score and currency: between stages the player spends it on one
// of three cards — Feather Shield, Corn Magnet, Sprint Boots.
import { GROUND_Y, DRAFT_CARDS } from './config.js';
import { randRange } from './random.js';

/** A corn cob at screen x, y (y is its centre). */
export function makeCorn(x, y) {
  return { kind: 'corn', x, y, taken: false, bob: Math.random() * Math.PI * 2 };
}

/** An arc of corn over a jump (5 cobs) or a flat line (4 cobs). */
export function cornArc(x, high, rng) {
  const out = [];
  const n = high ? 5 : 4;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const cx = x + t * 150;
    const cy = high ? GROUND_Y - 60 - Math.sin(t * Math.PI) * 110 : GROUND_Y - 46;
    out.push(makeCorn(cx, cy));
  }
  return out;
}

/** A haystack to hide in (hold H while overlapping it). */
export function makeHaystack(x) {
  return { x, w: 96, used: false };
}

/** The three draft cards offered at a Rest Stop, with affordability marked. */
export function draftCards(corn) {
  return DRAFT_CARDS.map((c) => ({ ...c, affordable: corn >= c.cost }));
}

/** Apply a bought card to the world. Returns true when the purchase landed. */
export function buyCard(world, cardId) {
  const card = DRAFT_CARDS.find((c) => c.id === cardId);
  if (!card || world.corn < card.cost) return false;
  world.corn -= card.cost;
  if (cardId === 'shield') world.shield = true;
  if (cardId === 'magnet') world.magnet = true;
  if (cardId === 'boots') {
    world.boots = true;
    world.farmerGapM = Math.min(22, world.farmerGapM + 6);
  }
  return true;
}

/** Corn magnet: cobs drift toward the turkey when the upgrade is owned. */
export function magnetPull(world, dt) {
  if (!world.magnet) return;
  const tx = world.turkey.x;
  const ty = GROUND_Y + world.turkey.y - 30;
  for (const p of world.pickups) {
    if (p.taken) continue;
    const dx = tx - p.x;
    const dy = ty - p.y;
    const d = Math.hypot(dx, dy);
    if (d < 220 && d > 1) {
      const pull = (1 - d / 220) * 420 * dt;
      p.x += (dx / d) * pull;
      p.y += (dy / d) * pull;
    }
  }
  void randRange;
}
