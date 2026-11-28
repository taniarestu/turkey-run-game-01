// config.js — every tuning number for TURKEY RUN: Gobble Dash in one place.
// Change a number here and the whole game retunes; no magic numbers elsewhere.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;

// The turkey's lane: it can shuffle left/right inside this band to dodge knives.
export const TURKEY_X_MIN = 130;
export const TURKEY_X_MAX = 470;
export const TURKEY_X_HOME = 250;

// Turkey physics (pixels, seconds).
export const GRAVITY = 2700;
export const JUMP_VELOCITY = -980;
export const RUN_SPEED_X = 300; // left/right shuffle speed
export const COYOTE_TIME = 0.12; // seconds after leaving ground a jump still counts
export const JUMP_BUFFER = 0.12; // seconds a pressed jump is remembered
export const SLIDE_TIME = 0.5; // seconds a slide lasts

// Turkey hitbox (standing). Sliding halves the height.
export const TURKEY_W = 64;
export const TURKEY_H = 66;
export const TURKEY_SLIDE_H = 30;

// The run: 3 stages of 400 m each, 1200 m to the kitchen door.
export const STAGE_LENGTH_M = 400;
export const STAGE_COUNT = 3;
export const TOTAL_DISTANCE_M = STAGE_LENGTH_M * STAGE_COUNT;
export const PX_PER_M = 12; // world scroll: 12 px = 1 m

// Base scroll speed per stage (px/s) and the sawtooth ramp inside a stage.
export const STAGE_SPEED = [300, 360, 430];
export const SPEED_RAMP_PER_100M = 0.09; // +9% speed per 100 m inside a stage
export const SPRINT_BOOTS_BONUS = 0.12; // +12% speed while Sprint Boots are owned

// Reaction window: the smallest gap between hazards, in seconds of travel time.
export const MIN_REACTION_S = 0.32; // always >= 0.25 s, even at top speed
export const MIN_GAP_PX = 170;

// The farmer: gap in metres behind the turkey. 0 m = caught.
export const FARMER_START_GAP_M = 16;
export const FARMER_MAX_GAP_M = 22;
export const FARMER_CLOSE_M = 4; // below this the screen warns HE'S CLOSE
export const FARMER_HIT_PENALTY_M = 3.5; // metres the farmer gains on a hit
export const FARMER_RECOVER_M_S = 0.45; // metres/s the gap reopens while running clean
export const FARMER_SEARCH_TIME_S = 2.4; // how long the farmer hunts a haystack

// Health and scoring.
export const MAX_HEARTS = 3;
export const INVULN_TIME_S = 1.5;
export const CORN_SCORE = 10;
export const NEAR_MISS_SCORE = 50;
export const COMBO_WINDOW_S = 3.0;
export const COMBO_MAX = 5;

// Rest Stop draft cards (pick 1 of 3 between stages; corn is the currency).
export const DRAFT_CARDS = [
  { id: 'shield', name: 'Feather Shield', cost: 15, blurb: 'Blocks the next hit. One use.' },
  { id: 'magnet', name: 'Corn Magnet', cost: 12, blurb: 'Corn flies to you for the rest of the run.' },
  { id: 'boots', name: 'Sprint Boots', cost: 10, blurb: '+12% speed. The farmer falls 6 m back.' },
];
export const FREE_SNACK_HEAL = 1; // Gobble Snack when no card is affordable

// Costume unlocks, by best distance (localStorage).
export const COSTUMES = [
  { id: 'plain', name: 'Plain Feathers', needM: 0 },
  { id: 'pilgrim', name: 'Pilgrim Hat', needM: 400 },
  { id: 'chef', name: 'Chef Hat', needM: 800 },
  { id: 'golden', name: 'Golden Feathers', needM: 1200 },
];

// Presentation.
export const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
export const TITLE = 'TURKEY RUN: Gobble Dash';
export const TITLE_NUMBERS = '3 STAGES · 1 FARMER · 0 DINNERS';
export const STORAGE_KEY = 'turkey-run-gobble-dash-v1';
