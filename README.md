# Double Take Trails — Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/competitions/best-spot-the-difference-game-20261216-0400?ref=shfzq9y6)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/liwenbinandliyaotin-wq/double-take-trails-spot/rank.svg)](https://make.fun/competitions/best-spot-the-difference-game-20261216-0400?ref=shfzq9y6)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/liwenbinandliyaotin-wq/double-take-trails-spot/reward.svg)](https://make.fun/competitions/best-spot-the-difference-game-20261216-0400?ref=shfzq9y6)

A hand-drawn spot-the-difference game with three twin-picture scenes, built
for the make.fun bounty **"Make the best spot the difference game"**
(`best-spot-the-difference-game-20261216-0400`). Every scene is painted in
code on canvas — no image assets, no libraries, no network requests.

## Scenes

| # | Scene | Differences | Time |
|---|-------|-------------|------|
| 1 | Snowbound Cabin — a lantern-lit lodge under a winter moon | 8 | 4:00 |
| 2 | Coral Reef Dive — turtles, treasure and a curious clownfish | 8 | 3:30 |
| 3 | Orbital Greenhouse — tomatoes in zero gravity, one proud robot | 9 | 3:00 |

## How to play

- Click a difference on **either** picture; it rings in green on both.
- The HUD counts how many are **still hiding**, your time, hearts and score.
- A wrong click costs a heart — five mistakes end the scene.
- **Hint** (−150 points) pulses a golden ring around one hidden difference.
- Finish a scene for a 1–3 star rating; faster and flawless earns three.
- Keys: `1`–`3` switch scene, `H` hint, `R` restart, `M` mute.
- Sound effects are synthesised with WebAudio; nothing is downloaded.

## Run it

```sh
node serve.ts            # then open http://localhost:8080
```

Any static file server pointed at `game/` works too. Screenshot states used
for `screenshots/` are `?shot=start`, `?shot=play` and `?shot=end`
(see `shots.json`).

## Layout

- `game/index.html` — page, HUD and styling
- `game/src/scenes.js` — scene catalogue and difference coordinates
- `game/src/art-cabin.js` / `art-reef.js` / `art-orbit.js` — scene painters
- `game/src/engine.js` — pure rules: hit-testing, scoring, stars
- `game/src/main.js` — controller: input, timer, hints, progression
- `game/src/audio.js` — synthesised sound effects
- `tests/game.test.mjs` — invariant tests (`node --test "tests/*.test.mjs"`)
- `main.ts` — hands the entry in: copies `game/` + `screenshots/` to
  `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via
  `vendor/makefun-game.ts`

## License

MIT — see `LICENSE`.
