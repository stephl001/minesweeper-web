# UX Design: minesweeper-web

**Author:** Don, UX/UI Designer
**Date:** 2026-07-13
**Source:** 01-requirements.md (Tom), 02-mvp-cut.md (Steve)

## Scope of this document

Covers Milestone 1 (R1-R9, R11-R13, R15, R14 minus chord) in full build detail,
plus the chord interaction (mouse and keyboard) specified now per Steve's note
so Milestone 2 is wiring, not redesign. Desktop mouse + keyboard only. One
screen, no navigation, no routing.

Chord-specific rows below are marked **[M2]** — designed now, not wired until
Milestone 2. Everything else is Milestone 1.

---

## 1. Visual language — explicit choices

Classic Minesweeper conventions are followed where they aid recognition, but
each choice is stated rather than assumed:

- **Number colors** (revealed cell, count 1-8), matching the Windows 3.1/XP
  convention players already have memorized:
  1=blue, 2=green, 3=red, 4=dark blue/navy, 5=dark red/maroon, 6=teal,
  7=black, 8=gray. Count 0 = blank, no glyph.
- **Covered cell**: raised/beveled square, neutral gray. Distinguishes from
  revealed (flat, lighter) cells by elevation, not just color, so it reads
  correctly under color-blindness / grayscale.
- **Flag**: a small triangular flag glyph (🚩-style, rendered as a vector
  shape, not an emoji — emoji rendering varies by OS/font, and the requirement
  is for a consistent flag icon) on a covered cell.
- **Mine**: filled circle with spikes (classic mine glyph) on black, shown
  only on revealed mine cells at game end.
- **Triggering mine** (the one that was clicked to cause the loss, R8): same
  mine glyph, red background fill, to visually distinguish it from the other
  (non-triggering) revealed mines.
- **Wrong flag** (R8: flagged cell with no mine underneath, shown at loss):
  flag glyph with a red "X" or strikethrough overlay.
- **Face button** (new-game control, R15): classic square face button,
  three states:
  - 🙂 default / in-progress
  - 😮 "oh" face — shown transiently while a mouse button is held down on a
    cell (classic Minesweeper tension cue; nice-to-have polish, not
    required by R15's acceptance criteria, so implementers may skip the
    press-state face without failing acceptance)
  - 😎 won
  - 😵 lost
  Rendered as a simple flat icon/emoji-or-SVG face, not literal photographic
  emoji, for cross-platform consistency.
- **LCD-style counters** (mine counter R12, timer R11): black background,
  red/orange segmented-digit-style monospace numerals, 3 digits, zero-padded
  (e.g. `007`, `-05`, `999`). This is the classic look and gives instant
  scannability; it is a deliberate choice, not a default assumption.
- **Focus cursor** (keyboard, R14): a high-contrast outline (2px solid, color
  with ≥3:1 contrast against both covered and revealed cell backgrounds —
  e.g. a solid blue-black outline that is NOT one of the number colors used
  above, to avoid confusion with cell content) drawn around the focused cell.
  Always visible whenever focus is inside the board, regardless of whether
  the last input was mouse or keyboard, per requirement that keyboard play
  be fully self-sufficient.

---

## 2. Screen layout

Single screen, no scrolling required at any difficulty (Expert board is
30x16 — layout must accommodate this as the largest case).

```
┌─────────────────────────────────────────────────────────────────┐
│  Minesweeper                                                     │
│                                                                   │
│  Difficulty:  [ Beginner ] [ Intermediate ] [ Expert ]           │
│                                                                   │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  007            🙂            000                         │  │  <- header bar
│  │ (mines left)  (new game)   (elapsed time)                 │  │
│  └───────────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                                                             │  │
│  │   [ grid of cells, width x height per difficulty ]         │  │  <- board
│  │                                                             │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                   │
│  Status: In progress / You win! / You lose.                      │
└─────────────────────────────────────────────────────────────────┘
```

- **Difficulty selector**: three toggle-style buttons (or a `role="radiogroup"`
  of three buttons), always visible above the header bar, always enabled
  (even mid-game — R2 allows switching anytime, abandoning the current game
  without confirmation).
- **Header bar**: fixed layout, mine counter left, face/new-game button
  center, timer right — this is the classic arrangement and reads
  left-to-right as "resource remaining / reset / time spent."
- **Board**: cell size is fixed (e.g. 24x24 px) regardless of difficulty, so
  the board container grows/shrinks with grid dimensions; the outer page
  layout must accommodate Expert's 30x16 without horizontal scrolling on a
  standard desktop viewport (min supported width ~900px for Expert). If the
  viewport is narrower, the board container may scroll horizontally as a
  fallback, but this is not the primary design target (desktop-only, per
  constraints).
- **Status line**: plain text, always present, updates immediately on state
  change. This is also the primary screen-reader-announced state (see
  Accessibility, section 6).

---

## 3. Cell states (visual + semantic)

| State | Visual | Notes |
|---|---|---|
| Covered, unflagged | Raised gray square | Default. Reveal and flag both act on this state. |
| Covered, flagged | Raised gray square + flag glyph | Reveal is a no-op (R5); flag key toggles off. |
| Revealed, count 0 | Flat, blank | No glyph. Cascade boundary. |
| Revealed, count 1-8 | Flat, colored number | Per color table in section 1. |
| Revealed mine (loss) | Flat, mine glyph | Shown only after loss, all mines. |
| Revealed mine, triggering (loss) | Flat, mine glyph, red fill | The one cell that was clicked. |
| Wrong flag (loss) | Flag glyph + red X overlay | Only cells flagged incorrectly. |
| Auto-flagged mine (win) | Raised gray square + flag glyph | All remaining mines auto-flagged per R9; visually identical to a normal flag — the win banner (not a per-cell distinction) is what tells the player they won. |
| Keyboard focus | Any of the above + 2px focus outline | Always rendered on top of the above; is a decoration layer, not a separate state. |

---

## 4. Interaction model — mouse

| Input | Precondition | Effect | Requirement |
|---|---|---|---|
| Left click on cell | Covered, unflagged, game in progress or fresh | Reveal cell (R5); if first click of game, safety relocation applies first (R3), then cascade if count 0 (R6) | R5, R6, R13 |
| Left click on cell | Covered, flagged | No-op | R5 |
| Left click on cell | Revealed already | No-op | — |
| Right click on cell | Covered, game in progress or fresh | Toggle flag; browser context menu suppressed via `preventDefault` on `contextmenu` | R7, R13 |
| Right click on cell | Revealed | No-op (ignored per R7) | R7 |
| Left+right simultaneous, or middle-click, on cell **[M2]** | Revealed cell showing number N ≥ 1 | Chord: if exactly N adjacent cells are flagged, reveal all remaining covered/unflagged neighbors (cascading per R6); otherwise no-op. A flag placed on a non-mine neighbor that lets a chord proceed and then hits a mine ends the game as a loss (R8), consistent with a direct reveal. | R10, R13 |
| Mouse down (left or chord combo) on covered cell, held | — | Face shows 😮 "pressed" state (transient, polish-tier per section 1) | — |
| Click on face button | Any game state | Start new game at current difficulty; timer/counter reset (R15) | R15 |
| Click on difficulty button | Any game state | Abandon current game, start fresh board at new difficulty, no confirmation (R2) | R2, R15 |

Mouse chord note for M1: since chording itself is deferred, the M1
implementation should still attach the `mousedown`/`mouseup` handlers needed
to detect the two-button-held state and simply no-op it, rather than leaving
the event wiring entirely absent — this is the "wiring not redesign" ask.

---

## 5. Interaction model — keyboard

### 5.1 Focus model

- The board is a single tab stop (a `role="grid"` container), not one stop
  per cell. Tabbing into the board places a focused-cell cursor at the
  **last-focused cell** (or the top-left cell, `(0,0)`, on first entry or
  after a new game/difficulty change).
- Once focus is inside the board, arrow keys move the cursor between cells
  *without* leaving the tab stop (`roving tabindex` pattern: exactly one
  cell has `tabindex="0"` at a time, all others `tabindex="-1"`; arrow keys
  update which cell is `0` and call `.focus()` on it).
- The cursor is always visible when the board has focus (see section 1's
  focus-outline spec). It is a genuine DOM focus ring, not a purely visual
  overlay, so it satisfies both sighted-keyboard-user and screen-reader needs.

### 5.2 Tab order (R14's Tab/Shift+Tab requirement)

Logical left-to-right, top-to-bottom order across the whole screen:

1. Difficulty: Beginner button
2. Difficulty: Intermediate button
3. Difficulty: Expert button
4. New-game (face) button (part of the header bar, which sits above the
   board per section 2's layout)
5. Board (single stop; internal navigation via arrow keys, not Tab)
6. *(wraps back to Difficulty: Beginner on further Tab)*

Shift+Tab reverses this order. This order matches the visual top-to-bottom
reading order in section 2's layout (header bar, containing the face button,
is drawn above the board), so sighted and non-sighted tab order agree (no
visual/DOM order mismatch) and no CSS reordering is needed to achieve it.

**Correction note (post-review):** an earlier draft of this section listed
the board before the face button, which contradicted section 2's layout
(header bar above board) and was flagged in code review (06-review-findings.md
finding #5). The order above is the corrected, authoritative version —
DOM order equals visual order equals tab order, face button before board.

### 5.3 Key bindings (while a cell has board focus)

| Key | Effect | Requirement |
|---|---|---|
| Arrow Up/Down/Left/Right | Move cursor one cell; clamped at board edges (no wraparound — hitting an edge keeps the cursor in place, does not wrap to the opposite side, which avoids disorientation) | R14 |
| Enter or Space | Reveal focused cell (same rules as left click: R5, R3 first-click safety, R6 cascade); no-op if flagged or already revealed | R14, R5 |
| F | Toggle flag on focused cell (same rules as right click: R7); no-op if already revealed | R14, R7 |
| C **[M2]** | Chord on focused cell if it is a revealed number (same rules as mouse chord: R10) | R14, R10 |
| Home | Jump cursor to first cell of current row *(implementer discretion, not required by R14, but low-cost and consistent with grid widget norms — optional polish)* | — |
| End | Jump cursor to last cell of current row *(same — optional polish)* | — |
| Tab / Shift+Tab | Leave the board, move to next/previous stop in section 5.2's order | R14 |

Binding rationale: F for flag avoids collision with Enter/Space (reveal) and
is a single unmodified key, matching R14's own suggested example. C for
chord is unmodified and mnemonic ("chord"), reserved now, wired at M2.
Reveal and flag must never share a trigger key — accidental double-action on
one press is a correctness bug (would violate R5/R7's independence), so
Enter/Space and F must map to exactly one action each, never both.

### 5.4 Difficulty and new-game controls via keyboard

- Difficulty buttons: standard button semantics — focus via Tab, activate
  via Enter or Space. Activating one behaves exactly as a click would (R2).
- New-game (face) button: standard button semantics — focus via Tab (after
  the board), activate via Enter or Space (R15).
- Neither control requires the board to have focus first; the player can
  jump straight to the face button from page load via three Tabs.

---

## 6. Timer, counter, and end-state feedback

### 6.1 Timer (R11)

- Displays `000` at game reset (fresh board or difficulty switch); does not
  run.
- Starts on the **first reveal action of the game** (mouse or keyboard,
  whichever comes first) — flagging alone does not start it.
- Increments once per whole second while the game is in progress.
- Stops and holds its value the instant the game becomes won or lost.
- Caps display at `999` (per R11); internal elapsed time may continue past
  999s without error, but the LCD never shows more than 3 digits.
- Screen-reader users are not expected to track the timer live (it is a
  purely visual/incidental widget updating every second — a live region here
  would be an accessibility anti-pattern, spamming an announcement every
  second). Final elapsed time is included in the win/loss status announcement
  instead (section 6.3).

### 6.2 Mine/flag counter (R12)

- Displays total mine count at game start (e.g. `010` for Beginner).
- Decrements by 1 on every flag placed, increments by 1 on every flag
  removed — a pure tally of `mines - flags placed`, not a validity check.
- Allowed to go negative (e.g. `-05`), rendered with a leading minus sign in
  place of a leading zero in the 3-digit LCD field.
- Not a live-announced region for the same reason as the timer — flagging
  is an intentional player action with its own immediate visual feedback
  (the flag glyph appearing/disappearing on the cell itself), so re-announcing
  the count on every flag would be redundant chatter.

### 6.3 Win / loss feedback (R8, R9)

On loss:
1. Timer stops immediately, holds value.
2. All mines are revealed board-wide (covered mines become visible mine
   cells).
3. The triggering mine gets the red-fill treatment (section 1).
4. Any incorrectly-flagged cell gets the wrong-flag overlay (section 1).
5. Face button switches to 😵.
6. Status line updates to: `"You lose. Time: <n>s."`
7. All remaining covered cells become inert — click/tap/Enter/Space/F/chord
   are all no-ops. The board remains focusable/navigable by arrow keys
   (so a keyboard user isn't stranded with no focus target) but no action
   key does anything until a new game starts.
8. Status line change is a `role="status"` (polite) live region — this is
   the one moment worth an announcement, since it is infrequent and
   decisive.

On win:
1. Timer stops immediately, holds value.
2. All remaining covered (non-mine, by definition at this point all
   remaining covered cells are mines) cells are auto-flagged.
3. Face button switches to 😎.
4. Status line updates to: `"You win! Time: <n>s. Difficulty: <name>."`
   (R9 requires elapsed time and difficulty visible as the result — both
   already visible in the header/selector, but restating them in the status
   line means a screen-reader user gets them without hunting.)
5. Same input lockout as loss (item 7 above).
6. Same `role="status"` announcement.

### 6.4 New game (R15)

- Activating the face button or a difficulty button at any time (in
  progress, won, or lost) immediately: generates a fresh board, resets timer
  to `000` (not running), resets counter to the new mine total, sets face to
  🙂, clears status line to `"In progress"` (or similar neutral copy — see
  6.5), re-enables all board input, and moves keyboard focus into the board
  at cell `(0,0)` if focus was already on the board, otherwise leaves focus
  wherever it was (on the button just activated).
- No confirmation dialog at any point (explicit in R2/R15 acceptance
  criteria) — this is intentional low-friction design for a casual game,
  not an oversight.

### 6.5 Status line copy (all states)

| Game state | Status line text |
|---|---|
| Fresh board, not yet started | "Ready. <Difficulty> — <mines> mines." |
| In progress (after first reveal) | "In progress." |
| Won | "You win! Time: <n>s. Difficulty: <Difficulty>." |
| Lost | "You lose. Time: <n>s." |

---

## 7. Empty / loading / error states

- **Page load**: board generates immediately at Beginner difficulty (default
  selected) with no loading spinner needed — grid generation is
  near-instant client-side computation, not a network call. If generation
  ever takes long enough to be perceptible (it won't at these grid sizes),
  no additional design is warranted for MVP.
- **No "empty" state**: there is no scenario where the board has zero cells
  or is mid-fetch; this app has no server round-trip, so the traditional
  empty/loading states from data-driven UIs don't apply here. Noting this
  explicitly so Brendan doesn't build unneeded skeleton states.
- **Error state**: the only realistic client-side failure is a JS exception
  during board generation (should not happen with correct logic, but as a
  design fallback): show the status line as `"Something went wrong. Press
  New Game to retry."` and force the face button to a neutral/error look
  (reuse 😵ish or a plain "!" glyph) rather than leaving a blank board. This
  is a defensive fallback, not an expected path.

---

## 8. Accessibility

- **Roles**: board container `role="grid"`, each row `role="row"`, each cell
  `role="gridcell"`. Difficulty buttons: `role="radiogroup"` wrapping three
  `role="radio"` (or plain toggle buttons with `aria-pressed`, either is
  acceptable — the requirement is that exactly one is visually indicated as
  active). New-game button: plain `<button>`.
- **Accessible names**: each cell's `aria-label` reflects its current state,
  e.g. `"Row 3, column 5, covered"`, `"Row 3, column 5, flagged"`, `"Row 3,
  column 5, revealed, 2 adjacent mines"`, `"Row 3, column 5, revealed,
  blank"`, `"Row 3, column 5, mine"`. This lets a screen-reader user
  navigating with arrow keys get full cell context on every move, not just
  visually.
- **Live regions**: only the status line is a live region (`role="status"`,
  `aria-live="polite"`), per section 6.3/6.4 — deliberately not the timer or
  counter, to avoid announcement spam (an aria-live region firing every
  second is a known anti-pattern that makes a screen reader unusable).
- **Focus visibility**: 2px outline spec from section 1 must pass ≥3:1
  contrast against adjacent cell backgrounds in both the covered (gray) and
  revealed (light) states. Do not rely on browser default focus ring alone,
  since default rings are sometimes suppressed by resets — this must be an
  explicit style.
- **Color is never the only signal**: numbers are distinguished by
  color-coded digits AND their numeral shape (colorblind-safe by
  construction, since "3" reads as 3 whether or not red is distinguishable
  from green). Flag vs. mine vs. wrong-flag are distinguished by distinct
  glyphs (flag triangle / mine spikes / X-overlay), not by color alone.
- **Keyboard trap check**: board must not trap focus — Tab/Shift+Tab always
  escapes to the adjacent control per section 5.2, even when the game is
  won/lost and cell actions are locked out.
- **Contrast**: LCD counters (section 1) use red/orange-on-black, which is a
  known-good high-contrast combination; verify actual hex values chosen by
  implementation meet 4.5:1 for the digit segments against the black field.

---

## 9. Build checklist for Brendan

Milestone 1 (ship gate):
- [ ] Static layout: title, difficulty selector (3 buttons), header bar
      (counter / face / timer), board container, status line — per section 2.
- [ ] Cell rendering for all M1 states in section 3's table (covered,
      flagged, revealed 0-8, revealed mine, triggering mine, wrong flag,
      auto-flagged-mine-on-win).
- [ ] Number color table wired exactly per section 1 (1-8 fixed colors).
- [ ] Left-click reveal, right-click flag + `contextmenu` suppression, per
      section 4 (chord row excluded from M1 behavior but event handlers
      should exist and no-op, per the mouse chord note in section 4).
- [ ] First-click safety (R3) applied before first reveal resolves.
- [ ] Flood-fill cascade (R6) including the "skip flagged cells" rule.
- [ ] Timer start/stop/reset/cap-at-999 per section 6.1.
- [ ] Counter increment/decrement/negative-allowed per section 6.2.
- [ ] Win/loss detection and full feedback sequence per section 6.3 (mine
      reveal, triggering-mine highlight, wrong-flag overlay, face state,
      status line text, input lockout, but keyboard focus/navigation stays
      alive).
- [ ] New-game control (face button) and difficulty-switch control, both
      reset per section 6.4, both reachable and activatable by keyboard.
- [ ] Board implemented as single tab stop with roving-tabindex arrow-key
      navigation per section 5.1; tab order across the whole screen per
      section 5.2.
- [ ] Key bindings: Arrow keys (clamped, no wrap), Enter/Space (reveal), F
      (flag) — per section 5.3. (C/chord binding wired as no-op placeholder,
      see below.)
- [ ] `aria-label` per cell per section 8's pattern, updated on every state
      change.
- [ ] Status line as `role="status"`/`aria-live="polite"`, text variants per
      section 6.5, NOT applied to timer or counter.
- [ ] Focus outline style meets contrast bar in section 8, applied whenever
      board has focus, independent of input modality.
- [ ] Verify keyboard-only playthrough end-to-end at all three difficulties
      (Kent will test this explicitly per Steve's milestone gate).

Milestone 2 (wiring, not redesign, per section markers **[M2]**):
- [ ] Wire mouse chord: detect left+right-simultaneous or middle-click on a
      revealed numbered cell; implement the N-flags-match check and reveal;
      no-op otherwise; loss-on-bad-flag path reuses existing R8 handling.
- [ ] Wire `C` key to the same chord logic for the currently focused cell.
- [ ] No new states, glyphs, or layout — chord's visual result is identical
      to N individual reveals, already fully specified in section 3/6.

---

## Flows covered

1. **Page load → play (mouse)**: default Beginner board renders covered;
   left-click reveals; right-click flags; win/loss end states; new game via
   face click; difficulty switch mid-game.
2. **Page load → play (keyboard-only)**: Tab into difficulty controls, into
   board, arrow-key navigation with visible cursor, Enter/Space reveal, F
   flag, Tab out to new-game button, full game completable with zero mouse
   use.
3. **Chord (mouse and keyboard)**, specified for Milestone 2, reusing the
   same reveal/cascade/loss machinery as single reveals — confirmed no
   redesign needed when Brendan wires it later.
4. **Win and loss end states**, including the timer/counter freeze, mine
   reveal, wrong-flag marking, face state, status line, and input lockout
   that still preserves keyboard navigability.
