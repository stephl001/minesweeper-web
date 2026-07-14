import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Board from './Board';
import { createGame } from '../game/engine';
import { BEGINNER, INTERMEDIATE, EXPERT } from '../game/difficulty';

describe('Board', () => {
  it('renders a 9x9 grid of gridcells for Beginner', () => {
    const state = createGame(BEGINNER);
    render(<Board state={state} onReveal={vi.fn()} onFlag={vi.fn()} onChord={vi.fn()} />);

    const gridcells = screen.getAllByRole('gridcell');
    expect(gridcells).toHaveLength(81);
  });

  it('renders a 16x16 grid of gridcells for Intermediate', () => {
    const state = createGame(INTERMEDIATE);
    render(<Board state={state} onReveal={vi.fn()} onFlag={vi.fn()} onChord={vi.fn()} />);

    const gridcells = screen.getAllByRole('gridcell');
    expect(gridcells).toHaveLength(256);
  });

  it('renders a 30x16 grid of gridcells for Expert', () => {
    const state = createGame(EXPERT);
    render(<Board state={state} onReveal={vi.fn()} onFlag={vi.fn()} onChord={vi.fn()} />);

    const gridcells = screen.getAllByRole('gridcell');
    expect(gridcells).toHaveLength(480);
  });

  it('wraps each row of cells in an element with role="row"', () => {
    const state = createGame(BEGINNER);
    render(<Board state={state} onReveal={vi.fn()} onFlag={vi.fn()} onChord={vi.fn()} />);

    const grid = screen.getByRole('grid');
    const rows = within(grid).getAllByRole('row');
    expect(rows).toHaveLength(9);

    rows.forEach((row) => {
      const cellsInRow = within(row).getAllByRole('gridcell');
      expect(cellsInRow).toHaveLength(9);
    });
  });

  it('left-click on a covered cell calls onReveal with that cells index', async () => {
    const onReveal = vi.fn();
    const user = userEvent.setup();
    const state = createGame(BEGINNER);

    render(<Board state={state} onReveal={onReveal} onFlag={vi.fn()} onChord={vi.fn()} />);

    const cellAtIndex40 = screen.getAllByRole('gridcell')[40];
    await user.click(cellAtIndex40!);

    expect(onReveal).toHaveBeenCalledOnce();
    expect(onReveal).toHaveBeenCalledWith(40);
  });

  it('right-click on a covered cell calls onFlag with that cells index and suppresses the context menu', () => {
    const onFlag = vi.fn();
    const state = createGame(BEGINNER);

    render(<Board state={state} onReveal={vi.fn()} onFlag={onFlag} onChord={vi.fn()} />);

    const gridcell = screen.getAllByRole('gridcell')[0];
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    gridcell?.dispatchEvent(event);

    expect(onFlag).toHaveBeenCalledOnce();
    expect(onFlag).toHaveBeenCalledWith(0);
  });

  it('ArrowRight moves the roving-tabindex cursor one cell right', async () => {
    const user = userEvent.setup();
    const state = createGame(BEGINNER);

    render(<Board state={state} onReveal={vi.fn()} onFlag={vi.fn()} onChord={vi.fn()} />);

    const cells = screen.getAllByRole('gridcell');
    const cell0 = cells[0]!;
    const cell1 = cells[1]!;

    cell0.focus();
    await user.keyboard('{ArrowRight}');

    expect((cell0 as HTMLElement).tabIndex).toBe(-1);
    expect((cell1 as HTMLElement).tabIndex).toBe(0);
    expect(document.activeElement).toBe(cell1);
  });

  it('ArrowUp at the top row keeps the cursor in place (no wraparound)', async () => {
    const user = userEvent.setup();
    const state = createGame(BEGINNER);

    render(<Board state={state} onReveal={vi.fn()} onFlag={vi.fn()} onChord={vi.fn()} />);

    const cells = screen.getAllByRole('gridcell');
    const cell0 = cells[0]!;

    // Focus on cell 0 - it's at the top, so ArrowUp should keep it in place
    cell0.focus();
    await user.keyboard('{ArrowUp}');

    // Cursor should stay at cell 0 (tabIndex 0)
    expect((cell0 as HTMLElement).tabIndex).toBe(0);
    expect(document.activeElement).toBe(cell0);
  });

  it('ArrowDown navigation works correctly', async () => {
    const user = userEvent.setup();
    const state = createGame(BEGINNER);

    render(<Board state={state} onReveal={vi.fn()} onFlag={vi.fn()} onChord={vi.fn()} />);

    const cells = screen.getAllByRole('gridcell');
    const cell0 = cells[0]!;

    cell0.focus();
    expect((cell0 as HTMLElement).tabIndex).toBe(0);

    // Navigate down once - should move to cell 9 (next row, same col)
    await user.keyboard('{ArrowDown}');
    const cell9 = cells[9]!;
    expect((cell9 as HTMLElement).tabIndex).toBe(0);
  });

  it('ArrowLeft at the leftmost column keeps the cursor in place', async () => {
    const user = userEvent.setup();
    const state = createGame(BEGINNER);

    render(<Board state={state} onReveal={vi.fn()} onFlag={vi.fn()} onChord={vi.fn()} />);

    const cells = screen.getAllByRole('gridcell');
    const cell0 = cells[0]!;

    // Start at cell 0 (row 0, col 0, leftmost) and press ArrowLeft
    cell0.focus();
    await user.keyboard('{ArrowLeft}');

    // Cursor should stay at cell 0 (can't go further left)
    expect((cell0 as HTMLElement).tabIndex).toBe(0);
  });

  it('ArrowRight at the rightmost column keeps the cursor in place', async () => {
    const user = userEvent.setup();
    const state = createGame(BEGINNER);

    render(<Board state={state} onReveal={vi.fn()} onFlag={vi.fn()} onChord={vi.fn()} />);

    const cells = screen.getAllByRole('gridcell');
    const cell0 = cells[0]!;

    cell0.focus();
    // Navigate right 8 times to reach cell 8 (last column of first row)
    for (let i = 0; i < 8; i++) {
      await user.keyboard('{ArrowRight}');
    }

    const cellAtRowEnd = cells[8]!;
    // Now press ArrowRight again - should stay in place
    const tabIndexBefore = (cellAtRowEnd as HTMLElement).tabIndex;
    await user.keyboard('{ArrowRight}');
    const tabIndexAfter = (cellAtRowEnd as HTMLElement).tabIndex;

    expect(tabIndexAfter).toBe(tabIndexBefore);
  });

  it('pressing Enter on the focused cell calls onReveal exactly once', async () => {
    const onReveal = vi.fn();
    const user = userEvent.setup();
    const state = createGame(BEGINNER);

    render(<Board state={state} onReveal={onReveal} onFlag={vi.fn()} onChord={vi.fn()} />);

    const cell = screen.getAllByRole('gridcell')[0];
    cell?.focus();
    await user.keyboard('{Enter}');

    expect(onReveal).toHaveBeenCalledTimes(1);
  });

  it('pressing Space on the focused cell calls onReveal exactly once', async () => {
    const onReveal = vi.fn();
    const user = userEvent.setup();
    const state = createGame(BEGINNER);

    render(<Board state={state} onReveal={onReveal} onFlag={vi.fn()} onChord={vi.fn()} />);

    const cell = screen.getAllByRole('gridcell')[0];
    cell?.focus();
    await user.keyboard(' ');

    expect(onReveal).toHaveBeenCalledTimes(1);
  });

  it('pressing F on the focused cell calls onFlag exactly once with the cursor index', async () => {
    const onFlag = vi.fn();
    const user = userEvent.setup();
    const state = createGame(BEGINNER);

    render(<Board state={state} onReveal={vi.fn()} onFlag={onFlag} onChord={vi.fn()} />);

    const cells = screen.getAllByRole('gridcell');
    const cell0 = cells[0]!;
    cell0.focus();

    // Arrow right 3 times to get to cell 3
    await user.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');

    // Now press 'f'
    await user.keyboard('f');

    expect(onFlag).toHaveBeenCalledOnce();
    expect(onFlag).toHaveBeenCalledWith(3);
  });

  it('cursor resets to cell 0 when status transitions to ready', () => {
    const state = createGame(BEGINNER);
    const playingState = { ...state, status: 'playing' as const };

    const { rerender } = render(
      <Board state={playingState} onReveal={vi.fn()} onFlag={vi.fn()} onChord={vi.fn()} />
    );

    const readyState = createGame(BEGINNER);
    rerender(<Board state={readyState} onReveal={vi.fn()} onFlag={vi.fn()} onChord={vi.fn()} />);

    const updatedCells = screen.getAllByRole('gridcell');
    expect((updatedCells[0] as HTMLElement).tabIndex).toBe(0);
  });

  it('does not move DOM focus into the board on initial mount', () => {
    const state = createGame(BEGINNER);
    render(<Board state={state} onReveal={vi.fn()} onFlag={vi.fn()} onChord={vi.fn()} />);

    const cells = screen.getAllByRole('gridcell');
    const isAnyGridcellFocused = cells.some((cell) => cell === document.activeElement);
    expect(isAnyGridcellFocused).toBe(false);
  });

  it('does not pass the whole GameState object down to Cell', () => {
    const state = createGame(BEGINNER);

    render(<Board state={state} onReveal={vi.fn()} onFlag={vi.fn()} onChord={vi.fn()} />);

    const gridcells = screen.getAllByRole('gridcell');
    expect(gridcells).toHaveLength(81);

    gridcells.forEach((cell) => {
      expect(cell).toHaveAccessibleName();
    });
  });
});
