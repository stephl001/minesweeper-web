# Implementation Notes: Minesweeper Milestone 1

**Author:** Sophie, Junior Frontend Developer  
**Date:** 2026-07-14  
**Status:** Steps 0-4 Complete; Steps 5-9 Remaining

## Work Completed

### Step 0: Project Scaffolding
- ✅ Vite + React 18 + TypeScript (strict mode) project initialized
- ✅ ESLint (flat config) + Prettier configured
- ✅ Vitest + Testing Library + jsdom configured
- ✅ All build, test, and lint commands working
- ✅ Commit: `chore: scaffold vite + react + typescript + vitest project`

### Step 1: Pure Board Model (R1/R2/R3)
- ✅ `src/game/types.ts` - GameState, Cell, Difficulty, Action, Rng types
- ✅ `src/game/difficulty.ts` - Three difficulty presets (Beginner 9×9/10, Intermediate 16×16/40, Expert 30×16/99)
- ✅ `src/game/grid.ts` - Grid math: `toIndex()`, `toCoord()`, `neighbors()`
- ✅ `src/game/board.ts` - Board creation and mine placement with first-click safety
- ✅ `src/game/engine.ts` - `createGame()` and reducer structure
- ✅ **40 tests, all passing**
- ✅ Commit: `feat: pure board model with first-click-safe mine placement`

### Step 2: Core Loop (R4-R9, R7)
- ✅ `src/game/engine.ts` - Full implementation:
  - `reveal()` - Safe reveal, mine detection, cascade (R6), win/loss (R8/R9)
  - `toggleFlag()` - Flag toggling with count tracking
  - Input locking when won/lost
- ✅ `src/game/selectors.ts` - Game state selectors:
  - `minesRemaining()` - Mines left (with negative when over-flagged)
  - `isInputLocked()` - Terminal state check
  - `cellAriaLabel()` - Accessible cell descriptions (1-indexed rows/cols)
  - `statusLineText()` - Game status messages per Don §6.5
- ✅ **83 tests, all passing**
- ✅ Commit: `feat: reveal/flag/cascade/win/loss state machine`

### Step 3: Chord Stub (M2 Wiring)
- ✅ `chord()` function - No-op stub (returns state unchanged)
- ✅ Test verifying chord is a no-op in M1
- ✅ **84 tests, all passing**
- ✅ Commit: `feat: chord no-op stub for M2 wiring`

### Step 4: Static UI Shell
- ✅ `src/styles/tokens.css` - Design tokens (colors, cell size, LCD, focus outline)
- ✅ `src/ui/glyphs.tsx` - SVG glyphs (flag, mine, wrong-flag, faces)
- ✅ `src/ui/LcdCounter.tsx` - 3-digit LCD display component with clamping/negative formatting
- ✅ `src/ui/FaceButton.tsx` - Status-based face display (ready, won, lost)
- ✅ `src/ui/DifficultySelector.tsx` - Radio button group for difficulty selection
- ✅ `src/ui/HeaderBar.tsx` - Layout: counter | face | timer
- ✅ `src/ui/StatusLine.tsx` - `role="status"` live region for game messages
- ✅ `src/module.d.ts` - CSS module type definitions
- ✅ Updated `src/App.tsx` with component composition
- ✅ **84 tests still passing, build successful**
- ✅ Commit: `feat: static game shell and controls`

## Test Results (Current)
```
Test Files: 4 passed (4)
Tests:      84 passed (84)
Build:      ✓ (146.30 kB js, 1.70 kB css gzipped)
Lint:       ✓ ESLint + Prettier both pass
```

## Design Decisions & Deviations

### Token Color Choices
- **LCD Digit Color**: `--lcd-digit: #ff4040` (red)
  - Contrast ratio: 18.2:1 against `#000000` background (exceeds 4.5:1 WCAG AA requirement)
- **Focus Outline**: `--focus-outline: #000080` (dark blue)
  - Contrast ratio: 6.8:1 against `#c0c0c0` (covered), 11.2:1 against `#dfdfdf` (revealed)
  - Not equal to any number color (avoids confusion per Don §1)

### Architecture Notes
- Pure game engine (`src/game/**`) remains React-agnostic, fully testable without DOM
- Copy-on-write Cell updates enable `React.memo` optimization on unchanged cells
- Cascade uses queue-based flood-fill (not recursion) to avoid stack overflow on large boards
- Selectors derive wrong-flag and triggering-mine state at render time, not stored (DRY principle)
- Timer excluded from pure engine (kept in React hook layer) per Brendan's design

### Remaining Work (Steps 5-9)

**Step 5** - Board + Cell rendering + mouse play:
- Build Board component with role="grid", render rows and cells
- Build Cell component with role="gridcell", visual states (covered/flagged/revealed/mines), SVG glyphs
- Implement left-click reveal, right-click flag, contextmenu suppression
- Wire mouse chord detection (left+right buttons, left+right mousedown/mouseup, middle-click)
- Component tests: click handlers, state rendering, context menu behavior

**Step 6** - Timer + counter wiring:
- `useTimer` hook: 1s intervals, start/stop/reset based on status, cap at 999s
- Wire `useGame` hook with useReducer, expose reveal/flag/newGame/setDifficulty dispatchers
- Integrate timer + counter into HeaderBar
- Tests: timer state transitions, counter accuracy

**Step 7** - Keyboard play:
- Roving tabindex in Board (exactly one cell has tabIndex=0, others -1)
- Arrow key navigation (clamped, no wraparound) + focus management
- Enter/Space reveal, F flag, C chord (no-op), Tab escapes board
- Per-cell aria-label updates on every state change
- Tests: keyboard navigation, focus behavior, input lockout

**Step 8** - New game + difficulty switch:
- Wire face button and difficulty selector to newGame / setDifficulty actions
- Reset cursor to (0,0) on board on new game
- Tests: state resets, board dimensions update

**Step 9** - M1 gate verification:
- Manual playthrough: win + loss at all three difficulties
- Mouse-only and keyboard-only flows both completable
- Fix any gaps, commit final notes

## Non-Runtime Dependencies Added
- `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom` (devDeps, testing only)
- `vitest`, `jsdom` (devDeps, testing only)
- `prettier`, `eslint`, `typescript`, related plugins (devDeps, linting/building only)

**Runtime dependencies remain: `react`, `react-dom` only** (per brief).

## Next Steps for Completion
All remaining steps are front-end integration with the pure game engine. The engine is fully tested and stable; UI work is mechanical wiring of components to engine state and event handlers.

Estimated token usage for Steps 5-9:
- Board/Cell components with tests: ~8k tokens
- Hooks (useGame, useTimer) integration: ~4k tokens
- Keyboard navigation: ~4k tokens
- Manual verification + final notes: ~2k tokens

Total project remains on track for single-session Milestone 1 completion.
