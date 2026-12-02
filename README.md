# word-worm

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Iceland26/word-worm/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Iceland26/word-worm/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Word Worm** — Snake meets Scrabble. You steer a friendly worm around a letter garden. A word is dealt; its letters (plus decoys) are scattered as tiles. Eat the letters **in order** — every letter you eat joins your tail, so **your tail literally spells the word** you are building. Finish the word for letter points plus speed and flawless bonuses, get a few seconds back, and face a longer word in a busier garden. One run is 90 seconds.

## How to play

- 🎯 Eat the word's letters **in order**. The letter you need next **glows orange** (and is lit in the word card).
- 🐛 Each eaten letter rides your tail — glance at the worm and you can read your progress.
- ✕ A wrong letter ties a grey **knot**: −3 seconds and your streak breaks. **Three knots end the run.**
- 💥 Biting your own tail shakes the word off and ties a knot too.
- 🏁 Word complete = letter points (Scrabble values × 10) + word bonus + speed bonus + flawless bonus, and **+4 seconds** on the clock. Words get longer, decoys multiply, and the worm crawls faster the further you get.

## Controls

- **Arrow keys** or **WASD** to steer.
- **On-screen pad** (click / tap) for mouse players; the worm in the middle of the pad starts the run.
- **Enter** or **Space** to start and to play again.
- The garden wraps around the edges — there are no walls to crash into, only your own tail.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

No build step, no dependencies, no network: the game is the plain static site in `game/` (open `game/index.html` in a desktop browser and it just plays). `node main.ts` is the make.fun entry program — it copies `game/` and `screenshots/` to the output directory and writes the `dossier.json` the judge reads.

Screenshot scenes are deterministic: `game/index.html?shot=start|play|end&seed=1` renders the exact frames listed in `shots.json`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=006egfwh&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
