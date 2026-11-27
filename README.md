[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/bisnanjp01-spec/turkey-run-game-01-entry/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/bisnanjp01-spec/turkey-run-game-01-entry/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

# Pardon Run — Giblet's Great Escape

A turkey escape game for the [make.fun turkey-run-game-01 bounty](https://make.fun/bounty/turkey-run-game-01).

Thanksgiving dinner is at 6pm. **Do not be it.** You are Giblet, a turkey
with somewhere better to be. Outrun Farmer Bram across 3000 metres — farmyard
at dawn, cornfield, barn, kitchen garden at dusk, wild woods at night — and
earn your pardon.

## Why it is deep, not just a runner

- **A farmer with moods, not a timer.** Farmer Bram CHASES, HUNTS you down
  after every stumble, SEARCHES when a decoy or haystack fools him, SPRINTS
  when the gap gets small, and finally GIVES UP in the last metres of the
  woods. The gap meter is the duel: every corn, near-miss and trick pulls
  you away; every hit lets him close in.
- **Five legs, five moods.** Each 600 m leg has its own palette, scenery,
  hint and obstacle mix — and Bram gets faster and less patient every leg.
- **Nine dangers, each with its own dodge.** Fences, hay bales and pumpkins
  (jump), gravy puddles (slide), rakes, snap traps, the farm dog (jump it
  mid-leap), the glowing oven (jump) and the swinging carving knife (time it).
- **Five power-ups with real choices.** Golden corn (score + gap), feather
  shield (block one hit), hot sauce (smash through anything for 3 s), decoy
  turkey (send Bram chasing the wrong bird) and haystack hide (press H to
  vanish while he searches).
- **Systems that compound.** Near-miss combos, a leg-clear bonus, dash
  stamina, a persistent best score, and a high-score chase that makes every
  run worth one more go.
- **Complete:** title screen, HUD (score, distance, hearts, farmer gap,
  combo, stamina), leg banners, pause, caught and escaped end screens with
  stats and instant restart — plus synthesized WebAudio sound (gobble, jump,
  alarm, fanfare) with no audio files at all.

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts`, then
http://localhost:8901/game/). No network request is made; every pixel is
drawn in code and every sound is synthesized.

| Key / mouse | Action |
| --- | --- |
| Space / ↑ / W / click | Jump (twice = double jump) |
| ↓ / S / low click | Slide |
| Shift / X / double-click | Dash through danger (costs stamina) |
| H | Hide in a haystack (when you hold one) |
| P / Esc | Pause · M — mute · R — restart |

## Structure

- `game/index.html` — the page; loads the game as ES modules.
- `game/src/config.js` — tuning, legs, obstacle and power-up tables.
- `game/src/rng.js` — seeded RNG for deterministic replays.
- `game/src/audio.js` — WebAudio synth sound bank, no audio files.
- `game/src/input.js` — keyboard + mouse, one action queue.
- `game/src/farmer.js` — Farmer Bram's pursuit AI (CHASE/HUNT/SEARCH/SPRINT/GIVEUP).
- `game/src/obstacles.js` — distance-timed spawning and collisions.
- `game/src/powerups.js` — power-up spawning, pickup and effects.
- `game/src/world.js` — legs, distance, speed, scrolling scenery.
- `game/src/render.js` — all canvas drawing: turkey, farmer, farm, HUD, screens.
- `game/src/game.js` — state machine, turkey physics, scoring, lives, combo.
- `game/src/shots.js` — deterministic screenshot staging (`?shot=`).
- `game/src/main.js` — boot and animation loop.
- `main.ts` — entry program: copies `game/` + `screenshots/` to the output
  directory and writes `dossier.json` with `buildDossier`.
- `serve.ts` — tiny static server for local playtesting.
- `screenshots/` — four real renders of the game's own code (see `shots.json`).

## License

MIT — see [LICENSE](LICENSE).
