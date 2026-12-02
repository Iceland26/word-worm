// Word Worm — a tiny seeded random number generator (mulberry32) plus the handful of
// helpers the game picks with. A run built on a seed always deals the same words, the
// same garden and the same decoys, which is what makes the screenshot scenes in
// shots.js come out identical every time they are rendered.

/** A generator function: call it for the next float in [0, 1). Same seed, same stream. */
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A whole number in [0, n). */
export function randInt(rng, n) {
  return Math.floor(rng() * n);
}

/** One item from a list, chosen by the stream. */
export function pick(rng, list) {
  return list[randInt(rng, list.length)];
}

/** A shuffled copy of a list (the original is left alone). */
export function shuffled(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = randInt(rng, i + 1);
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}
