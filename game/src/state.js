// Word Worm — the rules. Pure game state and the step that advances it: no DOM, no
// timers, so the same code drives the live game (main.js calls step on a clock) and the
// deterministic screenshot scenes (shots.js calls step in a loop with an autopilot).
//
// The worm is a list of segments, head first. Segment kinds: 'head', 'plain', 'knot'
// (a grey mistake) and 'letter'. The letter segments always form the tail end of the
// worm, in the order they were eaten — so the tail literally spells the word so far.

import {
  COLS, ROWS, DIRS, RUN_SECONDS, WORD_REFILL_SECONDS, MAX_TIME_SECONDS, MAX_KNOTS,
  WRONG_TIME_PENALTY, STEP_START_MS, STEP_MIN_MS, STEP_SPEEDUP_MS, LETTER_POINT_SCALE,
  WORD_BONUS_BASE, WORD_BONUS_PER_LETTER, SPEED_BONUS_MAX, SPEED_BONUS_PAR_SECONDS,
  FLAWLESS_BONUS, FIRST_WORD_LENGTH, MAX_WORD_LENGTH, FIRST_DECOYS, MAX_DECOYS,
} from './config.js';
import { makeRng, pick, randInt, shuffled } from './random.js';
import { WORDS_BY_LENGTH, LETTER_VALUES, DECOY_LETTERS } from './words.js';

export const PHASE_READY = 'ready';
export const PHASE_PLAY = 'play';
export const PHASE_OVER = 'over';

export const EVENT_NONE = 0;
export const EVENT_ATE_RIGHT = 1;
export const EVENT_ATE_WRONG = 2;
export const EVENT_WORD_DONE = 4;
export const EVENT_BIT_TAIL = 8;
export const EVENT_OVER = 16;

const cellKey = (x, y) => `${x},${y}`;

/** A fresh game in the ready phase. Nothing moves until startRun. */
export function createGame(seed) {
  return {
    rng: makeRng(seed),
    phase: PHASE_READY,
    worm: [],
    dir: 'right',
    pendingDir: null,
    word: '',
    progress: 0,
    lettersEaten: [],
    tiles: new Map(),
    score: 0,
    wordsDone: 0,
    wordsSpelled: [],
    streak: 0,
    bestStreak: 0,
    knots: 0,
    knotThisWord: false,
    wordSeconds: 0,
    timeLeft: RUN_SECONDS,
    stepMs: STEP_START_MS,
    lastWord: '',
    lastWordScore: 0,
    overReason: '',
  };
}

/** Reset everything and deal the first word. The worm starts mid-garden, facing right. */
export function startRun(game) {
  const cy = Math.floor(ROWS / 2);
  const cx = Math.floor(COLS / 3);
  game.phase = PHASE_PLAY;
  game.worm = [
    { x: cx, y: cy, kind: 'head', letter: '' },
    { x: cx - 1, y: cy, kind: 'plain', letter: '' },
    { x: cx - 2, y: cy, kind: 'plain', letter: '' },
  ];
  game.dir = 'right';
  game.pendingDir = null;
  game.score = 0;
  game.wordsDone = 0;
  game.wordsSpelled = [];
  game.streak = 0;
  game.bestStreak = 0;
  game.knots = 0;
  game.timeLeft = RUN_SECONDS;
  game.stepMs = STEP_START_MS;
  game.lastWord = '';
  game.lastWordScore = 0;
  game.overReason = '';
  dealWord(game);
}

/** The letter the worm must eat next, or '' when no word is live. */
export function nextLetter(game) {
  return game.progress < game.word.length ? game.word[game.progress] : '';
}

/** How long the next word should be, given how many are already spelled. */
function nextWordLength(game) {
  return Math.min(MAX_WORD_LENGTH, FIRST_WORD_LENGTH + game.wordsDone);
}

/**
 * Deal a word and scatter its letters plus decoys over the garden. A forced word is
 * accepted (the screenshot scenes use it); otherwise the ramp picks the length and
 * the stream picks the word.
 */
export function dealWord(game, forcedWord) {
  game.word = forcedWord || pick(game.rng, WORDS_BY_LENGTH[nextWordLength(game)]);
  game.progress = 0;
  game.lettersEaten = [];
  game.knotThisWord = false;
  game.wordSeconds = 0;
  applyKinds(game);
  scatterTiles(game);
}

/** Scatter tiles for the letters still needed, plus the ramp's count of decoys. */
export function scatterTiles(game) {
  game.tiles = new Map();
  const needed = game.word.slice(game.progress).split('');
  const decoyCount = Math.min(MAX_DECOYS, FIRST_DECOYS + game.wordsDone);
  const letters = needed.slice();
  for (let i = 0; i < decoyCount; i += 1) {
    letters.push(DECOY_LETTERS[randInt(game.rng, DECOY_LETTERS.length)]);
  }
  const head = game.worm[0];
  const onWorm = new Set(game.worm.map((s) => cellKey(s.x, s.y)));
  const free = [];
  for (let y = 0; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) {
      if (onWorm.has(cellKey(x, y))) continue;
      if (head && Math.abs(x - head.x) + Math.abs(y - head.y) < 3) continue;
      free.push({ x, y });
    }
  }
  const spots = shuffled(game.rng, free);
  letters.forEach((letter, i) => {
    const spot = spots[i % spots.length];
    game.tiles.set(cellKey(spot.x, spot.y), { x: spot.x, y: spot.y, letter });
  });
}

/**
 * Rewrite the body kinds from the run's bookkeeping: plain segments first, then the
 * grey knots, then the eaten letters in order at the tail. Positions never change —
 * only what each segment shows.
 */
function applyKinds(game) {
  const body = game.worm.slice(1);
  const letterCount = game.lettersEaten.length;
  body.forEach((seg, i) => {
    const fromTail = body.length - 1 - i;
    if (fromTail < letterCount) {
      seg.kind = 'letter';
      seg.letter = game.lettersEaten[letterCount - 1 - fromTail];
    } else if (fromTail < letterCount + game.knots) {
      seg.kind = 'knot';
      seg.letter = '';
    } else {
      seg.kind = 'plain';
      seg.letter = '';
    }
  });
}

function gameOver(game, reason) {
  game.phase = PHASE_OVER;
  game.overReason = reason;
  game.timeLeft = Math.max(0, game.timeLeft);
}

/** Finish the live word: bonuses, a clock refill, a faster worm, the next word. */
function completeWord(game) {
  const word = game.word;
  const speedBonus = Math.max(
    0,
    Math.round(SPEED_BONUS_MAX * (1 - game.wordSeconds / SPEED_BONUS_PAR_SECONDS)),
  );
  let points = WORD_BONUS_BASE + WORD_BONUS_PER_LETTER * word.length + speedBonus;
  if (!game.knotThisWord) points += FLAWLESS_BONUS;
  game.score += points;
  game.lastWord = word;
  game.lastWordScore = points;
  game.wordsDone += 1;
  game.wordsSpelled.push(word);
  game.timeLeft = Math.min(MAX_TIME_SECONDS, game.timeLeft + WORD_REFILL_SECONDS);
  game.stepMs = Math.max(STEP_MIN_MS, STEP_START_MS - game.wordsDone * STEP_SPEEDUP_MS);
  // The spelled letters pop off the tail in the celebration burst — the worm keeps
  // only its plain segments and any knots, so it stays steerable as words lengthen.
  game.worm.length -= game.lettersEaten.length;
  dealWord(game);
}

/** Queue a turn. Reversing into the worm's own neck is refused. */
export function setDirection(game, name) {
  const d = DIRS[name];
  if (!d) return;
  const cur = DIRS[game.dir];
  if (d.x === -cur.x && d.y === -cur.y) return;
  if (d.x === cur.x && d.y === cur.y) return;
  game.pendingDir = name;
}

/**
 * Advance the game one grid step (and the clock by one step's worth). Returns the
 * EVENT_* bits for what happened, so the renderer can celebrate or shake.
 */
export function step(game) {
  if (game.phase !== PHASE_PLAY) return EVENT_NONE;
  let events = EVENT_NONE;
  const dt = game.stepMs / 1000;
  game.timeLeft -= dt;
  game.wordSeconds += dt;
  if (game.timeLeft <= 0) {
    gameOver(game, 'time');
    return EVENT_OVER;
  }
  if (game.pendingDir) {
    game.dir = game.pendingDir;
    game.pendingDir = null;
  }
  const d = DIRS[game.dir];
  const head = game.worm[0];
  const nx = (head.x + d.x + COLS) % COLS;
  const ny = (head.y + d.y + ROWS) % ROWS;
  const tile = game.tiles.get(cellKey(nx, ny));

  // Biting your own tail: the tail cell itself is safe when it is about to move away
  // (not eating this step); every other body cell ties a knot and shakes the word off.
  const bodyToCheck = tile ? game.worm : game.worm.slice(0, -1);
  if (bodyToCheck.some((s) => s.x === nx && s.y === ny)) {
    game.knots += 1;
    game.streak = 0;
    game.knotThisWord = true;
    game.lettersEaten = [];
    game.progress = 0;
    applyKinds(game);
    scatterTiles(game);
    events |= EVENT_BIT_TAIL;
    if (game.knots >= MAX_KNOTS) {
      gameOver(game, 'knots');
      events |= EVENT_OVER;
    }
    return events;
  }

  game.worm.unshift({ x: nx, y: ny, kind: 'head', letter: '' });

  if (!tile) {
    game.worm.pop();
    // Kinds are positional (letters ride the tail), so they are re-derived after
    // every move — otherwise a letter would stay behind on the cell where it was
    // eaten instead of travelling with the worm.
    applyKinds(game);
    return events;
  }

  game.tiles.delete(cellKey(nx, ny));
  if (tile.letter === nextLetter(game)) {
    game.lettersEaten.push(tile.letter);
    game.progress += 1;
    game.score += (LETTER_VALUES[tile.letter] || 1) * LETTER_POINT_SCALE;
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    applyKinds(game);
    events |= EVENT_ATE_RIGHT;
    if (game.progress >= game.word.length) {
      completeWord(game);
      events |= EVENT_WORD_DONE;
    }
  } else {
    game.knots += 1;
    game.streak = 0;
    game.knotThisWord = true;
    game.timeLeft -= WRONG_TIME_PENALTY;
    applyKinds(game);
    events |= EVENT_ATE_WRONG;
    if (game.knots >= MAX_KNOTS) {
      gameOver(game, 'knots');
      events |= EVENT_OVER;
    } else if (game.timeLeft <= 0) {
      gameOver(game, 'time');
      events |= EVENT_OVER;
    }
  }
  return events;
}
