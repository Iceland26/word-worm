// Word Worm — the entry point. Two ways in:
//  - a screenshot scene (?shot=start|play|end&seed=N): stage the deterministic frame
//    from shots.js and draw it once, with no clock running;
//  - a live game: the start screen waits for the player, then a timer steps the worm
//    at the current speed while the renderer keeps the garden on screen.

import { createGame, startRun, step, PHASE_PLAY, PHASE_OVER } from './state.js';
import {
  EVENT_ATE_WRONG, EVENT_WORD_DONE, EVENT_BIT_TAIL, EVENT_OVER,
} from './state.js';
import { createRenderer, SCREEN_START, SCREEN_PLAY, SCREEN_END } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const renderer = createRenderer();

if (params.has('shot')) {
  const seed = Number.parseInt(params.get('seed') || '1', 10) || 1;
  const { game, screen } = stageShot(params.get('shot'), seed);
  renderer.render(game, screen);
} else {
  // Live play seeds from the clock; the deterministic scenes above never do.
  const game = createGame((Date.now() % 2147483646) + 1);
  startRun(game); // a live garden behind the start panel; begin() deals a fresh run
  let screen = SCREEN_START;
  let timer = null;

  const draw = () => renderer.render(game, screen);

  const tick = () => {
    const events = step(game);
    if (events & EVENT_WORD_DONE) {
      renderer.banner(`${game.lastWord}!  +${game.lastWordScore}`);
      renderer.burst(game);
    }
    if (events & (EVENT_ATE_WRONG | EVENT_BIT_TAIL)) renderer.shake();
    if ((events & EVENT_OVER) || game.phase === PHASE_OVER) {
      screen = SCREEN_END;
      timer = null;
      draw();
      return;
    }
    draw();
    timer = setTimeout(tick, game.stepMs);
  };

  const begin = () => {
    if (screen === SCREEN_PLAY) return;
    if (timer !== null) clearTimeout(timer);
    startRun(game);
    screen = SCREEN_PLAY;
    draw();
    timer = setTimeout(tick, game.stepMs);
  };

  attachInput(game, begin);
  draw();
}
