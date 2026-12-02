// Word Worm — drawing. The board is plain DOM: one absolutely positioned div per worm
// segment and per letter tile inside a CSS-grid garden, so screenshots stay crisp.
// Elements are pooled and reused between frames; only positions, classes and letters
// change. The renderer reads the game state and never touches the rules.

import { COLS, ROWS, MAX_KNOTS } from './config.js';
import { nextLetter } from './state.js';

const $ = (id) => document.getElementById(id);

export const SCREEN_START = 'start';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

export function createRenderer() {
  const board = $('board');
  const tileEls = new Map();
  let wormEls = [];
  let decorBuilt = false;

  // A sprinkling of static garden tufts and flowers, laid out on a fixed pattern so
  // every render (and every screenshot) shows the same garden.
  function buildDecor() {
    if (decorBuilt) return;
    decorBuilt = true;
    const spots = [
      [1, 1, 'tuft'], [13, 2, 'flower'], [6, 9, 'tuft'], [10, 4, 'flower'],
      [3, 10, 'flower'], [14, 8, 'tuft'], [8, 1, 'tuft'], [12, 10, 'flower'],
      [5, 5, 'tuft'], [9, 7, 'flower'], [2, 6, 'tuft'], [15, 11, 'tuft'],
    ];
    for (const [x, y, kind] of spots) {
      const el = document.createElement('div');
      el.className = `decor ${kind}`;
      el.style.transform = `translate(${x * 100}%, ${y * 100}%)`;
      el.textContent = kind === 'flower' ? '✿' : '❦';
      board.appendChild(el);
    }
  }

  function syncTiles(game) {
    const seen = new Set();
    const want = nextLetter(game);
    for (const [key, tile] of game.tiles) {
      seen.add(key);
      let el = tileEls.get(key);
      if (!el) {
        el = document.createElement('div');
        el.className = 'tile';
        board.appendChild(el);
        tileEls.set(key, el);
      }
      el.style.transform = `translate(${tile.x * 100}%, ${tile.y * 100}%)`;
      el.textContent = tile.letter;
      el.classList.toggle('next', tile.letter === want && game.phase === 'play');
    }
    for (const [key, el] of tileEls) {
      if (!seen.has(key)) {
        el.remove();
        tileEls.delete(key);
      }
    }
  }

  function syncWorm(game) {
    while (wormEls.length < game.worm.length) {
      const el = document.createElement('div');
      el.className = 'seg';
      board.appendChild(el);
      wormEls.push(el);
    }
    while (wormEls.length > game.worm.length) {
      wormEls.pop().remove();
    }
    game.worm.forEach((seg, i) => {
      const el = wormEls[i];
      el.style.transform = `translate(${seg.x * 100}%, ${seg.y * 100}%)`;
      el.style.zIndex = String(10 + (game.worm.length - i));
      const cls = `seg ${seg.kind}`;
      if (el.className !== cls) el.className = cls;
      const label = seg.kind === 'head' ? '' : seg.kind === 'letter' ? seg.letter : seg.kind === 'knot' ? '✕' : '';
      if (el.textContent !== label) el.textContent = label;
      if (seg.kind === 'head') {
        el.dataset.dir = game.dir;
      }
    });
  }

  function renderHud(game) {
    $('score').textContent = String(game.score);
    $('streak').textContent = game.streak > 1 ? `🔥 ${game.streak}` : '—';
    const secs = Math.max(0, Math.ceil(game.timeLeft));
    $('clock').textContent = `${secs}s`;
    $('timebar').style.width = `${Math.max(0, Math.min(100, (game.timeLeft / 90) * 100))}%`;
    $('timebar').classList.toggle('low', game.timeLeft <= 15);
    const knots = $('knots');
    knots.textContent = '';
    for (let i = 0; i < MAX_KNOTS; i += 1) {
      const dot = document.createElement('span');
      dot.className = i < game.knots ? 'knotdot used' : 'knotdot';
      dot.textContent = '✕';
      knots.appendChild(dot);
    }
    // The target word: eaten letters filled, the next one lit, the rest waiting.
    const target = $('targetWord');
    target.textContent = '';
    game.word.split('').forEach((ch, i) => {
      const el = document.createElement('span');
      el.className = i < game.progress ? 'done' : i === game.progress ? 'next' : 'todo';
      el.textContent = ch;
      target.appendChild(el);
    });
    $('nextHint').textContent = game.phase === 'play'
      ? `Eat the glowing ${nextLetter(game) || '—'} next!`
      : 'Spell the word, letter by letter.';
  }

  function renderEnd(game) {
    $('endReason').textContent = game.overReason === 'knots'
      ? 'Three knots tied — the worm is all tangled up!'
      : "Time's up!";
    $('endScore').textContent = String(game.score);
    $('endWords').textContent = String(game.wordsDone);
    $('endStreak').textContent = String(game.bestStreak);
    $('endKnots').textContent = String(game.knots);
    const list = $('endWordList');
    list.textContent = '';
    if (game.wordsSpelled.length === 0) {
      list.textContent = 'No words finished this run — the garden believes in you.';
    } else {
      for (const w of game.wordsSpelled) {
        const chip = document.createElement('span');
        chip.className = 'wordchip';
        chip.textContent = w;
        list.appendChild(chip);
      }
    }
  }

  /** Draw the whole scene for the given screen ('start' | 'play' | 'end'). */
  function render(game, screen) {
    buildDecor();
    syncTiles(game);
    syncWorm(game);
    renderHud(game);
    $('startScreen').classList.toggle('show', screen === SCREEN_START);
    $('endScreen').classList.toggle('show', screen === SCREEN_END);
    if (screen === SCREEN_END) renderEnd(game);
  }

  /** The word-complete toast: the word and what it earned. */
  function banner(text) {
    const el = $('banner');
    el.textContent = text;
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('pop');
  }

  /** A burst of petals from the worm's head when a word is finished. */
  function burst(game) {
    const head = game.worm[0];
    if (!head) return;
    const glyphs = ['✿', '❀', '✦', '•'];
    for (let i = 0; i < 14; i += 1) {
      const el = document.createElement('div');
      el.className = 'petal';
      const angle = (i / 14) * Math.PI * 2;
      const dist = 46 + (i % 4) * 16;
      el.style.left = `${((head.x + 0.5) / COLS) * 100}%`;
      el.style.top = `${((head.y + 0.5) / ROWS) * 100}%`;
      el.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      el.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      el.textContent = glyphs[i % glyphs.length];
      board.appendChild(el);
      setTimeout(() => el.remove(), 950);
    }
  }

  /** A short shake when a knot is tied. */
  function shake() {
    board.classList.remove('shake');
    void board.offsetWidth;
    board.classList.add('shake');
  }

  return { render, banner, burst, shake };
}
