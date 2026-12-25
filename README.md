# 🎄 The Merry Survey

A retro TV game show for Christmas, built with Next.js and run by a host. Two families compete to guess the
most popular answers to holiday survey questions. Put it on the TV, and let one person host from
the keyboard.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and pick a screen.

## The four screens

| Page          | What it's for                                                      |
| ------------- | ------------------------------------------------------------------ |
| `/host`       | Your control panel (a laptop or iPad). Shows every answer faintly. |
| `/tv`         | The audience screen. Display only. Share this window to the TV.    |
| `/t1`, `/t2`  | Each family's buzzer, on phones. Any number of phones per family.  |
| `/host/sheet` | Printable answer sheet that follows the current game.              |

1. On the Mac, run `npm run dev` and open `http://localhost:3000/tv`. Click **Start the TV**
   (browsers need one click before they'll play sound), make it full screen (Ctrl ⌘ F) and share
   it to the TV.
2. Open `/host` on your laptop or iPad, using the Mac's address (e.g.
   `http://192.168.0.212:3000/host`).
3. Each family scans its QR code on the TV (or opens `/t1` / `/t2`), types a name and taps
   **Get my buzzer**. The setup screen shows a checklist of who's ready.

### Demo mode

Tick **🧪 Demo mode** on the setup screen to play with made-up, non-Christmas questions
(`src/data/demoSurveys.ts`). Everything works the same (TV, buzzers, face-offs, lightning round),
so you can test the whole setup without seeing the real answers. Demo games are marked on the TV and
the host. The answer sheet shows the demo questions during a demo game, and hides the real list
behind a spoiler button when no game is running.

### Buzzing in

At the start of each round, press **Open buzzers** (or Space) on the host. Every buzzer phone lights up and
chimes; the first family to tap rings in. The TV flashes their name (and the player's, if they
gave one) with their reaction time, and shows how far behind the other family was. The family that rang in
answers first, and the TV, podiums and phones follow the face-off from there ("Your turn to
answer!", "Won the face-off: play or pass?"). **Open again** restarts after a false start. Buzzers
close on their own once a family takes the board. The server decides who was first, by the order the taps reach it.

### All four screens, or the game pauses

The game needs the host, the TV and at least one buzzer per family. If any of them drops out for
more than a couple of seconds during play, every screen shows **Game paused** with what's missing.
Buzzers and the lightning clock are put on hold, and play resumes on its own when it's back. If a
phone dies, the host can press **Continue without them**.

Phones disconnect when their screen locks, so set **Auto-Lock to Never** on the buzzer phones
(Settings → Display & Brightness), or give each family two phones. The game only pauses if a family
has none connected.

### How the screens talk

Nothing goes over the internet. The host page sends each change to the local Next.js server
(`POST /api/show`), phones send taps to `POST /api/buzzer`, and the server streams updates to every
screen with server-sent events (`GET /api/show`). Phones only receive team names, scores and buzzer
state, never the survey answers. Sound effects and the lightning clock play on the TV; the host's
**TV sound** button turns them on or off.

## How a game works

1. **Setup**: name the two families, choose 3–10 rounds, and decide whether to play the Lightning Round.
2. **Face-off**: open the buzzers and the first family to ring in answers first. If they find the #1
   answer they win the face-off; otherwise the other family answers, and the higher-ranked answer
   wins. If both miss, open the buzzers again. The winner then chooses to **play or pass**.
   (No phones? Just pick who plays.) Face-off answers go into the bank.
3. **Play**: the controlling family keeps guessing. Every correct answer adds to the bank. If they
   clear the board, they win the bank.
4. **Steal**: after 3 strikes, the other family gets one guess. If it's right they take the whole
   bank; if not, it goes to the controlling family.
5. **Multipliers**: the final round is worth ×3, and the round before it ×2 (in games of 4+ rounds).
6. **Lightning Round** (optional): two players from the leading family answer five rapid-fire
   questions against the clock (20s and 25s) and try to reach 200 points together. Player 2 can't
   repeat Player 1's answers. **Lock in** guesses which survey answer the host's typing matches.
   If it guesses wrong, click ✎ on that answer to pick the right one (or "No match"), before or
   after its points are revealed. The clock stops as soon as the host starts typing and restarts
   on **Lock in** or **Pass**, so typing on an iPad doesn't use up the player's time.

### Host keyboard shortcuts

| Key     | Action                              |
| ------- | ----------------------------------- |
| `1`–`8` | Reveal an answer                    |
| `A`/`B` | Give control to family 1 / family 2 |
| `X`     | Strike (or a failed steal)          |
| `U`     | Undo                                |
| `Enter` | Next round                          |

### Host answer sheet

Click **📋 Answer sheet** in the top bar (or go to `/host/sheet`) to open a printable list of every answer.
After you start a game, it lists that game's questions in play order, with multipliers and the current
round marked. It updates live while the host page is open. Before a game starts (or on a
different device), it lists every question in the bank.

The host page saves the game to `localStorage`, so refreshing it won't lose your progress. **Undo** reverts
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
├── app/                     # Routes: /, /host, /host/sheet, /tv, /t1, /t2, /api/{show,buzzer,join}
├── components/
│   ├── host/                # Host screens and GameProvider (owns the game, publishes it)
│   │   ├── round/           # Host controls and score adjuster
│   │   └── lightning/       # Answer recorder, match fixer, clock controls
│   ├── stage/               # What the audience sees, shared by host and TV: boards, podiums
│   ├── tv/                  # The TV screen (display only, plays sounds)
│   ├── buzzer/              # The family buzzer phones
│   ├── sheet/               # Printable answer sheet
│   └── ui/                  # Generic UI: Button, ConfirmButton, BulbStrip (marquee lights)
├── data/surveys.ts          # Survey questions and answers. Add your own here!
├── hooks/                   # Show publish/subscribe, countdown, shortcuts, sound effects
└── lib/
    ├── game/                # Pure game logic: types, rules, reducer, undo history, answer matching
    ├── show/                # Server relay: in-memory store, stream messages, presence/pause, timer
    ├── buzzer/              # Buzzer sessions (who was first), phone screen states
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
