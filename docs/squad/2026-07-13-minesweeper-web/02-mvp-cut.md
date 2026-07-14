# MVP cut: minesweeper-web

**Author:** Steve, Product Manager
**Date:** 2026-07-13
**Source:** 01-requirements.md (Tom, 16 requirements)

## Ground rules from the brief

The CEO's ask is explicit and non-negotiable for v1: classic rules, three
difficulty levels, timer, flag counter, mouse + keyboard play. Any cut below
that line is not a cut, it's a different product. Everything else is a
priority call I own.

## Priority list

| ID | Requirement | Priority | Why |
|---|---|---|---|
| R1 | Board generation | P1 | No board, no game. Core to "classic rules." |
| R2 | Three difficulty levels (classic dimensions) | P1 | Named explicitly in the CEO ask; cannot cut. |
| R3 | First-click safety | P1 | Table-stakes for classic Minesweeper feel; a first-click loss reads as broken, not hard. |
| R4 | Adjacent mine counts | P1 | The entire logic puzzle depends on this being visible and correct. |
| R5 | Reveal a cell | P1 | The single core interaction. |
| R6 | Flood-fill cascade | P1 | Without it, clearing a board is unplayably tedious — this is "classic rules," not an enhancement. |
| R7 | Flagging | P1 | Explicitly named in the CEO ask ("flag counter" implies flagging exists). |
| R8 | Loss condition | P1 | A game with no losable state isn't Minesweeper. |
| R9 | Win condition | P1 | Symmetric with R8 — a game needs an end state to be "complete." |
| R10 | Chording | **P2** | Classic behavior, but purely a speed shortcut — everything it does is achievable one reveal at a time. A player can play and win a full game without it. Cutting it doesn't remove capability, only convenience, so it's the one place I'm buying schedule risk down. Ships as the first fast-follow, not backlog. |
| R11 | Elapsed timer | P1 | Named explicitly in the CEO ask; cannot cut. |
| R12 | Mine/flag counter | P1 | Named explicitly in the CEO ask; cannot cut. |
| R13 | Mouse play | P1 | Named explicitly in the CEO ask; cannot cut. |
| R14 | Keyboard play | P1, **minus the chord key** | Named explicitly in the CEO ask. Every bullet ships in MVP except the chord-key trigger, which follows R10 into P2 (same reasoning — reveal + flag alone complete a full game via keyboard). |
| R15 | New game control | P1 | Without it the player reloads the page to play again — fails "no-install, quick session" framing in Tom's problem statement, and difficulty switching (R2) depends on it. |
| R16 | Local best times | P3 | Tom already scoped this as optional. Confirmed: defer. Zero effect on core play; pure retention polish. |

## MVP definition

**A player can open the page, pick Beginner/Intermediate/Expert, play a
complete game to a definitive win or loss using mouse alone or keyboard
alone, see an accurate live timer and mine counter throughout, and start a
new game at any point without reloading — with correct classic-rules
behavior for reveal, flag, cascade, first-click safety, and end states.**

That is: R1–R9, R11–R13, R15, and R14 minus its chord-key bullet. This is the
smallest slice a real player would call "Minesweeper" and thank us for —
anything less and it's a different, lesser game; anything more before this
ships is polish spent before the core loop is proven.

## Rulings on Tom's open questions

All five are decided now so Don and the dev pair build against zero
ambiguity.

1. **Local best times (R16):** Accept default. Nice-to-have, `localStorage`
   only, P3/backlog. Not part of MVP.
2. **Exact grid sizes for difficulties:** Accept default. Beginner 9×9/10,
   Intermediate 16×16/40, Expert 30×16/99, exactly as Tom specified in R2.
   "Classic rules" was explicit in the CEO ask; these are the classic
   numbers, no debate.
3. **Custom difficulty:** Accept default. Out of scope for this job. If the
   CEO wants it after seeing the three presets, that's a new job, not scope
   creep on this one.
4. **Sound/animations beyond basic reveal:** Accept default. Out of scope
   for MVP. Silent, static-transition MVP; can layer on later without
   touching any requirement.
5. **Mobile/touch support:** Accept default. Out of scope for requirements
   and acceptance criteria. If touch happens to work because mouse-event
   handling falls out that way, fine, but Kent should not write test cases
   for it and Don should not design for it.

## Milestone cut lines

- **Milestone 1 — MVP (ship gate):** R1–R9, R11, R12, R13, R15, and R14
  except the chord-key bullet. "Shipped" means every Given/When/Then in
  those requirements passes, across all three difficulties, via mouse-only
  and keyboard-only playthroughs.
- **Milestone 2 — fast-follow:** R10 (chording) plus R14's chord-key bullet.
  Same acceptance criteria Tom already wrote; no redesign needed, just
  sequenced after Milestone 1 proves out.
- **Backlog (no commitment):** R16 (local best times). Revisit only if
  there's schedule slack after Milestone 2, or on explicit CEO request.

## Sequencing guidance for the build

For Don's interaction design and Brendan/Sophie's implementation plan, build
in this order so the game is playable end-to-end as early as possible and
each layer sits on a proven one underneath:

1. Board model + R1/R2/R3 (generation, difficulty sizing, first-click
   safety) — no UI needed yet, this is pure logic and the easiest to unit
   test in isolation.
2. R4/R5/R6/R7/R8/R9 (reveal, counts, cascade, flag, loss, win) — the
   complete core game loop, mouse-clickable, before keyboard input exists.
3. R11/R12 (timer, counter) wired to the same state transitions from step 2.
4. R13 (mouse) should already be exercised by step 2; confirm right-click
   flagging and context-menu suppression explicitly.
5. R14 minus chord (keyboard focus/reveal/flag/tab order) — layer onto the
   same state machine from step 2, don't fork the logic per input method.
6. R15 (new game control) — depends on steps 1-3 existing to reset against.
7. Milestone 1 done here — this is the ship/test gate for Kent's first test
   pass.
8. R10 + R14's chord bullet (Milestone 2) — adds one more action onto the
   already-proven reveal/flag state machine from steps 2 and 5.
9. R16 (backlog) — only after Milestone 2, additive, touches nothing above.

One design note for Don: build reveal/flag/chord as three calls into the
same core state machine from the start (even though chord ships later), so
Milestone 2 is wiring, not refactoring.
