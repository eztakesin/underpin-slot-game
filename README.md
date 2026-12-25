# Underpin Slot Game — 3×3

A playable 3×3 slot game built for the Underpin Services assignment (due 27 Dec 2026).

**▶ Play (WebGL-equivalent build): https://eztakesin.github.io/underpin-slot-game/**

The playable build is an HTML5/JavaScript port that runs in any browser with no
install — the same delivery target as a Unity WebGL build. The game logic is
structured after a Unity project (see Architecture), and the equivalent C#
scripts for a Unity scene are included under `Assets/Scripts/` so the project
can be recreated in Unity and exported to WebGL from the same design.

## Features

- 3×3 reel grid with animated spinning reels and staggered stops
- 5 paylines: 3 horizontal rows + 2 diagonals
- Balance (starts at 1,000 credits), adjustable bet (10 / 25 / 50 / 100)
- Weighted random symbols: 🍒 🍋 🔔 ⭐ 💎 7️⃣
- Paytable: three-of-a-kind on a payline pays bet × symbol multiplier
  (🍒×5, 🍋×8, 🔔×12, ⭐×20, 💎×40, 7️⃣×100); any two 🍒 on a line pays bet ×2
- Winning paylines are highlighted; win amount and balance update live
- Insufficient-balance handling with a free refill button
- Spin history (last results) and total spins / biggest win stats

## How to play

1. Pick a bet with the − / + buttons.
2. Press **SPIN** (or Space). Reels spin and stop left to right.
3. Matching symbols on any of the 5 paylines pay out per the paytable.

## Architecture (Unity-style)

| Unity concept | This repo |
|---|---|
| Scene / Canvas UI | `index.html` + `css/style.css` |
| `SlotMachine.cs` (game controller MonoBehaviour) | `js/slot-machine.js` |
| `Reel.cs` (per-reel spin animation) | reel column rendering in `js/slot-machine.js` |
| `PaylineEvaluator.cs` (win logic, pure C#) | `js/paylines.js` |
| `SymbolData` (ScriptableObject-style config) | `js/symbols.js` |
| Unity C# source for editor recreation | `Assets/Scripts/*.cs` |

Game state (balance, bet, grid, spinning flag) lives in one controller;
win evaluation is a pure function of the 3×3 grid and bet, unit-tested in
`tests/paylines.test.mjs` (`node --test`).

## Run locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
node --test                   # payline logic tests
```

## Tech

Vanilla HTML/CSS/JavaScript, no dependencies. Hosted on GitHub Pages.
