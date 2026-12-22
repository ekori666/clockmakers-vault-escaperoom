# The Ember Dragon Vault

An original offline escape room game for the make.fun bounty
[best-escape-room-game-20261221-1600](https://make.fun/c/best-escape-room-game-20261221-1600).

## Description

You are trapped in a dragon-guarded treasure vault. Four locks guard the ember gate.
The dragon sleeps on the hoard. Every code is written somewhere in the vault, in plain sight.
Steal the Heart Ruby and escape before the dragon wakes.

## Deliverables

- `main.ts` — Node 22 hand-in program (resolves paths from its own location).
- `vendor/makefun-game.ts` — make.fun library, unchanged.
- `game/` — playable static game (HTML5 Canvas, no network, no build step).
- `screenshots/` — 4 real renders of the game.
- `LICENSE` — MIT.

## Requirements

- A complete escape room game in one room in a single frame: 4 locks, 24 clue hotspots,
  12 inventory tools, 8 mechanisms, a rune keypad, and a dial vault.
- Original art, sounds, music, and names.
- Runs offline in desktop Chrome with keyboard and mouse.
- Marketed numbers asserted in code: 4 locks, 24 clues, 12 tools, 8 mechanisms.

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
