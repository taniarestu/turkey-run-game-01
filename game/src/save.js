// save.js — best distance / best score and costume unlocks, in localStorage.
// The game never needs the network; the save is a plain JSON object.
import { COSTUMES, STORAGE_KEY } from './config.js';

export function loadSave() {
  const fallback = { bestM: 0, bestScore: 0, costume: 'plain', runs: 0, escaped: 0 };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

export function storeSave(save) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Private mode / no storage: the run still counts, it just is not kept.
  }
}

/** Costumes the player's best distance has unlocked. */
export function unlockedCostumes(bestM) {
  return COSTUMES.filter((c) => bestM >= c.needM);
}

/** The next costume still locked, if any. */
export function nextCostume(bestM) {
  return COSTUMES.find((c) => bestM < c.needM) || null;
}
