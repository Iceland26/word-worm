// Word Worm — the screenshot scenes behind ?shot=start|play|end&seed=N. Each scene
// builds a real game on the seed and plays the real rules forward with a simple
// autopilot, so the frame is an honest moment of play and the same seed always
// produces the same frame.

import { COLS, ROWS, DIRS } from './config.js';
import {
  createGame, startRun, dealWord, step, setDirection, nextLetter,
  PHASE_PLAY, EVENT_WORD_DONE,
} from './state.js';
import { SCREEN_START, SCREEN_PLAY, SCREEN_END } from './render.js';

const DIR_NAMES = ['up', 'right', 'down', 'left'];
const REVERSE = { up: 'down', down: 'up', left: 'right', right: 'left' };

/** Toroidal Manhattan distance — the garden wraps, so measure through the fences. */
function distance(ax, ay, bx, by) {
  const dx = Math.min(Math.abs(ax - bx), COLS - Math.abs(ax - bx));
  const dy = Math.min(Math.abs(ay - by), ROWS - Math.abs(ay - by));
  return dx + dy;
}

/**
 * One autopilot decision: head for the nearest tile showing the next needed letter,
 * never into the body and never onto a wrong letter when a safer step exists.
 */
function autopilot(game) {
  const head = game.worm[0];
  const want = nextLetter(game);
  let target = null;
  let targetDist = Infinity;
  for (const tile of game.tiles.values()) {
    if (tile.letter !== want) continue;
    const d = distance(head.x, head.y, tile.x, tile.y);
    if (d < targetDist) {
      targetDist = d;
      target = tile;
    }
  }
  if (!target) return;
  const bodyCells = new Set(game.worm.slice(0, -1).map((s) => `${s.x},${s.y}`));
  let best = null;
  let bestCost = Infinity;
  for (const name of DIR_NAMES) {
    if (name === REVERSE[game.dir]) continue;
    const d = DIRS[name];
    const nx = (head.x + d.x + COLS) % COLS;
    const ny = (head.y + d.y + ROWS) % ROWS;
    let cost = distance(nx, ny, target.x, target.y);
    if (bodyCells.has(`${nx},${ny}`)) cost += 100;
    const stepped = game.tiles.get(`${nx},${ny}`);
    if (stepped && stepped.letter !== want) cost += 60;
    if (name === game.dir) cost -= 0.5;
    if (cost < bestCost) {
      bestCost = cost;
      best = name;
    }
  }
  if (best) setDirection(game, best);
}

/** Play with the autopilot until `until(game)` holds or the step budget runs out. */
function playUntil(game, until, budget) {
  let steps = 0;
  while (game.phase === PHASE_PLAY && !until(game) && steps < budget) {
    autopilot(game);
    step(game);
    steps += 1;
  }
  return steps;
}

/**
 * Set the game to the named scene and return the screen to draw over it.
 *  start — a fresh garden behind the title and how-to panel.
 *  play  — mid-word: FROG is already spelled, and the tail reads PLA– chasing the
 *          glowing N of PLANET, with score, streak and clock all live.
 *  end   — a finished run: four words spelled, then the clock ran out.
 */
export function stageShot(name, seed) {
  const game = createGame(seed);
  startRun(game);
  if (name !== 'play' && name !== 'end') {
    playUntil(game, () => false, 5);
    return { game, screen: SCREEN_START };
  }
  dealWord(game, 'FROG');
  playUntil(game, (g) => g.wordsDone >= 1, 500);
  if (name === 'play') {
    dealWord(game, 'PLANET');
    playUntil(game, (g) => g.progress >= 3, 500);
    // Close in on the glowing next letter so the chase reads in a single frame:
    // keep playing (real rules, same autopilot) until the head is two cells away.
    let target = null;
    for (const tile of game.tiles.values()) {
      if (tile.letter === nextLetter(game)) { target = tile; break; }
    }
    if (target) {
      const tx = target.x;
      const ty = target.y;
      playUntil(game, (g) => distance(g.worm[0].x, g.worm[0].y, tx, ty) <= 2, 16);
    }
    game.timeLeft = 63;
    return { game, screen: SCREEN_PLAY };
  }
  const laterWords = ['APPLE', 'PLANET', 'GARDEN'];
  let expected = 1; // FROG is already spelled.
  for (const word of laterWords) {
    if (game.phase !== PHASE_PLAY) break;
    expected += 1;
    dealWord(game, word);
    playUntil(game, (g) => g.wordsDone >= expected, 600);
    if (game.wordsDone < expected) break;
  }
  if (game.phase === PHASE_PLAY) {
    game.timeLeft = 0.01;
    step(game);
  }
  return { game, screen: SCREEN_END };
}
