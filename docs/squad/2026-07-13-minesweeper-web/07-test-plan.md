# Test plan: minesweeper-web Milestone 1

**Author:** Kent, Test Specialist
**Date:** 2026-07-14
**Scope:** Milestone 1 (R1–R9, R11, R12, R13, R15, R14 minus chord). Chord (R10)
is a no-op stub in M1 — no new chord tests beyond the one existing engine
no-op test, per brief constraint.
**Sources read:** 01-requirements.md, 02-mvp-cut.md, 03-ux-design.md,
04-implementation-plan.md, 06-review-findings.md, and the full `src/` tree
(engine + UI + hooks + existing 84 engine tests).

**Tab-order ruling (resolved mid-task):** Grace/Don confirmed Option A for
finding #5 — tab order is difficulty → **face** → board, face button *before*
the board, matching current DOM order and the corrected §5.2. Only one
tab-order test case is specified below (11.8); no two-variant treatment.

---

## Part A — Engine coverage audit (`src/game/**`, 84 existing tests)

### What's already solid

| Module | File | Coverage |
|---|---|---|
| Grid math | `grid.test.ts` | `toIndex`/`toCoord` round trips at corners/edges; `neighbors` counts for center (8), corner (3), edge (5), bounds-checked. Good. |
| Board | `board.test.ts` | Dimensions × 3 difficulties; all-covered/no-mines/zero-adjacent initial state; mine count correctness; first-click safety at a **center** safe index; `computeAdjacents` correctness. |
| Engine | `engine.test.ts` | `createGame` initial state (all fields); reveal basic mechanics, loss (manually-seeded mine layouts), cascade (all-zero board + flag-skip), win (manual mine-at-end layout), `toggleFlag` incl. negative count and locked-input no-op, input locking, chord no-op, reducer dispatch for all 5 action types, seeded-RNG reducer, difficulty constants. |
| Selectors | `selectors.test.ts` | `minesRemaining`, `isInputLocked`, `cellAriaLabel` for covered/flagged/revealed-blank/revealed-numbered/mine/triggering-mine/wrong-flag, 1-indexed row/col, `statusLineText` all 4 states. |

No correctness defects found in the engine (matches Linus's review — the
engine is the strong part of this codebase). The gaps below are coverage
holes, not known bugs.

### Gaps — prioritized

| # | Gap | File | Priority |
|---|---|---|---|
| E1 | No test that flood-fill **stops** at a numbered boundary — existing cascade tests only cover "reveals everything" (all-zero board) and "skips flagged cells." Nothing proves the cascade *doesn't* over-reveal past a numbered cell. | `engine.test.ts` | High |
| E2 | First-click safety (R3) is only tested at board.ts level with a **center** `safeIndex`. Not tested through `reveal()` (the actual entry point players use) nor at a **corner** `safeIndex` (fewer neighbors — different code path through the exclusion-set logic). | `engine.test.ts`, `board.test.ts` | High |
| E3 | No test that `reveal`/`toggleFlag` preserve **object identity** (`toBe`, not `toEqual`) for cells unaffected by the action. This is the copy-on-write contract the implementation plan (§4, §6.4) calls "correctness-adjacent" and that `React.memo` on `Cell` depends on (review finding #4). Currently unverified at the engine layer. | `engine.test.ts` | High |
| E4 | `chord` is only tested by calling `chord(game)` directly. The reducer's `{type:'chord', index}` path (what the UI actually dispatches) is never exercised — a regression here (e.g. someone wiring `index` through and breaking it) wouldn't be caught. | `engine.test.ts` | Medium |
| E5 | Win is only tested via a **hand-built mine-at-the-end layout** revealed cell-by-cell. No test that a win reached **through a single cascading reveal** (the realistic path: last safe cell happens to be zero-adjacent and flood-fill finishes the board in one move) sets `status:'won'` correctly. | `engine.test.ts` | Medium |
| E6 | Review finding #11 flags `flagsPlaced: newState.flagsPlaced + difficulty.mines - newState.flagsPlaced` as a convoluted no-op expression. No test pins the simplified value directly (`flagsPlaced === difficulty.mines` on win) — add one so the eventual simplification (`flagsPlaced: difficulty.mines`) has a guard rather than relying on the existing indirect "all mines flagged" cell-state check. | `engine.test.ts` | Medium |
| E7 | `placeMines` first-click safety is untested at a **corner** `safeIndex` (only center, index 40, is covered in `board.test.ts`). Corner cells have 3 neighbors instead of 8 — a smaller exclusion set exercises a different boundary in the candidate-pool construction. | `board.test.ts` | Medium |
| E8 | No property-style round-trip test (`toCoord(toIndex(r,c,w),w) === {r,c}` for every cell on a real difficulty board) — the existing tests are example-based at a handful of points. | `grid.test.ts` | Low |
| E9 | No defensive test for `reveal`/`toggleFlag` given an out-of-range index. Low priority given `noUncheckedIndexedAccess` forces a guard at the call site already (`if (!cell) return state`), but worth one explicit case so that guard has a regression test instead of being incidental. | `engine.test.ts` | Low |

### Recommended additional engine test cases (9, all unit)

**File:** `src/game/engine.test.ts` unless noted.

1. **`reveal_ZeroAdjacentCellNextToNumberedBoundary_CascadeStopsAtBoundary`**
   Arrange: build a state via `createGame(BEGINNER)` then hand-construct
   `cells` so index 0 has `adjacent:0`/`hasMine:false`, its neighbors are
   `adjacent:1..` (non-zero, non-mine) forming a one-cell-deep boundary, and
   cells *beyond* that boundary (two cells away) stay `hasMine:false` but are
   deliberately left `state:'covered'` before the call (simulate them as
   still-untouched). Act: `reveal(state, 0)`. Assert: index 0 and its direct
   neighbors are `'revealed'`; the cells two steps away remain `'covered'`.
   Pins: R6 cascade boundary. Unit.

2. **`reveal_FirstClickAtBoardCorner_CornerAndItsNeighborsAreSafe`**
   Arrange: `createGame(BEGINNER)`, seeded `rng` (reuse the existing
   `seededRng` pattern from `board.test.ts`). Act: `reveal(game, 0, seededRng)`
   (index 0 = corner, 3 neighbors: 1, 9, 10). Assert: `cells[0].hasMine`,
   `cells[1].hasMine`, `cells[9].hasMine`, `cells[10].hasMine` are all
   `false`. Pins: R3 at a corner, through the real entry point. Unit.

3. **`toggleFlag_UnrelatedCellFlagged_UnaffectedCellsKeepSameObjectReference`**
   Arrange: `const revealed = reveal(createGame(BEGINNER), 40)`. Act:
   `const flagged = toggleFlag(revealed, 41)` (a different, unrelated index —
   pick one outside the cascade region of the first reveal so its cell truly
   didn't change). Assert: `expect(flagged.cells[0]).toBe(revealed.cells[0])`
   (reference equality, not `toEqual`) for at least one untouched cell far
   from both index 40 and 41. Pins: copy-on-write contract that finding #4's
   fix depends on. Unit.

4. **`reducer_ChordActionWithIndex_IsNoOpRegardlessOfIndex`**
   Arrange: `const state = reveal(createGame(BEGINNER), 0)`. Act:
   `const result = reducer(state, { type: 'chord', index: 5 })`. Assert:
   `expect(result).toEqual(state)`. Pins: reducer wiring for the M2 chord
   seam stays inert in M1 regardless of which index is dispatched (guards
   finding #12's signature-drift note). Unit.

5. **`reveal_LastSafeCellRevealedViaCascade_SetsStatusWon`**
   Arrange: hand-build a small custom `Difficulty` (e.g. 3×3, 1 mine at index
   8) via the same inline-object pattern already used in
   `board.test.ts`'s `computeAdjacents` "isolated safe cell" case; construct
   `cells` so the 8 safe cells are all `adjacent:0` except cells adjacent to
   the mine. Act: `reveal(state, 0)` — one flood-fill reveal should clear all
   8 safe cells in a single call. Assert: `status === 'won'` and the mine
   cell (index 8) is `'flagged'`. Pins: R9 reached through the realistic
   cascade path, not just manual cell-by-cell reveals. Unit.

6. **`reveal_WinningMove_FlagsPlacedEqualsMineCount`**
   Arrange/Act: reuse the existing "auto-flags remaining mines on win" setup
   in `engine.test.ts`. Assert (in addition to the existing per-cell
   assertions): `expect(gameState.flagsPlaced).toBe(BEGINNER.mines)`. Pins:
   finding #11's simplification target has an explicit value guard. Unit.

7. **`placeMines_SafeIndexAtCorner_ExcludesOnlyCornerAndThreeNeighbors`**
   **File:** `board.test.ts`. Arrange: `createBoard(BEGINNER)`, `safeIndex =
   0`, reuse the existing incrementing seeded-rng helper. Act:
   `placeMines(board, BEGINNER, 0, seededRng)`. Assert:
   `withMines[0].hasMine`, `withMines[1].hasMine`, `withMines[9].hasMine`,
   `withMines[10].hasMine` are all `false` (corner's only 3 neighbors: 1, 9,
   10). Pins: E7. Unit.

8. **`grid_ToIndexToCoordRoundTrip_MatchesForEveryCellOnABeginnerBoard`**
   **File:** `grid.test.ts`. Arrange/Act: loop `row` 0–8, `col` 0–8 for
   `BEGINNER`'s 9×9 dimensions. Assert:
   `toCoord(toIndex(row, col, 9), 9)).toEqual({ row, col })` for every
   combination (81 assertions in one test). Low priority. Unit.

9. **`reveal_IndexBeyondBoardLength_ReturnsStateUnchanged`**
   Arrange: `createGame(BEGINNER)` (81 cells). Act: `reveal(game, 999)`.
   Assert: `expect(result).toEqual(game)`. Low priority defensive case. Unit.

---

## Part B — UI-layer test plan

Framework: Vitest + `@testing-library/react` + `@testing-library/user-event`
+ jsdom, per `software-squad:frontend-testing`. Query by role/label/text only
— never CSS class or `data-*` test ids (Cell's `data-index` exists for the
Board's own ref-tracking, not for tests to query by). All handler props are
`vi.fn()` in isolated component tests; `App.test.tsx` uses the real
`useGame`/`useTimer` wiring for integration coverage.

Every new file gets its own `describe` block per component/hook, `it(...)`
names read as the spec (frontend convention, not xUnit
`Method_Scenario_Result` — that naming belongs to the dotnet skill and does
not apply here).

### B.1 `src/ui/Board.test.tsx` (17 cases, unit)

Render with a `state: GameState` built via `createGame(<difficulty>)` (real
engine object, not a mock) plus `vi.fn()` handlers for `onReveal`/`onFlag`/
`onChord`, so assertions are about Board's own wiring, not engine behavior.

| # | Case | Arrange / Act / Assert | Pins |
|---|---|---|---|
| 1 | renders an 9×9 grid of gridcells for Beginner | Render with `createGame(BEGINNER)`. Assert `screen.getAllByRole('gridcell')` has length 81. | R1, R2 |
| 2 | renders a 16×16 grid of gridcells for Intermediate | Same, `INTERMEDIATE`, length 256. | R1, R2 |
| 3 | renders a 30×16 grid of gridcells for Expert | Same, `EXPERT`, length 480. | R1, R2 |
| 4 | wraps each row of cells in an element with `role="row"` | Render Beginner. `within(getByRole('grid')).getAllByRole('row')` has length 9 (one per row); each row's `within(row).getAllByRole('gridcell')` has length 9. **Currently fails** — Board has no row wrapper. | Finding #1 regression |
| 5 | left-click on a covered cell calls `onReveal` with that cell's index | `userEvent.click` on the gridcell for "Row 5, column 5" (center, index 40). Assert `onReveal` called once with `40`. | R5, R13 |
| 6 | right-click on a covered cell calls `onFlag` with that cell's index and suppresses the context menu | `fireEvent.contextMenu(cell)` on index 0's gridcell. Assert `onFlag` called once with `0`; assert the fired event's `defaultPrevented` is `true`. | R7, R13 |
| 7 | ArrowRight moves the roving-tabindex cursor one cell right | Render, focus cell 0 (`cell0.focus()`), press `{ArrowRight}` via `userEvent.keyboard`. Assert cell 0 now has `tabIndex="-1"`, cell 1 has `tabIndex="0"`, and `document.activeElement` is cell 1. | R14 |
| 8 | ArrowUp at the top row keeps the cursor in place (no wraparound) | Focus cell 0 (row 0), press `{ArrowUp}`. Assert cursor is still cell 0. | R14 (clamped, no wrap) |
| 9 | ArrowDown at the bottom row keeps the cursor in place | Focus the last-row, first-column cell (index `width*(height-1)`), press `{ArrowDown}`. Assert cursor unchanged. | R14 |
| 10 | ArrowLeft at the leftmost column keeps the cursor in place | Focus a row-start cell (e.g. index 9 on Beginner), press `{ArrowLeft}`. Assert cursor unchanged. | R14 |
| 11 | ArrowRight at the rightmost column keeps the cursor in place | Focus a row-end cell (e.g. index 8 on Beginner), press `{ArrowRight}`. Assert cursor unchanged. | R14 |
| 12 | pressing Enter on the focused cell calls `onReveal` **exactly once** | Focus cell 0, `userEvent.keyboard('{Enter}')`. Assert `onReveal` called with `toHaveBeenCalledTimes(1)` (not 2). **Currently fails** — grid `onKeyDown` and the native `<button>` click both fire. | Finding #7 regression |
| 13 | pressing Space on the focused cell calls `onReveal` **exactly once** | Same as #12 with `{ }`/`' '`. | Finding #7 regression |
| 14 | pressing F on the focused cell calls `onFlag` exactly once with the cursor index | Focus cell 3, `userEvent.keyboard('f')`. Assert `onFlag` called once with `3`. | R14, R7 |
| 15 | cursor resets to cell 0 when status transitions to `ready` | Render with a `playing`-status state and non-zero prior cursor (simulate by moving cursor via arrow keys first), then rerender with a fresh `createGame` (`status:'ready'`) state. Assert cell 0 has `tabIndex="0"`. | R15 (new-game cursor reset) |
| 16 | does **not** move DOM focus into the board on initial mount | Render Board fresh (no prior interaction). Assert `document.activeElement` is **not** any of the board's gridcells (e.g. `document.body` or outside the grid container). **Currently fails** — the `useEffect` on `[cursor]` fires on mount with `cursor===0`. | Finding #3 regression |
| 17 | does not pass the whole `GameState` object down to `Cell` | `vi.mock('./Cell')` with a spy component capturing props. Render Board, inspect the mock's most recent call args for any cell. Assert the props object does **not** have a `gameState` key, and instead has a plain string prop carrying the aria-label (e.g. `ariaLabel`). **Currently fails** — Board passes `gameState={state}` to every `Cell`. | Finding #4 regression |

### B.2 `src/ui/Cell.test.tsx` (18 cases, unit)

Render `<Cell>` directly (it's `memo(forwardRef(...))`, renders fine
standalone) with a minimal `Props` object per case; `gameState` built via
`createGame(BEGINNER)` then overriding the one cell under test, matching the
pattern already used in `selectors.test.ts`.

| # | Case | Arrange / Act / Assert | Pins |
|---|---|---|---|
| 1 | covered cell has the "covered" aria-label | `cell.state:'covered'`. Assert `getByRole('gridcell')` name is `"Row 1, column 1, covered"`. | R1, §8 |
| 2 | flagged cell renders the flag glyph and "flagged" aria-label | `cell.state:'flagged'`. Assert an `<svg>` is present and aria-label is `"...flagged"`. | R7, §8 |
| 3 | revealed cell with 0 adjacent mines renders no numeral ("blank") | `cell.state:'revealed', adjacent:0`. Assert `getByRole('gridcell')` has empty text content and aria-label ends `"revealed, blank"`. | R4 |
| 4a–4h | revealed cell with N adjacent mines (N = 1..8) renders the numeral in the token color for N | Parameterize over 1-8: `cell.state:'revealed', adjacent:N`. Assert text content is `String(N)` and the numeral's inline style resolves to `var(--num-N)`. 8 separate cases (one per digit) so a single broken color doesn't hide behind a loop average. | R4, Don §1 |
| 5 | revealed mine cell (status `lost`) renders the mine glyph | `status:'lost', cell:{state:'revealed', hasMine:true}`. Assert an `<svg>` mine glyph renders. | R8 |
| 6 | the triggering mine gets a visually distinguishing class the other revealed mines don't | Render two Cells: one with `triggeringMine:true`, one `triggeringMine:false`, both `hasMine:true`, `status:'lost'`. Assert their rendered `className` strings differ (the triggering one contains an extra token). Do not assert on the glyph content itself (finding #6 notes both branches render the same `MineGlyph`). | R8, finding #6 (distinguishing mechanism, not the dead ternary itself) |
| 7 | flagged cell with no mine underneath, in a lost game, renders the wrong-flag glyph and aria-label | `status:'lost', cell:{state:'flagged', hasMine:false}`. Assert wrong-flag glyph (flag + X) renders and aria-label is `"...wrong flag"`. | R8 |
| 8 | auto-flagged mine cell on a won game renders as a normal flag, not distinguished | `status:'won', cell:{state:'flagged', hasMine:true}`. Assert it renders identically to a manually-placed flag (same glyph, no special class). | R9, Don §3 |
| 9 | the cursor cell has `tabIndex="0"`; a non-cursor cell has `tabIndex="-1"` | Two renders, `isCursor:true` / `isCursor:false`. Assert `tabIndex` attribute accordingly. | R14 roving tabindex |
| 10 | clicking the cell calls `onReveal` with its index | `userEvent.click`. Assert `onReveal` called once with the cell's `index` prop. | R5, R13 |
| 11 | right-clicking (contextmenu) the cell calls `onFlag` with its index and prevents the default context menu | `fireEvent.contextMenu`. Assert `onFlag` called once, event `defaultPrevented === true`. | R7, R13 |

(Table lists 11 rows; row 4 expands to 8 cases — total 18.)

### B.3 `src/ui/DifficultySelector.test.tsx` (4 cases, unit)

| # | Case | Arrange / Act / Assert | Pins |
|---|---|---|---|
| 1 | renders three radio controls labeled Beginner, Intermediate, Expert | Render with `current="beginner"`. Assert `getByRole('radio', {name:'Beginner'})` etc. all present. | R2 |
| 2 | the current difficulty's control is checked | `current="expert"`. Assert Expert's radio `.checked === true`, others `false`. | R2 |
| 3 | selecting a different difficulty calls `onSelect` with that Difficulty object | `current="beginner"`, click Expert's radio. Assert `onSelect` called once with an object `{id:'expert', ...}` (deep-equal `EXPERT`). | R2, R15 |
| 4 | the group has `role="radiogroup"` with an accessible name "Difficulty" | Assert `getByRole('radiogroup', {name:'Difficulty'})` exists. | Don §8 |

### B.4 `src/ui/HeaderBar.test.tsx` (1 case, unit)

| # | Case | Arrange / Act / Assert | Pins |
|---|---|---|---|
| 1 | renders mine counter, face button, and timer counter in that left-to-right DOM order | Render with fixed props. Query all three via role/label, assert their DOM order via `compareDocumentPosition` (or query the container's children order). | Don §2 layout |

### B.5 `src/ui/LcdCounter.test.tsx` (5 cases, unit)

| # | Case | Arrange / Act / Assert | Pins |
|---|---|---|---|
| 1 | displays a positive value zero-padded to 3 digits | `value={7}`. Assert text content `"007"`. | R11, R12, Don §1 |
| 2 | displays a negative value with a leading minus and 2-digit padding | `value={-5}`. Assert text content `"-05"`. | R12 (negative allowed) |
| 3 | clamps display at 999 for values above it | `value={1500}`. Assert `"999"`. | R11 cap |
| 4 | clamps display at -99 for values below it | `value={-150}`. Assert `"-99"`. | Don §6.2 field width |
| 5 | has an `aria-label` from the `label` prop and is not a live region | `label="Mines remaining"`. Assert `getByLabelText('Mines remaining')` exists and has no `aria-live` attribute. | Don §6.1/§6.2/§8 (not live) |

### B.6 `src/ui/FaceButton.test.tsx` (7 cases, unit)

| # | Case | Arrange / Act / Assert | Pins |
|---|---|---|---|
| 1 | shows the neutral face for `status:'ready'` | Assert `NeutralFace` svg renders (query by the button; assert `WinFace`/`LossFace` markers absent — e.g. distinguish via a stable, queryable attribute each glyph could expose, or assert exactly one `<svg>` child and snapshot its distinguishing path data is out of scope — simplest: assert via `container.querySelectorAll('svg')` length 1 combined with the other two states' tests to differentiate by exclusion). | R15, Don §1 |
| 2 | shows the neutral face for `status:'playing'` | Same pattern. | R15 |
| 3 | shows the win face for `status:'won'` | Same pattern, distinguish from neutral/loss. | R9, R15 |
| 4 | shows the loss face for `status:'lost'` | Same pattern. | R8, R15 |
| 5 | clicking the button calls `onNewGame` | `userEvent.click`. Assert called once. | R15 |
| 6 | activating the button via keyboard (Enter or Space) calls `onNewGame` | Focus button, `userEvent.keyboard('{Enter}')`. Assert called once. Repeat for Space as a second case or combine as parameterized. | R14, R15 |
| 7 | the button has a discoverable accessible name | `getByRole('button', {name: /new game/i})` resolves. (Passes today via `title`; becomes a real guard once nit #10's `aria-label` fix lands — no behavior change expected either way.) | Nit #10 (low priority) |

### B.7 `src/ui/StatusLine.test.tsx` (2 cases, unit)

| # | Case | Arrange / Act / Assert | Pins |
|---|---|---|---|
| 1 | renders the given text | `text="In progress."`. Assert `screen.getByText('In progress.')`. | Don §6.5 |
| 2 | is a polite live region | Assert `getByRole('status')` exists and has `aria-live="polite"`. | Don §8 (only live region) |

### B.8 `src/hooks/useTimer.test.ts` (8 cases, unit — Vitest fake timers)

Use `renderHook` from `@testing-library/react` and `vi.useFakeTimers()` /
`vi.advanceTimersByTime()`.

| # | Case | Arrange / Act / Assert | Pins |
|---|---|---|---|
| 1 | starts at 0 for `status:'ready'` | `renderHook(() => useTimer('ready'))`. Assert `result.current.elapsed === 0`. | R11 |
| 2 | does not increment while status stays `ready` | Advance timers 5000ms. Assert still `0`. | R11 |
| 3 | increments once per second once status becomes `playing` | `rerender` with `'playing'`, advance 3000ms. Assert `elapsed === 3`. | R11 |
| 4 | stops incrementing when status becomes `won` | From a running timer, `rerender('won')`, advance another 5000ms. Assert elapsed unchanged from its value at the moment of transition. | R11, R9 |
| 5 | stops incrementing when status becomes `lost` | Same as #4 with `'lost'`. | R11, R8 |
| 6 | resets to 0 when status returns to `ready` | From `'won'`/`'lost'`, `rerender('ready')`. Assert `elapsed === 0`. | R11, R15 |
| 7 | caps displayed elapsed at 999 | `rerender('playing')`, advance 1_005_000ms. Assert `elapsed === 999`, not higher. | R11 cap |
| 8 | clears its interval on unmount | `vi.spyOn(global, 'clearInterval')`, render `'playing'`, `unmount()`. Assert `clearInterval` was called. | No leaked timers |

### B.9 `src/hooks/useGame.test.ts` (7 cases, unit)

`renderHook(() => useGame(BEGINNER))`; call the returned action functions
inside `act(...)`.

| # | Case | Arrange / Act / Assert | Pins |
|---|---|---|---|
| 1 | initial state is `createGame(BEGINNER)` | Assert `result.current.state.status === 'ready'`, `cells.length === 81`. | R1 |
| 2 | `reveal(index)` updates state via the reducer | `act(() => result.current.reveal(0))`. Assert `cells[0].state === 'revealed'` (or `'lost'` handled — assert `status !== 'ready'`). | R5 |
| 3 | `flag(index)` toggles a flag | `act(() => result.current.flag(0))`. Assert `cells[0].state === 'flagged'`. | R7 |
| 4 | `chord(index)` is a no-op | `act(() => result.current.chord(0))`. Assert state unchanged (`toEqual` the pre-call state). | Chord M1 stub |
| 5 | `newGame()` resets to a fresh `ready` state | Reveal something first, then `act(() => result.current.newGame())`. Assert `status === 'ready'`, all cells covered again. | R15 |
| 6 | `setDifficulty(d)` regenerates the board at the new size | `act(() => result.current.setDifficulty(EXPERT))`. Assert `cells.length === 480`, `difficulty.id === 'expert'`. | R2, R15 |
| 7 | the five dispatcher functions are referentially stable across re-renders | `rerender()` with no prop change. Assert `reveal`/`flag`/`chord`/`newGame`/`setDifficulty` are the same function references before and after (the `useCallback([])` contract). | Perf/correctness of memoized handlers passed to `Board`/`Cell` |

### B.10 `src/styles/tokens.test.ts` (1 case, unit — regression guard)

Since the focus-outline/number-color collision (finding #2) is a plain CSS
value clash, verify it with a lightweight parse rather than a full contrast
calculator (contrast ratio itself is a manual/documented check, per the
implementation notes; this test only guards against the exact regression
Linus found).

| # | Case | Arrange / Act / Assert | Pins |
|---|---|---|---|
| 1 | `--focus-outline` is not equal to any of `--num-1` through `--num-8` | Read `src/styles/tokens.css` as text (`fs.readFileSync`), extract each `--num-N` and `--focus-outline` value via a simple regex, assert the focus value is not included in the set of 8 number-color values. | Finding #2 regression |

### B.11 `src/App.test.tsx` (10 cases, **integration** — real `useGame`/`useTimer`, fake timers where noted)

This is the cross-component wiring layer: real reducer, real timer, full
render tree. Mouse cases use `userEvent`; keyboard cases use
`userEvent.tab()` / `userEvent.keyboard()`. Where a case needs a
deterministic mine layout, mock `Math.random`:

> **Determinism technique:** `placeMines` builds its candidate pool in
> ascending index order and always excludes only `safeIndex` and its
> neighbors (see `src/game/board.ts`). If `Math.random` is stubbed to always
> return `0`, the very first mine placement always resolves to
> `candidates[0]` — the lowest-index cell not excluded. So: reveal a
> **center** cell first (e.g. Beginner index 40, "Row 5, column 5" — always
> safe per R3 regardless of layout), then clicking index 0 ("Row 1, column
> 1") is **guaranteed** to hit a mine, because index 0 was never excluded
> and is always `candidates[0]` under this mock. This gives a fully
> deterministic loss without needing to know the other 9 mine positions.

| # | Case | Arrange / Act / Assert | Pins |
|---|---|---|---|
| 1 | fresh page load shows the ready state for Beginner | Render `<App/>`. Assert status line reads `"Ready. Beginner — 10 mines."`, mines counter shows `"010"`, timer shows `"000"`, face is neutral. | R1, R11, R12, R15, Don §6.5/§7 |
| 2 | the first reveal of a game is always safe, regardless of which cell is clicked | Click the gridcell "Row 5, column 5" (center, index 40) as the very first action. Assert status becomes `"In progress."` (not lost) and that cell is now revealed. Relies on R3, not luck. | R3, R5 |
| 3 | the timer starts only after the first reveal, not on a flag-only action | Fake timers. Right-click a covered cell (flag) first, advance 3000ms — assert timer still `"000"`. Then reveal a cell, advance 3000ms — assert timer now `"003"`. | R11 (flagging doesn't start timer) |
| 4 | flagging a cell decrements the mine counter; unflagging restores it | Right-click a covered cell. Assert counter `"009"`. Right-click again (unflag). Assert counter `"010"`. | R12 |
| 5 | activating the face button mid-game resets counter, timer, face, and status | Reveal a cell, flag another, let fake-timer tick a few seconds. Click the face button. Assert counter back to `"010"`, timer `"000"`, face neutral, status line `"Ready. Beginner — 10 mines."`. | R15 |
| 6 | switching difficulty mid-game abandons the current board and starts fresh at the new size | Reveal a cell on Beginner, then select the Intermediate radio. Assert the grid now has 256 gridcells and the counter reads `"040"`. | R2, R15 |
| 7 | a deterministic loss reveals all mines, distinguishes the triggering one, marks a wrong flag, and locks input | `vi.spyOn(Math, 'random').mockReturnValue(0)`. Reveal index 40 (safe). Right-click index 39 (a neighbor of 40, guaranteed safe per R3) to place a flag on a non-mine cell. Reveal index 0 (guaranteed mine per the technique above). Assert: exactly 10 gridcells now have an aria-label containing `"mine"`; exactly one of them contains `"triggering"` (must be index 0's cell); index 39's cell has aria-label containing `"wrong flag"`; face shows the loss face; status line reads `"You lose. Time: 0s."`; clicking a still-covered cell afterward does not reveal it (input locked). | R8, R13 |
| 8 | keyboard-only Tab order visits difficulty controls, then the face button, then the board — in that order | From page load (`document.body` focused), `userEvent.tab()` four times. After tab 1: Beginner radio focused. After tab 2: Intermediate. After tab 3: Expert. After tab 4: the face button. After a 5th tab: focus lands on the board's cursor cell (`"Row 1, column 1, covered"`). | R14, Don §5.2 (corrected), finding #5 — resolved per Don's Option A ruling |
| 9 | keyboard-only play: arrow-navigate, reveal with Enter exactly once, and Tab out of the board without being trapped | Tab into the board (per case 8). `{ArrowRight}` — assert focus moves to "Row 1, column 2". `{Enter}` — assert that cell becomes revealed and `onReveal`-driven state change happened exactly once (no double-reveal artifact). `{Tab}` from the board — assert focus leaves the grid (wraps to the Beginner radio or otherwise exits the `role="grid"` container), even though the game may now be mid-play. | R14, finding #7 (integration-level), Don §8 (no trap) |
| 10 | after a loss, keyboard action keys no-op but arrow navigation still works | Using the deterministic-loss setup from case 7, with board focus on a still-covered cell: press `{Enter}` — assert the cell's aria-label is unchanged (still covered, not revealed). Press `f` — assert it does not become flagged. Press `{ArrowRight}` — assert the cursor **does** move (board stays navigable per Don §6.3 item 7 / §8's no-trap rule). | R8 input lockout + Don §8 keyboard-trap check |

**Caveat on finding #4 (memo effectiveness):** true render-skip verification
(proving `Cell`'s function body did not re-execute) needs render-count
instrumentation that Testing Library doesn't provide out of the box without
adding a dependency. Board.test.tsx case 17 verifies the *prop contract*
that makes memoization possible (no whole-`gameState` prop passed down) —
that is the testable, brief-scoped proxy for "memo effectiveness." Full
render-count proof, if wanted later, needs a `why-did-you-render`-style tool
and is out of scope for this plan.

---

## Part C — Manual verification checklist (M1 ship gate)

Steve's milestone gate: *"every Given/When/Then in [R1–R9, R11, R12, R13,
R15, R14 minus chord] passes, across all three difficulties, via mouse-only
and keyboard-only playthroughs."* Automated tests above cover the mechanics;
this checklist is the actual human playthrough sign-off — run `npm run dev`
(or the `run` skill) and go through it once per difficulty for both input
modes (6 runs total: 3 difficulties × {mouse, keyboard}).

### Mouse-only playthrough (repeat for Beginner, Intermediate, Expert)

- [ ] Page loads directly into a covered board at the selected/default
      difficulty; counter shows the difficulty's mine total; timer shows
      `000`; face is neutral; no dialog/spinner appears.
- [ ] Left-clicking any cell as the first action never loses immediately
      (R3) — try it near a corner and near the center.
- [ ] Revealing a numbered cell shows the correct color per Don §1's table
      (spot-check a few different digits if the board offers them).
- [ ] Revealing a zero-adjacent cell cascades to reveal a connected region
      and stops at a ring of numbered cells (does not blow past it).
- [ ] Right-clicking a covered cell flags it (flag glyph appears, counter
      decrements); right-clicking again unflags it (counter increments).
      No browser context menu ever appears anywhere on the board.
- [ ] Right-clicking an already-revealed cell does nothing.
- [ ] Left-clicking a flagged cell does nothing (must unflag first).
- [ ] Playing until either a win or a loss occurs (retry via New Game as
      needed to hit both at least once per difficulty across the whole
      checklist run, not necessarily every single run):
  - **On loss:** timer stops and holds; every mine is revealed; the
    triggering mine is visibly distinguished (red fill) from the rest; any
    wrongly-flagged cell shows the X-overlay; face shows the loss face;
    status line reads "You lose. Time: Ns."; no further cell can be
    revealed or flagged.
  - **On win:** timer stops and holds; every remaining covered cell (all
    mines) auto-flags; face shows the win face; status line reads "You
    win! Time: Ns. Difficulty: <name>."; no further action changes the
    board.
- [ ] Clicking the face button at any point (mid-game, after win, after
      loss) immediately starts a fresh game at the same difficulty: board
      re-covers, counter/timer reset, face returns to neutral, status line
      returns to "Ready."
- [ ] Clicking a different difficulty button at any point (mid-game,
      won, or lost) abandons the current game with no confirmation prompt
      and starts a fresh board at the new size/mine count.
- [ ] At Expert (30×16), the whole board is visible without horizontal
      page scrolling on a normal desktop window (~900px+ wide).

### Keyboard-only playthrough (repeat for Beginner, Intermediate, Expert; no mouse used at all)

- [ ] Starting from page load, pressing Tab repeatedly visits: Beginner →
      Intermediate → Expert → the face button → into the board — in that
      order (face **before** board, confirmed ruling). Shift+Tab reverses
      it exactly.
- [ ] Focus does **not** jump into the board on page load — the first Tab
      press should focus the Beginner control, not a board cell.
- [ ] Once focus is inside the board, exactly one cell shows a clearly
      visible focus outline at all times, and the outline color is visibly
      distinct from every numeral color you encounter (not the same blue/navy
      as a "4", etc.).
- [ ] Arrow keys move the focus cursor one cell at a time in all four
      directions; at every board edge, the matching arrow key keeps the
      cursor in place (no wraparound to the opposite edge).
- [ ] Pressing Enter (and separately, on another cell, Space) reveals the
      focused cell — confirm it does not "double reveal" or otherwise
      misbehave (watch for a cascade triggering twice, or a mine cell
      registering two losses).
- [ ] Pressing F toggles the flag on the focused cell; the counter updates;
      Enter/Space on a flagged cell does nothing until F removes the flag.
- [ ] A full game is completable to both a win and a loss using only Tab,
      Shift+Tab, arrow keys, Enter/Space, and F — no mouse click at any
      point.
- [ ] After a win or loss, arrow keys still move the focus cursor around
      the board (not stranded, not trapped), but Enter/Space/F no longer
      reveal/flag any cell.
- [ ] After a win or loss, Tab (and Shift+Tab) still escapes the board to
      the adjacent control — keyboard focus is never trapped inside the
      grid.
- [ ] The face button and difficulty buttons are both reachable and
      activatable via Tab + Enter/Space alone, and doing so resets the game
      exactly as the mouse path does.
- [ ] Turn on a screen reader (NVDA/VoiceOver, whichever is available) for
      at least one difficulty: confirm each arrow-key move announces the
      cell's row/column and state, and that the win/loss status line
      announcement fires exactly once at the end of the game (not
      repeatedly, not silently).

---

## Implementation order (for Aaron/Sophie)

Build and land in this order — each stage is runnable/green before the next,
and later stages depend on earlier ones existing:

1. **Engine gap-fill (Part A, 9 cases).** Pure functions, no DOM, fastest
   feedback, and #3/#4/#6 above directly de-risk the UI-layer memo/copy-on-write
   assumptions the component tests below build on.
2. **Presentational leaf components** — `StatusLine`, `LcdCounter`,
   `FaceButton`, `DifficultySelector` (Parts B.5–B.7, B.3–B.4). No
   interaction complexity, establishes the role/label query patterns reused
   everywhere else.
3. **`Cell.test.tsx` (B.2).** Establishes every visual-state assertion
   `Board.test.tsx` will build on top of.
4. **`Board.test.tsx` (B.1)**, including the three regression cases (#4
   row structure, #12/13 double-dispatch, #16 focus-on-mount, #17
   gameState-prop). These are the highest-value cases in the whole plan —
   they pin four of Linus's five should-fix findings.
5. **`useTimer.test.ts` and `useGame.test.ts` (B.8–B.9).** Hooks in
   isolation before wiring them together in `App`.
6. **`tokens.test.ts` (B.10).** One quick case, any point after step 1.
7. **`App.test.tsx` (B.11).** Depends on every layer above being correct;
   this is where the tab-order ruling (case 8) and the deterministic
   loss integration (case 7) live.
8. **Manual verification checklist (Part C).** Run only once the automated
   suite above is green — it is the human sign-off gate, not a substitute
   for it.

---

## Case count summary

| Group | Unit | Integration | Total |
|---|---|---|---|
| Engine gap-fill (Part A) | 9 | 0 | 9 |
| Board.tsx | 17 | 0 | 17 |
| Cell.tsx | 18 | 0 | 18 |
| DifficultySelector.tsx | 4 | 0 | 4 |
| HeaderBar.tsx | 1 | 0 | 1 |
| LcdCounter.tsx | 5 | 0 | 5 |
| FaceButton.tsx | 7 | 0 | 7 |
| StatusLine.tsx | 2 | 0 | 2 |
| useTimer hook | 8 | 0 | 8 |
| useGame hook | 7 | 0 | 7 |
| tokens.css regression | 1 | 0 | 1 |
| App.tsx (cross-component) | 0 | 10 | 10 |
| **Total** | **79** | **10** | **89** |

Plus the 6-run manual verification checklist (3 difficulties × mouse/keyboard)
as the final human sign-off, not counted in the automated total above.
