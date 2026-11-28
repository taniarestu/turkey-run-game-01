// music.js — the song's shape, per stage. The loop is a cheerful-tense
// banjo-ish line (see audio.js for the synth); this file only says which
// notes and how fast, so a stage change is one number, not a rewrite.
export const MUSIC = {
  // One bar each of C, Am, F, G — the farmyard hoedown that turns tense.
  chords: ['C', 'Am', 'F', 'G'],
  bpmByStage: [132, 142, 154],
  // Melody shape as scale degrees over the chord root (1 = root).
  melodyDegrees: [1, 1.5, 2, 1.5, 1.25, 2, 1.5, 1],
  // Stage 3 adds a driving off-beat (the kitchen chase).
  kitchenDrive: true,
};

/** Beats per minute for a stage (0..2). */
export function bpmForStage(stage) {
  return MUSIC.bpmByStage[Math.min(2, Math.max(0, stage))];
}
