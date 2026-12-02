// Word Worm — shared tuning constants. Every number the game balances on lives here,
// so state.js (rules), render.js (drawing) and shots.js (screenshot scenes) all agree.

// The letter garden: a grid the worm crawls around. Walls wrap — the garden has no fences.
export const COLS = 16;
export const ROWS = 12;

// One run: 90 seconds on the clock. Finishing a word hands a few seconds back.
export const RUN_SECONDS = 90;
export const WORD_REFILL_SECONDS = 4;
export const MAX_TIME_SECONDS = 99;

// Lives are knots: a wrong letter (or biting your own tail) ties one grey knot in the worm.
// Three knots and the run is over, whenever they happen.
export const MAX_KNOTS = 3;
export const WRONG_TIME_PENALTY = 3;

// The worm's crawl: one grid step every STEP_START_MS, a little quicker per finished word.
export const STEP_START_MS = 185;
export const STEP_MIN_MS = 115;
export const STEP_SPEEDUP_MS = 6;

// Scoring. A letter is worth its Scrabble value times ten. A finished word adds a flat
// bonus, a speed bonus for finishing quickly, and a flawless bonus when the word was
// spelled with no knot tied during it.
export const LETTER_POINT_SCALE = 10;
export const WORD_BONUS_BASE = 25;
export const WORD_BONUS_PER_LETTER = 5;
export const SPEED_BONUS_MAX = 60;
export const SPEED_BONUS_PAR_SECONDS = 20;
export const FLAWLESS_BONUS = 50;

// Difficulty ramp: word lengths grow as words are finished, and the garden hides
// more decoy letters among the ones the word needs.
export const FIRST_WORD_LENGTH = 4;
export const MAX_WORD_LENGTH = 9;
export const FIRST_DECOYS = 4;
export const MAX_DECOYS = 10;

// Directions as grid deltas. The worm never reverses into its own neck.
export const DIRS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};
