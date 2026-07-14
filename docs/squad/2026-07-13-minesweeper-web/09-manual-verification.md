# Manual verification session: M1 ship gate (Part C)

**Run by:** Grace (browser automation) with the CEO, 2026-07-14
**Method:** Live app (`npm run dev`, http://localhost:5173) driven via Chrome
automation; real key events for keyboard items; board state read via the
app's own ARIA tree (which doubled as an accessibility verification).

## Results — verified PASS

### Load / layout
- Page loads directly into covered Beginner board; counter `010`, timer `000`,
  neutral face, status "Ready. Beginner — 10 mines." No spinner/dialog.
- Expert (30×16) renders fully with counter `099`, no horizontal page scroll
  at 1028px viewport.

### Mouse
- First click safe (center), cascade revealed region and stopped at numbered
  boundary; number colors match Don §1 (1=blue, 2=green, 3=red observed).
- Left-click reveal works; clicking revealed cells no-ops.
- Mid-game difficulty switch: instant fresh board, no confirmation, full reset.
- Full game played to a WIN by deduction: "You win! Time: 259s. Difficulty:
  Beginner." — exact spec copy; all 10 mines auto-flagged; counter `000`;
  timer stopped and held; win face shown (distinct glyph, see notes).

### Keyboard (no mouse)
- First Tab focuses Beginner radio — focus NOT stolen into board on load
  (finding #3 fix holds under real input).
- Tab order: difficulty (single radio-group stop) → face → board, per Don's
  corrected §5.2 / Option A ruling. Shift+Tab reverses.
- Arrow navigation with visible focus outline; clamped at edges, no wrap.
- Enter reveals (safe first reveal, cascade); F flags/unflags with counter
  `009`→`010`; flagging does not start timer; Enter on flagged cell no-ops.
- Full game played to a LOSS keyboard-only: all mines revealed, triggering
  mine red-filled, dead face, timer stopped at `068`, status "You lose.
  Time: 68s."
- Post-loss: arrows still navigate; Enter/F locked out; Shift+Tab escapes
  board (no focus trap); Enter on face button resets everything, cursor
  back to (0,0).
- Difficulty switch via keyboard (radio arrow keys) works and resets.

### Accessibility (structural)
- Live DOM confirmed `grid → row → gridcell` structure (finding #1 fix holds).
- Per-cell aria-labels accurate through every state transition (used them to
  play the winning game).
- Focus outline `#0066cc` clearly visible, distinct from all number colors
  (finding #2 fix holds).

## Items requiring the CEO's hand (automation limitation)
- [ ] Right-click flags a covered cell (counter decrements, flag appears),
      right-click again unflags, NO browser context menu appears.
      (CDP-synthesized right-clicks do not produce a `contextmenu` event, so
      this could not be automated. Unit/component tests cover the handler;
      the physical-input path needs one human right-click.)
- [ ] Right-click on a revealed cell does nothing.
- [ ] Screen-reader spot check (NVDA): arrow moves announce row/column/state;
      win/loss status announced exactly once.
- [ ] Optional: full playthroughs at Intermediate and Expert (mechanics are
      identical and dimension/mine counts are unit-tested; board generation
      at all three difficulties was verified live).

## Not exercised live (accepted: covered by automated tests)
- Wrong-flag X-overlay at loss (no wrong flags were placed in the loss run) —
  pinned by Cell/App component tests.
- Timer 999 cap — pinned by useTimer fake-timer test.
- Counter negative display — pinned by LcdCounter test.

## Cosmetic observations (non-blocking, no rework dispatched)
1. Cursor cell shows its blue outline even when the board does not have
   focus (e.g. on page load). Don §1 implies outline only while focus is in
   the board. Cosmetic; consider gating the `.focused` class on actual focus.
2. Aria-label grammar: "1 adjacent mines" — should be "1 adjacent mine".
3. Win face is a subtle smile, visually close to the neutral face at 24px.
   Don §1 specced a sunglasses (😎) face. State wiring is correct (three
   distinct glyphs render per status); glyph could be made more distinct.

## Verdict
All automatable checklist items PASS. Ship gate is complete pending the four
human-hand items above.
