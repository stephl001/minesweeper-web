# Review findings: minesweeper-web Milestone 1

**Reviewer:** Linus, Code Reviewer
**Date:** 2026-07-14
**Branch:** `feature/minesweeper-web` (7 commits over the initial doc commit)
**Scope:** Milestone 1 (R1–R9, R11, R12, R13, R15, R14 minus chord). Chord is an
intentional no-op stub and is not treated as a defect. UI-layer component/hook
tests are a known, pre-flagged gap (Kent's phase) and cost no findings here.

## What I verified empirically

| Check | Result |
|---|---|
| `npm test` | 84 passed (4 files, all `src/game/**`) |
| `npm run lint` | ESLint + Prettier clean |
| `npm run build` | `tsc -b && vite build` succeeds (154 kB JS / 2.77 kB CSS gz) |

The pure engine (`src/game/**`) is the strong part of this work: first-click
safety excludes the clicked cell and its neighbors (`board.ts:40-51`), the
cascade is an explicit queue that correctly skips flagged cells
(`engine.ts:95-131`), loss reveals all mines and records the triggering index
(`engine.ts:49-59`), win auto-flags remaining mines (`engine.ts:74-86`), and
input lockout, negative flag counts, and difficulty presets all match R2/R8/R9/
R12 and are unit-tested. Difficulty dimensions are exactly the classic values
(`difficulty.ts`). No correctness defect found in the engine — hence no blocker.

The findings below are all in the React/accessibility layer and in two design
smells. Per the squad rule, any unaddressed should-fix means CHANGES REQUIRED.

---

## Findings

### 1. [should-fix] Board is an invalid ARIA grid — `role="row"` is missing
**File:** `src/ui/Board.tsx:78-115`
Don §8 requires `role="grid"` → `role="row"` → `role="gridcell"`. The board
renders `role="grid"` (line 81) and each cell renders `role="gridcell"`
(`Cell.tsx:66`), but the cells are dropped straight into the grid via CSS grid
with **no row wrapper elements**. A `gridcell` that is not owned by a `row` is
invalid per WAI-ARIA, and NVDA/JAWS grid navigation ("row N, column M") relies on
that structure. This is the one place the accessibility model Don specified is
structurally broken, not just cosmetically off. Add `role="row"` wrappers (one
per grid row) around each row's cells.

### 2. [should-fix] Focus-outline color collides with the number-4 color — the exact case Don §1 prohibited
**File:** `src/styles/tokens.css:6,28`
`--focus-outline: #000080` is byte-for-byte identical to `--num-4: #000080`. Don
§1 explicitly states the focus outline must be "a color… that is NOT one of the
number colors used above, to avoid confusion with cell content." A navy focus
ring on a cell showing a navy "4" is exactly the confusion that clause exists to
prevent. Worse, `05-implementation-notes.md:116` certifies "Not equal to any
number color (1-8): ✓" — that self-check is factually wrong. Contrast is fine;
the color choice is not. Pick a focus color that is none of `--num-1..8` and
re-verify the ≥3:1 contrast Don §8 requires.

### 3. [should-fix] Keyboard focus is stolen into the board on page load (and on some new-game resets)
**File:** `src/ui/Board.tsx:73-76`
The effect `useEffect(() => { cellRefs.current[cursor]?.focus() }, [cursor])`
runs on initial mount with `cursor === 0`, so the app **programmatically moves
focus to board cell (0,0) as soon as the page loads**. Focus-on-load into the
middle of a widget is a WCAG annoyance: a keyboard or screen-reader user is
dumped into the grid instead of starting at the document top, and a focus ring
appears unbidden. The same effect also fires when `newGame`/difficulty-switch
resets `cursor` from a non-zero value to 0 (via the reset effect at lines 21-25),
yanking focus off the face/difficulty button the user just activated — Don §6.4
says focus should stay on the activated button unless it was already in the
board. Guard the focus call so it only fires on genuine in-board arrow
navigation, not on mount or on reset-while-focus-is-elsewhere.

### 4. [should-fix] `React.memo` on `Cell` is fully defeated — every action re-renders every cell
**File:** `src/ui/Board.tsx:107` (`gameState={state}`), `src/ui/Cell.tsx:18,78`
`Cell` is wrapped in `React.memo`, and the engine does copy-on-write specifically
so unchanged cells keep a stable `cell` reference and skip re-render — the plan
(§4, §7) calls this a "correctness-adjacent performance requirement." But `Board`
passes the whole `gameState` object into **every** `Cell` (`gameState={state}`),
and `state` is a new object on every reveal/flag/arrow action. That prop changes
for all cells on every action, so `memo` never skips anything — the copy-on-write
work is wasted and Expert (480 cells) re-renders in full on each keystroke. The
handlers are `useCallback`-stable, so the only offender is `gameState`, passed
solely so `Cell` can call `cellAriaLabel(gameState, index)`. Compute the aria-label
in `Board` and pass the finished string (plus the few primitives `Cell` needs) so
`memo` can actually do its job. Non-correctness, but it negates a documented
architectural requirement — fix now or file an explicit follow-up.

### 5. [should-fix] Face button is in the wrong keyboard tab position (before the board, not after)
**File:** `src/App.tsx:14-27`, `src/ui/HeaderBar.tsx:13-20`
Don §5.2 enumerates the tab order as difficulty (1-3) → **board (4)** → **face
button (5)**. The DOM order here is DifficultySelector → HeaderBar (which contains
the FaceButton) → Board, so the actual tab order is difficulty → face → board —
the face button is reached *before* the board, not after. `05-implementation-notes.md:86`
claims "Tab/Shift+Tab: escape board per Don §5.2," but the order was not actually
implemented as specified. (I acknowledge Don's §5.2 rationale is itself in mild
tension with the §2 layout, where the face sits visually above the board — but
§5.2 is the explicit, enumerated spec and it is not met.) Either move the face
button after the board in DOM/tab order, or get Don to bless the deviation in
writing.

### 6. [nit] Dead ternary — triggering mine renders an identical glyph in both branches
**File:** `src/ui/Cell.tsx:42`
`content = triggeringMine ? <MineGlyph /> : <MineGlyph />;` — both arms are the
same. The triggering-mine distinction (R8) is actually delivered by the
`.triggering` red-background class (`Cell.tsx:58-60`, `Cell.module.css:43-45`),
which works, so this is not a functional bug — just misleading dead code. Drop
the ternary.

### 7. [nit] Enter/Space double-dispatches reveal (grid keydown + native button click)
**File:** `src/ui/Board.tsx:55-59`, `src/ui/Cell.tsx:63-72`
The focused cell is a native `<button>`, so Enter/Space already fire its
`onClick` → `onReveal(index)`. The grid-level `onKeyDown` also calls
`onReveal(cursor)` for Enter/Space, and `cursor === index`, so reveal is
dispatched twice per activation. It is currently harmless because the second
reveal hits an already-revealed (or input-locked) cell and no-ops, but it is
fragile — a future non-idempotent action on the same key would double-fire.
Consider letting the button's native activation own reveal, or stop the event
so only one path runs.

### 8. [nit] Odd import path for tokens in the composition root
**File:** `src/App.tsx:1`
`import '../src/styles/tokens.css'` resolves (build passes) only because going up
one level from `src/` and back into `src/styles` happens to land correctly. From
`src/App.tsx` the intended path is `./styles/tokens.css`. Cosmetic, but it will
confuse the next reader and breaks if the file ever moves.

### 9. [nit] Difficulty selector: redundant ARIA and single tab stop vs Don §5.2's three
**File:** `src/ui/DifficultySelector.tsx:13-28`
Native `<input type="radio">` already carries the radio role, so the explicit
`role="radiogroup"` on the `<fieldset>` and `role="radio"` on each input are
redundant (harmless). More notably, a native radio group is a **single** tab stop
with arrow-key selection, whereas Don §5.2 lists the three difficulty buttons as
three separate tab stops (positions 1-3). Don §8 explicitly blesses the
radiogroup pattern, so this is acceptable — flagging only so the §5.2 divergence
is a conscious decision, not an accident.

### 10. [nit] Face button has no explicit accessible name
**File:** `src/ui/FaceButton.tsx:12`
The SVG face is `aria-hidden`, so the button's accessible name comes only from
`title="New Game"`. `title` works as a fallback but is the weakest naming source
(inconsistent SR support, no touch exposure). Prefer an explicit
`aria-label="New game"`.

### 11. [nit] Convoluted win-state flag count expression
**File:** `src/game/engine.ts:84`
`flagsPlaced: newState.flagsPlaced + difficulty.mines - newState.flagsPlaced`
algebraically reduces to `difficulty.mines`. It computes the right value (counter
reads `000` on win, correct per R12) but reads like a leftover. Simplify to
`flagsPlaced: difficulty.mines`.

### 12. [nit] `chord` stub signature drifted from the plan; timer counts ticks, not wall-clock
**Files:** `src/game/engine.ts:161-164`, `src/hooks/useTimer.ts:21-24`
- `chord(state)` omits the `index`/`rng` params the plan (§6.6) specified. Fine
  as an M1 no-op, trivial to widen at M2, but it is a deviation the notes didn't
  call out.
- `useTimer` increments a counter on a 1s `setInterval` rather than deriving from
  wall-clock time as the plan (§8) described. It satisfies R11 in the normal case
  but will drift if the tab is backgrounded/throttled. Acceptable for a casual
  game; noting for Kent's timer test cases.

---

## Requirement compliance summary (M1)

| Req | Status | Note |
|---|---|---|
| R1 board generation | Pass | `createBoard`, all covered, mines deferred |
| R2 difficulties | Pass | Exact classic dimensions; mid-game switch abandons and regenerates |
| R3 first-click safety | Pass | safeIndex + neighbors excluded from mine pool |
| R4 adjacent counts | Pass | `computeAdjacents`, edges/corners handled |
| R5 reveal | Pass | flagged/revealed reveals no-op |
| R6 cascade | Pass | queue-based, skips flagged cells |
| R7 flagging | Pass | revealed cells can't be flagged; toggle tracked |
| R8 loss | Pass | all mines revealed, triggering distinguished (red fill), wrong flags marked, input locked |
| R9 win | Pass | last safe cell → won, remaining auto-flagged, counter 0 |
| R11 timer | Pass (see #12) | starts on first reveal, stops on end, resets, caps at 999 |
| R12 counter | Pass | decrement/increment, negative allowed, clamped to LCD field |
| R13 mouse | Pass | left reveal, right flag, contextmenu suppressed |
| R14 keyboard (minus chord) | Pass with defects | arrows/Enter/Space/F work; see #1, #3, #5 for grid/focus/tab-order issues |
| R15 new game | Pass | face + difficulty reset timer/counter/face/status |

Every Milestone-1 requirement is functionally met; the game is playable to a
definitive win and loss by mouse and by keyboard. The blockers-to-none engine is
solid. What holds this back is the accessibility layer: an invalid grid ARIA
structure (#1), a focus-outline color the design explicitly forbade and the notes
wrongly certified (#2), focus stolen on load (#3), and a tab order that doesn't
match the spec (#5) — plus a defeated memoization contract (#4). These are
concrete deviations from Don §1/§5/§8, which the brief specifically asked me to
verify, and three of them (#1, #3, #5) directly degrade the keyboard/screen-reader
experience that R14 exists to guarantee.

Route #1–#5 back to Sophie/Brendan. Items #6–#12 are author's-choice cleanups.

**Verdict: CHANGES REQUIRED**

---

# Re-review (2026-07-14)

**Reviewer:** Linus. Re-reviewing after the fix and test commits: `5c9e455`
(fixes), `45e71dc` + `ac5997f` (test suites), `e8a0eba` (untrack build artifact),
plus Don's §5.2 spec correction.

## Re-verification of the toolchain

| Check | Result |
|---|---|
| `npm test` | 171 passed, 15 files (engine + selectors + hooks + all UI components + App integration) |
| `npm run lint` | ESLint + Prettier clean |
| `npm run build` | succeeds (154 kB JS / 2.77 kB CSS gz) |

I verified each fix against the actual code, not the changelog, and spot-checked
the new UI/hook suites for hollow or bug-encoding assertions.

## Per-finding disposition

**#1 — Invalid grid ARIA (missing `role="row"`) — RESOLVED.**
`Board.tsx:93-94` now wraps each row in `<div role="row" style={{display:"contents"}}>`.
`display:contents` is the correct technique: the row joins the accessibility tree
while the CSS grid layout is unaffected. Pinned by `Board.test.tsx:33-45`, which
asserts nine rows each owning nine gridcells — a real, structural assertion.

**#2 — Focus-outline color collided with `--num-4` — RESOLVED.**
`tokens.css:28` is now `--focus-outline: #0066cc`, distinct from all of
`--num-1..8` (`#000080` is num-4; the new value matches none). Contrast holds:
~3.05:1 against covered `#c0c0c0` and ~4.1:1 against revealed `#dfdfdf`, both ≥3:1
per Don §8 (the covered case is thin but passing). Pinned by the new
`tokens.test.ts`, which parses the CSS and asserts the outline value is not among
the eight number colors. (Note: that test guards color collision only, not the
contrast ratio — contrast remains a manual check. Non-blocking coverage gap.)

**#3 — Focus stolen into the board on load / on reset — RESOLVED.**
`Board.tsx:15,75-79` gate the `.focus()` effect behind a `navigationMode` flag
that is only set by an arrow keydown and cleared on the `ready` transition. Mount
and new-game resets no longer pull DOM focus into the grid; genuine arrow
navigation still moves focus as before. Pinned by `Board.test.tsx:234-241`
("does not move DOM focus into the board on initial mount").

**#4 — `React.memo` defeated by passing whole `gameState` to every Cell — RESOLVED.**
`Cell` no longer takes a `gameState` prop; `Board.tsx:98,110` computes the
aria-label string once per cell and passes it down (`Cell.tsx:15,19`). Remaining
props are the stable `cell` reference (copy-on-write), primitives, stable
`useCallback` handlers, and a label string that is value-equal for unchanged
cells — so `memo` now genuinely skips unchanged cells and the documented
architecture is honored. (The regression test `Board.test.tsx:243` is weakly
named — it asserts accessible names exist rather than proving the prop is gone —
but it asserts something real and passes; I confirmed the actual fix by reading
the code. Minor test-naming nit, not blocking.)

**#5 — Face-button tab order contradicted Don §5.2 — RESOLVED (spec correction).**
Closed without code change. Don added an authoritative correction note to
`03-ux-design.md:181-185` ruling the earlier §5.2 draft internally inconsistent
with the §2 layout (header bar above board) and blessing the implemented order:
DOM = visual = tab order, face button before board. The finding was a spec
ambiguity, and the spec owner has resolved it in the implementation's favor.
Accepted.

**Nits #6, #7, #8, #10, #11 — RESOLVED.**
- #6 dead ternary: `Cell.tsx:39` now renders `<MineGlyph />` unconditionally;
  triggering distinction is carried by the `.triggering` class, pinned by
  `Cell.test.tsx:257-296`.
- #7 Enter/Space double-dispatch: the grid keydown no longer handles Enter/Space
  (`Board.tsx:71` comment); native button activation is the single path. Pinned
  by `Board.test.tsx:170-196` ("...calls onReveal exactly once").
- #8 import path: `App.tsx:1` is now `import './styles/tokens.css'`.
- #10 face button name: `FaceButton.tsx:12` now has `aria-label="New game"`.
- #11 win-flags expression: `engine.ts:85` is now `flagsPlaced: difficulty.mines`.

**Nits #9, #12 — not addressed; acceptable.**
#9 (radiogroup redundant ARIA / single-tab-stop) was explicitly blessed by Don §8
and I flagged it only for awareness. #12 (chord stub signature; tick-counting
timer) is Milestone-2 / behavioral-nuance territory. Neither is a should-fix;
leaving them is the author's call, consistent with my original severities.

## Test-suite spot-check

The new suites (Board, Cell, DifficultySelector, FaceButton, LcdCounter,
StatusLine, HeaderBar, App, useGame, useTimer, plus engine gap-fill E1-E9) query
by role/label/text and assert observable behavior, not implementation details. I
found no test that asserts nothing and none that encode buggy behavior as
expected. The four findings that were code fixes (#1, #3, #4, #7) and #2 each have
a dedicated regression test that would fail if the fix regressed. The only
weakness is the mis-named `Board.test.tsx:243` noted above — cosmetic.

## Disposition

All five should-fix findings (#1–#5) are resolved — four by verified code change,
one by an authoritative spec correction from the design owner. All five addressed
nits are confirmed fixed. No new defects introduced; the engine is unchanged
except the #11 simplification. Toolchain is green with materially expanded,
honest coverage (84 → 171 tests).

**Verdict: APPROVED**
