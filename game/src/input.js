// Word Worm — player input. Keyboard (arrows and WASD) steers, Enter or Space starts
// and restarts, and the on-screen pad steers with the mouse for players without a
// keyboard handy. Input only ever queues a direction on the game; state.js decides
// whether the turn is legal.

import { setDirection } from './state.js';

const KEY_DIRS = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'up', s: 'down', a: 'left', d: 'right',
  W: 'up', S: 'down', A: 'left', D: 'right',
};

/**
 * Wire input for `game`. `onStart` runs when the player asks to start or restart
 * (Enter, Space, or a click on a start/play-again button or pad centre).
 */
export function attachInput(game, onStart) {
  window.addEventListener('keydown', (ev) => {
    const dir = KEY_DIRS[ev.key];
    if (dir) {
      setDirection(game, dir);
      ev.preventDefault();
      return;
    }
    if (ev.key === 'Enter' || ev.key === ' ') {
      onStart();
      ev.preventDefault();
    }
  });
  document.querySelectorAll('[data-dir]').forEach((el) => {
    el.addEventListener('pointerdown', (ev) => {
      setDirection(game, el.getAttribute('data-dir'));
      ev.preventDefault();
    });
  });
  document.querySelectorAll('[data-start]').forEach((el) => {
    el.addEventListener('click', () => onStart());
  });
}
