# Requirements: minesweeper-web

**Author:** Tom, Business Analyst
**Date:** 2026-07-13
**Source:** docs\squad\2026-07-13-minesweeper-web\00-brief.md (CEO request)

## Problem statement

The CEO wants a browser-playable Minesweeper game following the classic
Windows conventions that most players already know: click to reveal cells,
flag suspected mines, clear the board without detonating one, racing a
timer. Today nothing exists (greenfield project, empty directory). The
player who has this problem is anyone who wants a quick, no-install,
no-signup logic game in a browser tab. "Solved" means: a person can open
the page, pick a difficulty, play a complete game to win or loss using
either mouse or keyboard alone, and get accurate, immediate feedback
(timer, mine count, win/loss state) throughout.

This is a self-contained client-side game — no accounts, no backend, no
data leaves the browser. Scope is the game itself, not a platform.

## Open questions

These are judgment calls that affect scope. Each has a recommended default
so downstream work (Steve's MVP cut, Don's design) is not blocked.

1. **Should best times be remembered between visits (local high-scores)?**
   Classic Windows Minesweeper has this. Recommended default: treat as
   **nice-to-have (R16)**, implemented via `localStorage`, no server. Steve
   can cut it from MVP without affecting core play.
2. **Exact grid sizes for the three difficulties** — Windows classic uses
   Beginner 9×9/10 mines, Intermediate 16×16/40 mines, Expert 30×16/99
   mines. Recommended default: adopt these exact values (R2) since "classic
   rules" was explicitly requested.
3. **Custom difficulty (user-defined width/height/mine count)?** Not
   mentioned in the request. Recommended default: **out of scope** for this
   job; revisit only if the CEO asks after seeing the three fixed levels.
4. **Sound effects / animations beyond a basic reveal?** Not mentioned.
   Recommended default: **out of scope**, purely visual/silent MVP; can be
   layered on later without changing requirements.
5. **Mobile/touch support?** Brief says "mouse and keyboard" only.
   Recommended default: **out of scope** for requirements/acceptance
   criteria; touch behavior, if it falls out of mouse handling for free,
   is a bonus, not a tested requirement.

## In scope — Requirements

### Board and mine setup

**R1 — Board generation**
The game presents a rectangular grid of covered cells sized according to
the selected difficulty, with mines placed randomly among the cells.

- *Given* a difficulty is selected, *when* a new game starts, *then* a
  grid of the correct width x height is displayed with all cells covered
  and no cell revealed as a mine yet.

**R2 — Difficulty levels**
Three fixed difficulty levels are available, matching classic Windows
Minesweeper dimensions and mine counts:

| Level | Grid | Mines |
|---|---|---|
| Beginner | 9 x 9 | 10 |
| Intermediate | 16 x 16 | 40 |
| Expert | 30 x 16 | 99 |

- *Given* the game is loaded, *when* the player selects Beginner,
  Intermediate, or Expert, *then* a new board is generated with the
  corresponding grid size and mine count.
- *Given* a game is in progress, *when* the player switches difficulty,
  *then* the current game is abandoned and a fresh board at the new
  difficulty starts immediately (no confirmation required for MVP).

**R3 — First-click safety**
The first cell revealed in a game is never a mine and never triggers a
loss.

- *Given* a freshly generated, unplayed board, *when* the player reveals
  any cell as their first action, *then* that cell and all mine placement
  is guaranteed safe — mines are placed (or re-placed) after the first
  click so the clicked cell and its immediate neighbors have no mine
  under it.
- *Given* the first click lands on a cell that would otherwise have zero
  adjacent mines, *when* it is revealed, *then* the standard flood-fill
  cascade (R6) applies immediately.

**R4 — Adjacent mine counts**
Every non-mine cell displays the count of mines in its eight neighboring
cells (0-8).

- *Given* a non-mine cell is revealed, *when* it has one or more adjacent
  mines, *then* the number of adjacent mines is displayed on the cell.
- *Given* a non-mine cell is revealed, *when* it has zero adjacent mines,
  *then* the cell displays as blank (no number).

### Core play mechanics

**R5 — Reveal a cell**
The player can reveal any covered, unflagged cell.

- *Given* a covered, unflagged cell, *when* the player reveals it and it
  is not a mine, *then* the cell becomes uncovered and shows its adjacent
  mine count (R4).
- *Given* a covered, unflagged cell, *when* the player reveals it and it
  is a mine, *then* the game ends in a loss (R8).
- *Given* a flagged cell, *when* the player attempts to reveal it directly,
  *then* the reveal is ignored until the flag is removed (R7).

**R6 — Flood-fill cascade**
Revealing a cell with zero adjacent mines automatically reveals its
neighbors, cascading until a boundary of numbered cells is reached.

- *Given* a covered cell with zero adjacent mines is revealed, *when* the
  reveal happens, *then* all its covered, unflagged neighbors are
  automatically revealed, and the cascade repeats recursively for any
  newly revealed zero-count neighbor.
- *Given* a cascade reaches a flagged cell, *when* it would otherwise be
  auto-revealed, *then* the flagged cell is skipped and stays flagged and
  covered.

**R7 — Flagging**
The player can mark a covered cell as a suspected mine (flag) and remove
that mark, using mouse or keyboard.

- *Given* a covered, unflagged cell, *when* the player flags it, *then*
  the cell displays a flag marker and is excluded from normal reveal
  (R5) and cascade (R6).
- *Given* a flagged cell, *when* the player unflags it, *then* the flag
  marker is removed and the cell returns to normal covered state.
- *Given* a revealed cell, *when* the player attempts to flag it, *then*
  the action is ignored (only covered cells can be flagged).

**R8 — Loss condition**
Revealing a mine ends the game immediately as a loss.

- *Given* an in-progress game, *when* the player reveals a cell containing
  a mine, *then* the game state becomes "lost," the timer stops, all mines
  are revealed on the board, the triggering mine is visually distinguished
  from the others, and further reveal/flag actions are disabled.
- *Given* a lost game, *when* the board is displayed, *then* any cell the
  player incorrectly flagged (no mine underneath) is visually marked as a
  wrong flag.

**R9 — Win condition**
The game is won when every non-mine cell has been revealed.

- *Given* an in-progress game, *when* the last non-mine cell is revealed,
  *then* the game state becomes "won," the timer stops, all remaining
  mines are auto-flagged, and further reveal/flag actions are disabled.
- *Given* a won game, *then* the elapsed time and difficulty are visible
  to the player as the result.

**R10 — Chording (reveal neighbors of a satisfied number)**
The player can reveal all covered neighbors of a revealed numbered cell
in one action when the number of adjacent flags matches the cell's number.

- *Given* a revealed cell showing a number N, *when* exactly N of its
  neighbors are flagged and the player performs the chord action (e.g.
  simultaneous mouse buttons, or the designated keyboard chord command)
  on that cell, *then* all of its remaining covered, unflagged neighbors
  are revealed as if clicked individually (including cascading per R6).
- *Given* a chord is performed but the flagged neighbor count does not
  equal N, *when* the action is triggered, *then* nothing is revealed
  (no-op).
- *Given* a chord reveals a mine because a flag was placed incorrectly,
  *when* that happens, *then* the game ends in a loss (R8), consistent
  with classic behavior.

### Timer

**R11 — Elapsed timer**
A visible timer tracks seconds elapsed in the current game.

- *Given* a new game has been generated, *when* the player reveals the
  first cell, *then* the timer starts counting up from 0 in whole
  seconds.
- *Given* a game in progress, *when* the game is won or lost, *then* the
  timer stops and holds its final value.
- *Given* a new game is started (fresh board or difficulty change),
  *when* it happens, *then* the timer resets to 0 and does not run until
  the first reveal.
- *Given* the timer is running, *when* elapsed time is displayed, *then*
  it is capped at a maximum displayable value consistent with classic
  Minesweeper (999 seconds) rather than overflowing the display.

### Flag / mine counter

**R12 — Mine/flag counter**
A visible counter shows how many mines remain unaccounted for by flags.

- *Given* a new game, *when* it starts, *then* the counter displays the
  total mine count for the selected difficulty.
- *Given* an in-progress game, *when* the player places a flag, *then*
  the counter decrements by 1.
- *Given* an in-progress game, *when* the player removes a flag, *then*
  the counter increments by 1.
- *Given* the player has flagged more cells than there are mines, *when*
  the counter is displayed, *then* it is allowed to go negative (matches
  classic behavior; it is a flag tally, not a validation of correctness).

### Input: mouse and keyboard

**R13 — Mouse play**
All core actions are available via mouse alone.

- *Given* a covered cell, *when* the player left-clicks it, *then* it is
  revealed (R5).
- *Given* a covered cell, *when* the player right-clicks it, *then* it is
  flagged or unflagged (R7), and the browser's default context menu does
  not appear.
- *Given* a revealed numbered cell, *when* the player presses left+right
  mouse buttons together (or middle-click) on it, *then* the chord action
  (R10) is performed.

**R14 — Keyboard play**
All core actions are available via keyboard alone, with no mouse
required to complete a full game.

- *Given* the board has keyboard focus, *when* the player presses arrow
  keys, *then* a visible cursor/focus indicator moves between cells
  (clamped to board edges).
- *Given* a cell has keyboard focus, *when* the player presses the reveal
  key (e.g. Enter or Space), *then* that cell is revealed (R5).
- *Given* a cell has keyboard focus, *when* the player presses the flag
  key (e.g. F, or a modified key), *then* that cell's flag is toggled
  (R7).
- *Given* a revealed numbered cell has keyboard focus, *when* the player
  presses the chord key, *then* the chord action (R10) is performed if
  its condition is met.
- *Given* the board or difficulty selector has keyboard focus, *when* the
  player uses Tab/Shift+Tab, *then* focus moves between the difficulty
  controls, the board, and the new-game control in a logical, visible
  order.

**R15 — New game control**
The player can start a new game at the current difficulty at any time,
via mouse or keyboard, without reloading the page.

- *Given* any game state (in progress, won, or lost), *when* the player
  activates the new-game control (click or keyboard activation), *then*
  a fresh board at the current difficulty is generated and the timer and
  counter reset (R11, R12).
- *Given* a game state, *when* it changes (in progress / won / lost),
  *then* the new-game control shows a corresponding indicator (e.g. a
  face icon), matching classic Minesweeper feedback conventions.

## Nice-to-have (optional, not required for MVP)

**R16 — Local best times (optional)**
Best completion time per difficulty is remembered across sessions using
browser local storage only (no account, no server).

- *Given* the player wins a game, *when* the elapsed time is less than
  the stored best time for that difficulty (or none is stored), *then*
  the new best time is saved locally and shown to the player.
- *Given* the player reloads the page, *when* they view a difficulty's
  stats, *then* the previously saved best time (if any) is still shown.

## Out of scope

- User accounts, authentication, or any server-side persistence.
- Custom/user-defined board dimensions or mine counts.
- Touch/mobile-specific interaction design or testing.
- Sound effects, animations beyond basic reveal/flag state changes.
- Multiplayer or shared/competitive leaderboards.
- Undo/redo of moves.
- Difficulty levels beyond the three classic presets.
- Internationalization/localization of UI text.

## Acceptance summary

16 requirements (R1-R15 must-have, R16 nice-to-have), each with Given/When/Then
acceptance criteria above. Every requirement is independently testable by
Kent without needing implementation detail beyond what's stated here.
