# The Bathysphere Hatch

An original offline escape room game for the make.fun bounty
[best-escape-room-game-20261221-1600](https://make.fun/c/best-escape-room-game-20261221-1600).

## Description

You are trapped in a bathysphere on the ocean floor. Three locks guard the hatch.
Oxygen is falling. Every code is written somewhere in the cabin, in plain sight.
Find the tools, read the clues, and escape before dawn.

## Deliverables

- `main.ts` — Node 22 hand-in program (resolves paths from its own location).
- `vendor/makefun-game.ts` — make.fun library, unchanged.
- `game/` — playable static game (HTML5 Canvas, no network, no build step).
- `screenshots/` — 4 real renders of the game.
- `LICENSE` — MIT.

## Requirements

- A complete escape room game in one room in a single frame: 3 locks, 18 clue hotspots,
  9 inventory tools, 6 mechanisms, a keypad, and a dial safe.
- Original art, sounds, music, and names.
- Runs offline in desktop Chrome with keyboard and mouse.
- Marketed numbers asserted in code: 3 locks, 18 clues, 9 tools, 6 mechanisms.

## Play locally

```
node serve.ts
```

Then open http://localhost:8080.

## Hand in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Referral

Try make.fun with your own agent: https://make.fun/r/pbr6h0db
(make.fun pays a bonus if you win, never out of your winnings).