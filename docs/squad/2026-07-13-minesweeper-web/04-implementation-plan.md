# Implementation plan: minesweeper-web (Milestone 1)

**Author:** Brendan, Senior Frontend Developer
**Date:** 2026-07-13
**Executes:** Sophie, Junior Frontend Developer
**Sources:** 01-requirements.md (Tom), 02-mvp-cut.md (Steve), 03-ux-design.md (Don)

## 0. How to use this plan

This is a build spec, not a suggestion. Every architectural decision is already
made below — file layout, module boundaries, types, function signatures,
component props, and the exact order to build in. Your job is to implement it
test-first. If something here is genuinely underspecified or contradicts a
requirement, **stop and flag it** in your implementation notes rather than
inventing a design.

Scope is **Milestone 1** (R1–R9, R11, R12, R13, R15, and R14 minus the chord
key). Chording is Milestone 2 but its seams are wired now as no-op stubs per
Steve's design note and Don's section 4 mouse-chord note — see §11.

Work TDD (`superpowers:test-driven-development`): failing test → minimal code →
green → refactor → commit. Commit at every green point using conventional
commits on a `feature/minesweeper-web` branch (do not push or merge — that is
the CEO's call).

---

## 1. Stack decision

| Choice | Decision | Justification |
|---|---|---|
| Framework | **React 18** | House frontend standard greenfield default. |
| Language | **TypeScript, strict mode** | House standard; `any` is banned without a written reason. |
| Build/dev | **Vite** | House standard greenfield default; zero-config dev server + fast build. |
| Package manager | **npm** | House standard greenfield default. |
| Unit/component tests | **Vitest + @testing-library/react + jsdom** | House testing standard. |
| Styling | **Plain CSS + CSS Modules**, tokens in one `tokens.css` | Lightest option the standards allow; this is a single-screen game with a bespoke retro look — no Tailwind/styled-components dependency is justified. Design tokens (colors, cell size) live in CSS variables per the "tokens over hardcoded values" rule. |
| State management | **`useReducer` over a pure engine** | No Redux/Zustand. Client state only, no server state — a reducer wrapping the pure game module is the correct-altitude tool. |
| Routing | **None** | Single screen, no navigation (Don §2). |

**Runtime dependencies: `react`, `react-dom` only.** Everything else is
devDependencies. No other package ships in the bundle without a one-line
justification added to your implementation notes.

There is intentionally **no backend, no router, no data-fetching library, no
state library, no CSS framework** — this is a self-contained client-side game
(requirements §"This is a self-contained client-side game").

---

## 2. Project scaffolding

Create these at the repo root (`C:\Users\stefs\projects\minesweeper`). The
directory currently holds only `docs/` and `.claude/`.

**Step 0 files** (exact contents you can adjust only for version bumps):

`package.json` scripts:
```json
{
  "name": "minesweeper",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest",
    "lint": "eslint . && prettier --check .",
    "format": "prettier --write ."
  }
}
```

- `index.html` — root div `#root`, loads `/src/main.tsx`.
- `tsconfig.json` — `strict: true`, `noUncheckedIndexedAccess: true` (this game
  indexes flat arrays constantly; this flag catches out-of-bounds bugs at
  compile time), `jsx: "react-jsx"`, `moduleResolution: "bundler"`.
- `vite.config.ts` — React plugin + Vitest config block (`test.environment =
  "jsdom"`, `test.globals = true`, `test.setupFiles = "./src/test/setup.ts"`).
- `src/test/setup.ts` — imports `@testing-library/jest-dom`.
- ESLint (flat config `eslint.config.js`) + Prettier per house standard. Fix
  lint, never suppress; every disable comment needs a reason.

Dev dependencies: `vite`, `@vitejs/plugin-react`, `typescript`, `vitest`,
`jsdom`, `@testing-library/react`, `@testing-library/user-event`,
`@testing-library/jest-dom`, `eslint`, `prettier` + the React/TS ESLint plugins.

Commit: `chore: scaffold vite + react + typescript + vitest project`.

---

## 3. Directory & module layout

```
src/
├── main.tsx                     # ReactDOM root, renders <App/>
├── App.tsx                      # top-level composition + useGame wiring
├── game/                        # PURE logic. No React. No DOM. No timers. No Math.random in hot paths (injected).
│   ├── types.ts                 # GameState, Cell, Difficulty, GameStatus, Action, Rng
│   ├── difficulty.ts            # the three presets (R2)
│   ├── grid.ts                  # index<->(row,col) math, neighbor enumeration
│   ├── board.ts                 # createBoard, placeMines (first-click-safe), computeAdjacents
│   ├── engine.ts                # reveal / toggleFlag / chord / newGame — the state machine
│   ├── selectors.ts             # minesRemaining, cellAriaLabel, isInputLocked
│   └── index.ts                 # public barrel: re-export engine + types + selectors
├── ui/
│   ├── Board.tsx                # role="grid"; owns roving tabindex + cursor; renders rows/cells
│   ├── Cell.tsx                 # React.memo; one gridcell; visual state -> classes/glyph
│   ├── HeaderBar.tsx            # layout: counter | face | timer
│   ├── LcdCounter.tsx           # 3-digit zero-padded LCD (mines + timer both use this)
│   ├── FaceButton.tsx           # new-game control, face state (R15)
│   ├── DifficultySelector.tsx   # radiogroup of 3 (R2)
│   ├── StatusLine.tsx           # role="status" aria-live=polite
│   ├── glyphs.tsx               # inline SVG: flag, mine, wrong-flag X (NOT emoji, Don §1)
│   └── *.module.css             # colocated styles per component
├── hooks/
│   ├── useGame.ts               # useReducer(engine) + newGame/difficulty; exposes state + dispatch
│   └── useTimer.ts              # wall-clock seconds; start/stop/reset driven by status
├── styles/
│   └── tokens.css               # CSS variables: number colors, cell size, LCD colors, focus outline
└── test/
    └── setup.ts
```

**The hard boundary (non-negotiable, per the brief and Steve's note):**
`src/game/**` imports nothing from `react`, `react-dom`, or `src/ui/**`. It is
pure functions over plain data. This is what lets Kent unit-test the entire game
loop with no DOM. The UI layer is a thin renderer of engine state plus input
plumbing. If you find yourself reaching for `react` inside `src/game/`, you have
put logic in the wrong layer.

---

## 4. State model (`src/game/types.ts`)

Define exactly these. Flat arrays indexed `row * width + col` — no nested
arrays; it keeps neighbor math and immutable updates simple.

```ts
export type GameStatus = 'ready' | 'playing' | 'won' | 'lost';
// 'ready'   = board exists, mines not yet placed, timer not running (fresh/after new game)
// 'playing' = first reveal happened, mines placed, timer running
// 'won' | 'lost' = terminal; input locked

export type CellVisual = 'covered' | 'revealed' | 'flagged';

export interface Cell {
  readonly hasMine: boolean;
  readonly adjacent: number;      // 0-8, valid only once mines are placed
  readonly state: CellVisual;
}

export interface Difficulty {
  readonly id: 'beginner' | 'intermediate' | 'expert';
  readonly label: string;         // "Beginner" etc. (no i18n this job — out of scope)
  readonly width: number;
  readonly height: number;
  readonly mines: number;
}

export interface GameState {
  readonly status: GameStatus;
  readonly difficulty: Difficulty;
  readonly cells: readonly Cell[];        // length = width * height
  readonly minesPlaced: boolean;
  readonly flagsPlaced: number;
  readonly revealedSafe: number;          // count of revealed non-mine cells (for win check)
  readonly triggeringMine: number | null; // index of the mine that lost the game (R8), else null
}

export type Rng = () => number;           // defaults to Math.random; injected for deterministic tests

export type Action =
  | { type: 'reveal'; index: number }
  | { type: 'flag'; index: number }
  | { type: 'chord'; index: number }      // M1: no-op stub (see §11)
  | { type: 'newGame' }
  | { type: 'setDifficulty'; difficulty: Difficulty };
```

Notes:
- Cells are `readonly` and updated copy-on-write (§6.4). This is not
  ceremony — it gives `Cell.tsx` referential stability so `React.memo` can skip
  the ~unchanged 470 cells after a reveal.
- "Wrong flag" and "is this the triggering mine" are **derived at render time**
  from `status`, `Cell.hasMine`, `Cell.state`, and `triggeringMine` — do not
  store them as cell fields. See §7 Cell and §5 selectors.

---

## 5. Selectors (`src/game/selectors.ts`)

Pure derivations the UI needs. Keep them here, not in components:

```ts
minesRemaining(state): number          // state.difficulty.mines - state.flagsPlaced (may be negative, R12)
isInputLocked(state): boolean          // status === 'won' || status === 'lost'
cellAriaLabel(state, index): string    // Don §8 pattern, computed from status + cell
statusLineText(state, elapsed): string // Don §6.5 table
```

`cellAriaLabel` examples (Don §8): `"Row 3, column 5, covered"`,
`"Row 3, column 5, flagged"`, `"Row 3, column 5, revealed, 2 adjacent mines"`,
`"Row 3, column 5, revealed, blank"`, `"Row 3, column 5, mine"` (rows/cols
1-indexed for humans). Wrong-flag / triggering-mine variants only apply when
`status === 'lost'`.

`statusLineText` maps Don §6.5 exactly:
- `ready` → `"Ready. {label} — {mines} mines."`
- `playing` → `"In progress."`
- `won` → `"You win! Time: {elapsed}s. Difficulty: {label}."`
- `lost` → `"You lose. Time: {elapsed}s."`

---

## 6. The engine (`src/game/engine.ts` + `board.ts` + `grid.ts`)

This is the heart of the job and where most tests live. Build it first, fully,
before any UI (Steve's sequence step 1–2).

### 6.1 Grid math (`grid.ts`)
```ts
toIndex(row, col, width): number
toCoord(index, width): { row: number; col: number }
neighbors(index, width, height): number[]   // up to 8 in-bounds neighbor indices
```
`neighbors` is used by mine-count computation, cascade, first-click safety, and
(M2) chord. Get it right and tested once.

### 6.2 Board creation (`board.ts`)
```ts
createBoard(difficulty): Cell[]
// width*height cells, all { hasMine:false, adjacent:0, state:'covered' }.
// Mines are NOT placed here — placement is deferred to first reveal (R3).

placeMines(cells, difficulty, safeIndex, rng): Cell[]
// Returns a NEW array with `mines` cells flagged hasMine=true, chosen uniformly
// at random via rng, EXCLUDING safeIndex AND its neighbors (R3 first-click
// safety: clicked cell and its immediate neighbors are guaranteed mine-free).
// Then recompute `adjacent` for every non-mine cell.

computeAdjacents(cells, width, height): Cell[]  // helper used by placeMines
```
First-click safety algorithm: build the candidate pool = all indices except
`safeIndex` and `neighbors(safeIndex)`. Shuffle-or-sample `mines` of them via
`rng`. (Expert = 99 mines, pool ≥ 480 − 9 = 471, always sufficient.) Inject
`rng` so Kent can pass a seeded generator and assert exact placements.

### 6.3 `createGame` / `newGame`
```ts
createGame(difficulty): GameState
// status:'ready', cells:createBoard(difficulty), minesPlaced:false,
// flagsPlaced:0, revealedSafe:0, triggeringMine:null
```
`newGame` action → `createGame(state.difficulty)`.
`setDifficulty` action → `createGame(action.difficulty)` (R2: abandon current,
fresh board, no confirmation).

### 6.4 `reveal(state, index, rng?)` — the central transition
Order of operations (each returns a new state; **never mutate**):
1. If `isInputLocked(state)` → return state unchanged (R8/R9 input lockout).
2. If target cell is `flagged` or already `revealed` → return unchanged (R5).
3. **First reveal of the game** (`!state.minesPlaced`): place mines with
   `safeIndex = index` (R3), set `minesPlaced:true`, `status:'playing'`. The
   timer starts off this `ready→playing` transition (handled in the hook, §8).
4. If the revealed cell `hasMine` → **loss** (R8): set `status:'lost'`,
   `triggeringMine:index`, reveal ALL mine cells (set their state to
   `revealed`). Return.
5. Else reveal the cell. If its `adjacent === 0`, run **flood-fill cascade**
   (R6): iteratively reveal all covered, **unflagged** neighbors; for every
   newly revealed zero-adjacent cell, enqueue its neighbors; **flagged cells are
   skipped and stay covered+flagged** (R6 second bullet). Use an explicit
   queue/stack, not recursion, to avoid stack depth issues on large open areas.
6. Update `revealedSafe` to the count of revealed non-mine cells.
7. **Win check** (R9): if `revealedSafe === totalCells − mines` → set
   `status:'won'` and auto-flag every remaining covered cell (they are all
   mines by definition). Timer stops off this transition (hook).

Copy-on-write rule: produce a new `cells` array but reuse the existing `Cell`
object reference for any cell that did not change this transition. This is a
correctness-adjacent performance requirement for `React.memo` (§7).

### 6.5 `toggleFlag(state, index)` (R7, R12)
1. If `isInputLocked` → unchanged.
2. If cell is `revealed` → unchanged (only covered cells flag, R7).
3. If `covered` → `flagged`, `flagsPlaced + 1`. If `flagged` → `covered`,
   `flagsPlaced − 1`. Flagging does **not** start the timer and does not place
   mines (mines are placed on first *reveal* only).

### 6.6 `chord(state, index, rng?)` — M1 STUB
```ts
export function chord(state: GameState, _index: number, _rng?: Rng): GameState {
  return state; // Milestone 1: no-op. Milestone 2 implements N-flags-match reveal (R10).
}
```
The signature and the `{type:'chord'}` action exist now so M2 is wiring, not
refactoring (Steve's note; Don §4/§9). Write **one** test asserting it is a
no-op in M1, marked so M2 replaces it.

### 6.7 Reducer
`engine.ts` exports `reducer(state, action): GameState` dispatching to the
functions above. `rng` defaults to `Math.random`; expose an internal seam so
tests inject a deterministic `rng` (e.g. `createReducer(rng)` factory, or accept
rng on the reveal action for tests). Keep the default path zero-config for the
hook.

---

## 7. UI components

All components are small, typed, single-purpose (house standard). Props sketched
below; add nothing the component does not use.

### `App.tsx`
Composition root. Calls `useGame()`, derives `elapsed` from `useTimer`, lays out
title → `DifficultySelector` → `HeaderBar` → `Board` → `StatusLine` per Don §2.
Passes `dispatch` handlers down. Suppresses the board `contextmenu` here or on
Board (§ mouse handling).

### `DifficultySelector.tsx` (R2, Don §5.4, §8)
```ts
interface Props {
  current: Difficulty['id'];
  onSelect: (d: Difficulty) => void;   // dispatch setDifficulty
}
```
`role="radiogroup"` wrapping three `role="radio"` buttons (or toggle buttons
with `aria-pressed` — Don §8 says either is fine; use radiogroup). Always
enabled, even mid-game. Native `<button>`s → Enter/Space activation for free.
Tab order positions 1–3 (Don §5.2).

### `HeaderBar.tsx`
Pure layout: `<LcdCounter value={minesRemaining}/>` left, `<FaceButton/>`
center, `<LcdCounter value={elapsed}/>` right (Don §2).

### `LcdCounter.tsx` (R11, R12, Don §1, §6.1, §6.2)
```ts
interface Props { value: number; label: string; }  // label for aria (e.g. "Mines remaining")
```
Renders 3 digits, zero-padded (`007`), black field + red/orange segmented-style
numerals from tokens. Negative → leading `-` replacing a leading zero (`-05`,
Don §6.2). Clamp display to `[-99, 999]` range of the 3-char field; timer value
is pre-capped at 999 by `useTimer`. **Not** an aria-live region (Don §6.1/§8):
give it an `aria-label` but not `aria-live`.

### `FaceButton.tsx` (R15, Don §1)
```ts
interface Props { status: GameStatus; onNewGame: () => void; }
```
Native `<button>`. Face by status: `playing`/`ready` 🙂, `won` 😎, `lost` 😵.
Render faces as **inline SVG or a styled glyph, not literal emoji** (Don §1
cross-platform consistency) — put them in `glyphs.tsx`. The transient 😮
mouse-held "oh" face is **polish, optional, skip for M1** (Don §1 says
implementers may skip it without failing acceptance). Tab order position 5.

### `Board.tsx` (R1, R13, R14 keyboard, Don §5.1, §8)
```ts
interface Props {
  state: GameState;
  onReveal: (index: number) => void;
  onFlag: (index: number) => void;
  onChord: (index: number) => void;   // wired now; dispatches chord (no-op in M1)
}
```
Responsibilities:
- Render `role="grid"`; one `role="row"` per row; `Cell` per cell.
- **Roving tabindex** (Don §5.1): hold `cursor` (focused index) in local state
  (`useState`), default 0. Exactly the cursor cell has `tabIndex=0`; all others
  `tabIndex=-1`. Arrow keys move cursor **clamped, no wrap** (Don §5.3) and call
  `.focus()` on the new cell (use a ref map or `querySelector` by data-index).
  Reset cursor to 0 on new game / difficulty change (watch a `resetKey` derived
  from status transitions to `ready`, or lift cursor reset into `useGame`).
- Key handling on the grid (Don §5.3): Arrow → move; Enter/Space → `onReveal`;
  `F` → `onFlag`; `C` → `onChord` (no-op M1, wired M2). Enter/Space and F map to
  exactly one action each — never both (Don §5.3 correctness note).
- Mouse: left click → `onReveal`; right click → `onFlag` with `preventDefault`
  on `contextmenu` (R13, Don §4). Wire `mousedown`/`mouseup` two-button
  detection → `onChord` (no-op M1) so M2 is wiring only (Don §4 note).
- Board is a **single tab stop**; internal movement is arrows, not Tab (Don
  §5.1). Never trap focus — Tab/Shift+Tab escapes even when won/lost (Don §8).

### `Cell.tsx` (Don §3 states, §1 colors/glyphs, §8 aria)
```ts
interface Props {
  cell: Cell;
  index: number;
  row: number; col: number;          // for aria label / data attributes
  status: GameStatus;
  triggeringMine: boolean;           // index === state.triggeringMine
  isCursor: boolean;                 // roving tabindex owner
  onReveal / onFlag / onChord handlers OR an onAction(index) — pass index up
}
```
- Wrap in `React.memo`. Because engine does copy-on-write, unchanged cells keep
  the same `cell` reference and skip re-render.
- `role="gridcell"`, `tabIndex={isCursor ? 0 : -1}`, `aria-label` from
  `cellAriaLabel`.
- Visual state → classes/glyph per Don §3 table:
  - covered → raised gray; flagged → raised gray + flag glyph.
  - revealed 0 → flat blank; revealed 1–8 → flat + colored numeral (color from
    tokens, exact table Don §1). Elevation (raised vs flat) distinguishes
    covered/revealed independent of color (Don §1 colorblind note).
  - **On loss (`status==='lost'`)**, derive at render:
    - mine cell revealed → mine glyph; if `triggeringMine` → red-fill variant.
    - covered+flagged cell whose `hasMine===false` → wrong-flag glyph (flag + red
      X). These are derived, not stored (§4).
  - On win, remaining auto-flagged mines render as normal flags (Don §3 — the
    win banner, not a per-cell distinction, signals the win).
- Focus outline (Don §1, §8): 2px solid, ≥3:1 contrast, from a token, applied
  when the cell is the focused cursor. Explicit style — do not rely on the
  browser default ring (Don §8).

### `StatusLine.tsx` (Don §6.5, §8)
```ts
interface Props { text: string; }
```
`role="status"` + `aria-live="polite"`. Text from `statusLineText`. This is the
**only** live region (Don §8) — timer and counter are not.

### `glyphs.tsx`
Inline SVG components: `<FlagGlyph/>`, `<MineGlyph/>`, `<WrongFlagGlyph/>`, face
glyphs. No emoji, no external assets (Don §1). `aria-hidden` on the SVGs — the
cell's `aria-label` carries the semantics.

---

## 8. Hooks

### `useGame.ts`
```ts
function useGame(initial: Difficulty): {
  state: GameState;
  reveal(index: number): void;
  flag(index: number): void;
  chord(index: number): void;
  newGame(): void;
  setDifficulty(d: Difficulty): void;
}
```
Thin wrapper: `useReducer(reducer, initial, createGame)` + `useCallback`
dispatchers. No game logic lives here — it delegates to `src/game`.

### `useTimer.ts` (R11, Don §6.1)
```ts
function useTimer(status: GameStatus): { elapsed: number; }
```
- `elapsed` starts at 0.
- Start a 1s `setInterval` when `status` becomes `'playing'`; stop it on `'won'`
  / `'lost'`; reset to 0 when `status` returns to `'ready'` (new game /
  difficulty change).
- Cap returned `elapsed` at 999 (Don §6.1: internal may exceed, display never
  shows >3 digits — cap here so `LcdCounter` always gets ≤999).
- Clean up the interval on unmount and on every status change (return the
  cleanup from `useEffect`). No `setInterval` leaks.

Timer is deliberately **outside** the pure engine: it is wall-clock/UI concern,
and keeping it out is what lets the engine stay pure and synchronously testable.

---

## 9. Styling & tokens (`styles/tokens.css`)

CSS variables (design tokens, per house standard — no hardcoded magic values in
components):
- Number colors 1–8 exactly (Don §1): `--num-1:#0000ff; --num-2:#008000;
  --num-3:#ff0000; --num-4:#000080; --num-5:#800000; --num-6:#008080;
  --num-7:#000000; --num-8:#808080;`
- `--cell-size: 24px` (Don §2 fixed cell size, board grows with grid).
- Covered/revealed backgrounds + bevel colors (elevation cue).
- LCD: `--lcd-bg:#000; --lcd-digit:` a red/orange verified ≥4.5:1 on black (Don
  §8 — pick the hex and note the ratio in your implementation notes).
- `--focus-outline:` a solid blue-black ≥3:1 against both covered and revealed
  backgrounds and NOT equal to any number color (Don §1). Verify and record the
  contrast ratios.

Board layout: CSS grid, `grid-template-columns: repeat(width, var(--cell-size))`
set inline from `state.difficulty.width`. Page container sized so Expert
(30×24px = 720px board) fits without horizontal scroll on ≥900px viewports (Don
§2); allow the board container to scroll-x as a narrow-viewport fallback only.

---

## 10. Ordered implementation steps

Follows Steve's sequencing guidance (02-mvp-cut §"Sequencing guidance") and
Don's build checklist (03-ux-design §9). Each step is TDD and ends at a commit.

**Step 0 — Scaffold** (§2). Vite+React+TS+Vitest boots, `npm test` runs an empty
suite green, `npm run dev` serves a placeholder. Commit
`chore: scaffold project`.

**Step 1 — Pure board model: R1/R2/R3** (Steve step 1; Don has no UI here).
Build `types.ts`, `difficulty.ts` (three presets exactly: Beginner 9×9/10,
Intermediate 16×16/40, Expert 30×16/99 — R2), `grid.ts`, `board.ts`,
`createGame`. Tests (inject seeded `rng`): correct dimensions/mine count per
difficulty; mines never on `safeIndex` or its neighbors (R3); `adjacent` counts
correct including board corners/edges; fresh board all covered, no mines placed
(R1). Commit `feat: pure board model with first-click-safe mine placement`.

**Step 2 — Core loop: R4/R5/R6/R8/R9 + R7** (Steve step 2). Implement `reveal`,
`toggleFlag` in `engine.ts` + `selectors.ts`. Tests: reveal a safe cell shows
count (R4/R5); reveal a mine → loss, all mines revealed, `triggeringMine` set
(R8); flood-fill cascade reveals the open region and stops at numbered boundary,
**skips flagged cells** (R6); flag toggles, revealed cells can't be flagged
(R7); win when last safe cell revealed → remaining auto-flagged, status `won`
(R9); input locked after win/loss (R8/R9). This is the whole logic loop, fully
unit-tested with no DOM. Commit `feat: reveal/flag/cascade/win/loss state
machine`.

**Step 3 — Chord stub** (§6.6, §11). `chord` no-op + `{type:'chord'}` action +
one test asserting no-op. Commit `feat: chord no-op stub for M2 wiring`.

**Step 4 — Static UI shell** (Don §9 first two boxes). `tokens.css`,
`glyphs.tsx`, `App` layout, `DifficultySelector`, `HeaderBar`, `LcdCounter`,
`FaceButton`, `StatusLine` — rendered from a hardcoded/`createGame` state, no
interactivity yet. Component tests: difficulty radiogroup renders 3 options with
correct current; face reflects status; counters render zero-padded/negative;
status line text per Don §6.5. Commit `feat: static game shell and controls`.

**Step 5 — Board + Cell rendering + mouse play: R13** (Steve steps 2/4; Don §9
cell rendering + left/right click). `Board`, `Cell`, `useGame`. Wire left-click
reveal, right-click flag, `contextmenu` suppression, and the mousedown/mouseup
chord detection → `onChord` no-op (Don §4 note). Component tests via
`userEvent`: click reveals; right-click flags and no context menu; clicking a
mine shows loss UI (mines shown, triggering red, wrong-flags marked, face 😵,
status, input locked); win path shows 😎 + win status. All cell visual states
from Don §3. Commit `feat: interactive board with mouse play`.

**Step 6 — Timer + counter wiring: R11/R12** (Steve step 3). `useTimer`, wire
`elapsed` and `minesRemaining` into `HeaderBar`. Tests (fake timers): timer
starts on first reveal not on flag; stops on win/loss; resets on new game; caps
at 999; counter decrements/increments with flags and goes negative. Commit `feat:
timer and mine counter`.

**Step 7 — Keyboard play: R14 minus chord** (Steve step 5; Don §5). Roving
tabindex, arrow navigation (clamped, no wrap), Enter/Space reveal, F flag, Tab
order across difficulty → board → face (Don §5.2), focus outline, per-cell
`aria-label` updates, `C` wired to `onChord` no-op. Tests: arrow moves focus and
clamps at edges; Enter reveals; F flags; Tab escapes board even when
won/lost (no focus trap, Don §8); aria-label reflects state. Commit `feat:
keyboard play and roving-tabindex grid navigation`.

**Step 8 — New game + difficulty switch: R15/R2** (Steve step 6). Face button
new game; difficulty switch abandons and regenerates; both reset timer/counter/
face/status and are keyboard-activatable; cursor resets to (0,0). Tests: new
game from won/lost/in-progress resets everything; difficulty switch mid-game
starts fresh at new size. Commit `feat: new-game and difficulty-switch controls`.

**Step 9 — M1 gate: full playthrough verification** (Steve step 7; Don §9 last
box). Run the app (`npm run dev`, or the `run`/`verify` skill) and confirm a
complete mouse-only AND keyboard-only game at all three difficulties to a
definitive win and loss. Fix any gaps. Write `05-implementation-notes.md`
(what changed, why, token hex + contrast ratios chosen, any deviations, the
`react`/`react-dom` dependency justification). This is Kent's first test-pass
gate. Commit `docs: implementation notes` (+ any fixes as their own commits).

**Milestone 2 (do NOT build now — §11)** stays stubbed.

---

## 11. Milestone 2 seams (stub now, wire later)

Wired as no-ops in M1 so M2 is wiring, not redesign (Steve's note, Don §4/§9):
- `chord(state, index, rng)` in `engine.ts` — returns state unchanged (§6.6).
- `{type:'chord'}` action + reducer case → calls `chord`.
- `useGame().chord` dispatcher.
- `Board` mouse two-button (`mousedown`+`mouseup` left+right, or middle-click)
  detection → `onChord`.
- `Board` `C` key → `onChord`.

M2 will implement R10 inside `chord` only (N-flags-match neighbor reveal reusing
`reveal`'s cascade + loss handling) and remove the no-op test. No new cell
states, glyphs, layout, or components — the chord's visual result is identical
to N individual reveals (Don §9).

---

## 12. Test seams summary (for Kent + your TDD)

- **Engine (`src/game/**`)**: exhaustively unit-tested with injected seeded
  `rng`, no DOM — first-click safety, adjacency, cascade (incl. flag-skip), win,
  loss, flag toggle, input lockout, chord no-op. This is where most coverage
  lives (the brief's whole reason for the pure-module boundary).
- **Components (`src/ui/**`)**: Testing Library + `userEvent`, query by
  role/label/text (never CSS class or test id). Assert what the user sees /
  what handlers receive — mouse reveal/flag, keyboard nav/reveal/flag, end-state
  UI, counters, no focus trap.
- **Hooks**: `useTimer` with Vitest fake timers.
- Every test fails first before its implementation exists. Kent owns the formal
  M1 test plan; this plan defines the seams so his cases map cleanly onto them.

---

## 13. Deviations & call-outs

- **React chosen despite "keep it light."** The frontend-standards skill names
  React+Vite as the *greenfield default* (i.e. the standards mandate it), and
  the brief permits a framework the standards mandate. I kept everything else
  minimal: two runtime deps, no router/state-lib/CSS-framework. A vanilla-TS
  build would be lighter still — flag to Grace/CEO if they'd prefer zero-runtime-
  dep vanilla; the pure-engine boundary makes the engine reusable either way.
- **Timer lives in the UI, not the engine**, on purpose — keeps the engine pure
  and synchronously testable. The engine exposes the `ready→playing→won/lost`
  transitions the timer keys off.
- **Wrong-flag / triggering-mine are render-derived**, not stored on cells, to
  avoid parallel state that can drift (house "derive, don't duplicate" rule).
- **`noUncheckedIndexedAccess`** is on because this code indexes flat arrays
  everywhere; expect to handle `Cell | undefined` at access sites (guard or
  assert with a comment). Worth the friction.

## 14. Deliverable location

This plan: `docs\squad\2026-07-13-minesweeper-web\04-implementation-plan.md`.
Sophie's code goes in the host source tree (`src/`), plus
`05-implementation-notes.md` in this job directory on completion.
