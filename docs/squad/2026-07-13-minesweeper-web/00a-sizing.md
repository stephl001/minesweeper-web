# Sizing note: minesweeper-web

**By:** Luca (Accountant) | **Date:** 2026-07-13

## Size class

**Raw task complexity: S/M.** A classic Minesweeper (grid, mine placement,
flood-fill reveal, flags, timer, 3 difficulty presets, mouse + keyboard
input) is a well-understood, self-contained vanilla-web build. No backend,
no data layer, no auth, no i18n, no deploy pipeline. A single competent
frontend dev could take this from idea to working game in well under a day.

**Assigned pipeline size: L (9 employees, 10 handoffs)** — per the brief,
this is the CEO's explicit choice, framed as a full-process exercise rather
than a response to task difficulty. Noting the mismatch for the record, as
the golden rule requires, but this is not a case I'd override: nothing in
the pipeline is actively harmful, wasteful of irreversible resources, or
blocking. See recommendation below.

## Estimated effort per employee (wall-clock, not elapsed job time)

| # | Employee | Deliverable | Est. effort | Class |
|---|---|---|---|---|
| 1 | Luca | This sizing note | 0.25h | S |
| 2 | Tom | 01-requirements.md | 0.5-1h | S |
| 3 | Steve | 02-mvp-cut.md | 0.5h | S |
| 4 | Don | 03-ux-design.md | 1-2h | S |
| 5 | Brendan | 04-implementation-plan.md | 1h | S |
| 6 | Sophie | Implementation + 05-implementation-notes.md | 3-5h | S/M |
| 7 | Linus | 06-review-findings.md | 1h | S |
| 8 | Kent | 07-test-plan.md | 1h | S |
| 9 | Sophie | Test implementation + 08-test-notes.md | 2-3h | S |
| 10 | Luca | Ledger entry | 0.1h | S |

**Total estimated effort: ~11-16h** spread across 9 people/10 steps — each
individual step is S-sized; it's the handoff count, not any single step,
that makes this an "L job" by headcount.

## Staffing concerns

- **No harmful over-staffing found.** The crew composition is correctly
  scoped to the work: no database specialist, no DevOps/CI engineer, no
  security or i18n specialist were pulled in — all correctly excluded given
  no persistence layer, no deploy request, and no locale requirement. That
  restraint is good; the "full pipeline" the CEO asked for is the front-end
  delivery pipeline (BA -> PM -> UX -> senior dev -> junior dev -> review ->
  test), not the entire company roster.
- **Right-sized roles within the pipeline.** Brendan (senior) planning +
  Sophie (junior) executing is the correct pairing for a scoped, well-understood
  frontend build — this is not work that needed two senior devs, and it's
  not so trivial that a junior alone (with no plan/review) should have
  shipped it unsupervised.
- **Process overhead is real but bounded.** Ten handoffs for an ~11-16h
  build means most of the job's calendar time is coordination, not coding.
  That's an acceptable, known cost of "run the whole pipeline as an
  exercise" — flagging it, not blocking it.
- **Watch item:** if Sophie's implementation reveals the grid/flood-fill
  logic is fiddlier than expected (recursion depth, keyboard focus
  management across a dynamic grid), that's still within a single junior
  dev + one senior review cycle — it would not justify escalating headcount.

## Go/no-go recommendation

**Go.** Proceed with the full 9-employee pipeline as the CEO specified. The
task itself would be comfortably handled by 1-2 people (Brendan alone, or
Brendan + Sophie), but the CEO's stated intent is to exercise the full
process on a low-risk greenfield project — an appropriate and low-cost use
of the full pipeline given no irreversible actions are involved and each
step is cheap individually. No changes to the planned crew or order.
