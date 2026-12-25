# 🎄 The Merry Survey

A retro TV game show for Christmas, built with Next.js and run by a host. Two families compete to guess the
most popular answers to holiday survey questions. Put it on the TV, and let one person host from
the keyboard.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How a game works

1. **Setup**: name the two families, choose 3–10 rounds, and decide whether to play the Lightning Round.
2. **Face-off**: one player from each family answers. Revealed answers go into the bank. The host
   then picks which family plays.
3. **Play**: the controlling family keeps guessing. Every correct answer adds to the bank. If they
   clear the board, they win the bank.
4. **Steal**: after 3 strikes, the other family gets one guess. If it's right they take the whole
   bank; if not, it goes to the controlling family.
5. **Multipliers**: the final round is worth ×3, and the round before it ×2 (in games of 4+ rounds).
6. **Lightning Round** (optional): two players from the leading family answer five rapid-fire
   questions against the clock (20s and 25s) and try to reach 200 points together. Player 2 can't
   repeat Player 1's answers.

### Host keyboard shortcuts

| Key     | Action                              |
| ------- | ----------------------------------- |
| `1`–`8` | Reveal an answer                    |
| `A`/`B` | Give control to family 1 / family 2 |
| `X`     | Strike (or a failed steal)          |
| `U`     | Undo                                |
| `Enter` | Next round                          |

### Host answer sheet

Click **📋 Host sheet** in the top bar (or go to `/host`) to open a printable list of every answer.
After you start a game, it lists that game's questions in play order, with multipliers and the current
round marked. It updates live if you keep it open in a second window. Before a game starts (or on a
different device), it lists every question in the bank.

The game saves to `localStorage`, so refreshing the page won't lose your progress. **Undo** reverts
any mis-click, and **Host tools** under the board let you adjust scores by hand.

## Scripts

| Command             | Description                |
| ------------------- | -------------------------- |
| `npm run dev`       | Start the dev server       |
| `npm run build`     | Production build           |
| `npm start`         | Serve the production build |
| `npm test`          | Run unit tests (Vitest)    |
| `npm run lint`      | Lint with ESLint           |
| `npm run typecheck` | Type-check with `tsc`      |
| `npm run format`    | Format with Prettier       |

## Project structure

```
src/
├── app/                     # Next.js App Router entry (layout, page, global styles/theme)
├── components/
│   ├── game/                # Screens: setup, round, lightning, game over, plus GameProvider
│   │   ├── round/           # Board, tiles, scoreboard, host controls, strike overlay
│   │   └── lightning/       # Lightning-round board, answer recorder, countdown timer
│   └── ui/                  # Generic UI: Button, ConfirmButton, BulbStrip (marquee lights)
├── data/surveys.ts          # Survey questions and answers. Add your own here!
├── hooks/                   # Keyboard shortcuts, sound preference, sound effects
└── lib/
    ├── game/                # Pure game logic: types, rules, reducer, undo history, answer matching
    ├── sound.ts             # Synthesized Web Audio sound effects (no audio files)
    ├── storage.ts           # localStorage persistence
    └── shuffle.ts
```

All game rules live in a pure reducer (`src/lib/game/reducer.ts`) with unit tests next to it.
Components only dispatch actions and render state. Sound effects are played by comparing each new
state with the previous one, so the reducer stays side-effect free.

## Adding questions

Every question comes from a real published poll of U.S. adults: Pew Research Center, YouGov,
Monmouth University and Public Policy Polling. The data file stores each poll's real percentages.
Polls leave out small answers ("other", "not sure"), so the game scales every board up to total
exactly 100 while keeping the ratios between answers. The source is shown under each question. Links to the polls are at the top of
`src/data/surveys.ts`.

To add your own, add entries to `ROUND_SURVEYS` or `LIGHTNING_SURVEYS` in that file. List answers
from most to least popular, and use up to 8 answers per question. Set `source` to show where the
numbers came from. To accept other wordings in the lightning round, add them after a slash, for
example `"Artificial / Fake"`. Only the first wording is shown on the board.
