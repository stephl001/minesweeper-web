import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Cell } from './Cell';
import { createGame } from '../game/engine';
import { BEGINNER } from '../game/difficulty';

describe('Cell', () => {
  it('covered cell has the "covered" aria-label', () => {
    const gameState = createGame(BEGINNER);
    render(
      <Cell
        index={0}
        cell={gameState.cells[0]!}
        status="ready"
        triggeringMine={false}
        isCursor={false}
        ariaLabel="Row 1, column 1, covered"
        onReveal={vi.fn()}
        onFlag={vi.fn()}
        onChord={vi.fn()}
      />
    );

    const gridcell = screen.getByRole('gridcell');
    expect(gridcell).toHaveAccessibleName('Row 1, column 1, covered');
  });

  it('flagged cell renders the flag glyph and "flagged" aria-label', () => {
    const gameState = createGame(BEGINNER);
    const flaggedCell = { ...gameState.cells[0]!, state: 'flagged' as const };
    render(
      <Cell
        index={0}
        cell={flaggedCell}
        status="ready"
        triggeringMine={false}
        isCursor={false}
        ariaLabel="Row 1, column 1, flagged"
        onReveal={vi.fn()}
        onFlag={vi.fn()}
        onChord={vi.fn()}
      />
    );

    const gridcell = screen.getByRole('gridcell');
    const svg = gridcell.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(gridcell).toHaveAccessibleName('Row 1, column 1, flagged');
  });

  it('revealed cell with 0 adjacent mines renders no numeral ("blank")', () => {
    const gameState = createGame(BEGINNER);
    const blankCell = { ...gameState.cells[0]!, state: 'revealed' as const, adjacent: 0 };
    render(
      <Cell
        index={0}
        cell={blankCell}
        status="playing"
        triggeringMine={false}
        isCursor={false}
        ariaLabel="Row 1, column 1, revealed, blank"
        onReveal={vi.fn()}
        onFlag={vi.fn()}
        onChord={vi.fn()}
      />
    );

    const gridcell = screen.getByRole('gridcell');
    expect(gridcell.textContent).toBe('');
    expect(gridcell).toHaveAccessibleName('Row 1, column 1, revealed, blank');
  });

  describe('revealed cell with N adjacent mines (1-8) renders numeral in token color', () => {
    it('1 adjacent mine renders "1"', () => {
      const gameState = createGame(BEGINNER);
      const cell = { ...gameState.cells[0]!, state: 'revealed' as const, adjacent: 1 };
      render(
        <Cell
          index={0}
          cell={cell}
          status="playing"
          triggeringMine={false}
          isCursor={false}
          ariaLabel="Row 1, column 1, revealed, 1"
          onReveal={vi.fn()}
          onFlag={vi.fn()}
          onChord={vi.fn()}
        />
      );

      expect(screen.getByRole('gridcell')).toHaveTextContent('1');
    });

    it('2 adjacent mines renders "2"', () => {
      const gameState = createGame(BEGINNER);
      const cell = { ...gameState.cells[0]!, state: 'revealed' as const, adjacent: 2 };
      render(
        <Cell
          index={0}
          cell={cell}
          status="playing"
          triggeringMine={false}
          isCursor={false}
          ariaLabel="Row 1, column 1, revealed, 2"
          onReveal={vi.fn()}
          onFlag={vi.fn()}
          onChord={vi.fn()}
        />
      );

      expect(screen.getByRole('gridcell')).toHaveTextContent('2');
    });

    it('3 adjacent mines renders "3"', () => {
      const gameState = createGame(BEGINNER);
      const cell = { ...gameState.cells[0]!, state: 'revealed' as const, adjacent: 3 };
      render(
        <Cell
          index={0}
          cell={cell}
          status="playing"
          triggeringMine={false}
          isCursor={false}
          ariaLabel="Row 1, column 1, revealed, 3"
          onReveal={vi.fn()}
          onFlag={vi.fn()}
          onChord={vi.fn()}
        />
      );

      expect(screen.getByRole('gridcell')).toHaveTextContent('3');
    });

    it('4 adjacent mines renders "4"', () => {
      const gameState = createGame(BEGINNER);
      const cell = { ...gameState.cells[0]!, state: 'revealed' as const, adjacent: 4 };
      render(
        <Cell
          index={0}
          cell={cell}
          status="playing"
          triggeringMine={false}
          isCursor={false}
          ariaLabel="Row 1, column 1, revealed, 4"
          onReveal={vi.fn()}
          onFlag={vi.fn()}
          onChord={vi.fn()}
        />
      );

      expect(screen.getByRole('gridcell')).toHaveTextContent('4');
    });

    it('5 adjacent mines renders "5"', () => {
      const gameState = createGame(BEGINNER);
      const cell = { ...gameState.cells[0]!, state: 'revealed' as const, adjacent: 5 };
      render(
        <Cell
          index={0}
          cell={cell}
          status="playing"
          triggeringMine={false}
          isCursor={false}
          ariaLabel="Row 1, column 1, revealed, 5"
          onReveal={vi.fn()}
          onFlag={vi.fn()}
          onChord={vi.fn()}
        />
      );

      expect(screen.getByRole('gridcell')).toHaveTextContent('5');
    });

    it('6 adjacent mines renders "6"', () => {
      const gameState = createGame(BEGINNER);
      const cell = { ...gameState.cells[0]!, state: 'revealed' as const, adjacent: 6 };
      render(
        <Cell
          index={0}
          cell={cell}
          status="playing"
          triggeringMine={false}
          isCursor={false}
          ariaLabel="Row 1, column 1, revealed, 6"
          onReveal={vi.fn()}
          onFlag={vi.fn()}
          onChord={vi.fn()}
        />
      );

      expect(screen.getByRole('gridcell')).toHaveTextContent('6');
    });

    it('7 adjacent mines renders "7"', () => {
      const gameState = createGame(BEGINNER);
      const cell = { ...gameState.cells[0]!, state: 'revealed' as const, adjacent: 7 };
      render(
        <Cell
          index={0}
          cell={cell}
          status="playing"
          triggeringMine={false}
          isCursor={false}
          ariaLabel="Row 1, column 1, revealed, 7"
          onReveal={vi.fn()}
          onFlag={vi.fn()}
          onChord={vi.fn()}
        />
      );

      expect(screen.getByRole('gridcell')).toHaveTextContent('7');
    });

    it('8 adjacent mines renders "8"', () => {
      const gameState = createGame(BEGINNER);
      const cell = { ...gameState.cells[0]!, state: 'revealed' as const, adjacent: 8 };
      render(
        <Cell
          index={0}
          cell={cell}
          status="playing"
          triggeringMine={false}
          isCursor={false}
          ariaLabel="Row 1, column 1, revealed, 8"
          onReveal={vi.fn()}
          onFlag={vi.fn()}
          onChord={vi.fn()}
        />
      );

      expect(screen.getByRole('gridcell')).toHaveTextContent('8');
    });
  });

  it('revealed mine cell (status lost) renders the mine glyph', () => {
    const gameState = createGame(BEGINNER);
    const mineCell = { ...gameState.cells[0]!, state: 'revealed' as const, hasMine: true };
    const { container } = render(
      <Cell
        index={0}
        cell={mineCell}
        status="lost"
        triggeringMine={false}
        isCursor={false}
        ariaLabel="Row 1, column 1, mine"
        onReveal={vi.fn()}
        onFlag={vi.fn()}
        onChord={vi.fn()}
      />
    );

    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  it('the triggering mine gets a visually distinguishing class the other revealed mines do not', () => {
    const gameState = createGame(BEGINNER);
    const mineCell = { ...gameState.cells[0]!, state: 'revealed' as const, hasMine: true };

    const { container: triggeringContainer } = render(
      <Cell
        index={0}
        cell={mineCell}
        status="lost"
        triggeringMine={true}
        isCursor={false}
        ariaLabel="Row 1, column 1, mine, triggering"
        onReveal={vi.fn()}
        onFlag={vi.fn()}
        onChord={vi.fn()}
      />
    );

    const { container: regularContainer } = render(
      <Cell
        index={1}
        cell={mineCell}
        status="lost"
        triggeringMine={false}
        isCursor={false}
        ariaLabel="Row 1, column 2, mine"
        onReveal={vi.fn()}
        onFlag={vi.fn()}
        onChord={vi.fn()}
      />
    );

    const triggeringClassList =
      triggeringContainer.querySelector('[role="gridcell"]')?.className || '';
    const regularClassList = regularContainer.querySelector('[role="gridcell"]')?.className || '';

    // Triggering mine should have "triggering" class, regular mine should not
    expect(triggeringClassList).toContain('triggering');
    expect(regularClassList).not.toContain('triggering');
  });

  it('flagged cell with no mine underneath, in a lost game, renders the wrong-flag glyph and aria-label', () => {
    const gameState = createGame(BEGINNER);
    const wrongFlagCell = {
      ...gameState.cells[0]!,
      state: 'flagged' as const,
      hasMine: false,
    };

    const { container } = render(
      <Cell
        index={0}
        cell={wrongFlagCell}
        status="lost"
        triggeringMine={false}
        isCursor={false}
        ariaLabel="Row 1, column 1, wrong flag"
        onReveal={vi.fn()}
        onFlag={vi.fn()}
        onChord={vi.fn()}
      />
    );

    const gridcell = screen.getByRole('gridcell');
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(gridcell).toHaveAccessibleName('Row 1, column 1, wrong flag');
  });

  it('auto-flagged mine cell on a won game renders as a normal flag, not distinguished', () => {
    const gameState = createGame(BEGINNER);
    const autoFlaggedCell = {
      ...gameState.cells[0]!,
      state: 'flagged' as const,
      hasMine: true,
    };

    const { container } = render(
      <Cell
        index={0}
        cell={autoFlaggedCell}
        status="won"
        triggeringMine={false}
        isCursor={false}
        ariaLabel="Row 1, column 1, flagged"
        onReveal={vi.fn()}
        onFlag={vi.fn()}
        onChord={vi.fn()}
      />
    );

    const gridcell = screen.getByRole('gridcell');
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(gridcell).toHaveAccessibleName('Row 1, column 1, flagged');
  });

  it('the cursor cell has tabIndex="0"; a non-cursor cell has tabIndex="-1"', () => {
    const gameState = createGame(BEGINNER);
    const cell = gameState.cells[0]!;

    const { rerender } = render(
      <Cell
        index={0}
        cell={cell}
        status="ready"
        triggeringMine={false}
        isCursor={true}
        ariaLabel="Row 1, column 1, covered"
        onReveal={vi.fn()}
        onFlag={vi.fn()}
        onChord={vi.fn()}
      />
    );

    let gridcell = screen.getByRole('gridcell') as HTMLElement;
    expect(gridcell.tabIndex).toBe(0);

    rerender(
      <Cell
        index={0}
        cell={cell}
        status="ready"
        triggeringMine={false}
        isCursor={false}
        ariaLabel="Row 1, column 1, covered"
        onReveal={vi.fn()}
        onFlag={vi.fn()}
        onChord={vi.fn()}
      />
    );

    gridcell = screen.getByRole('gridcell') as HTMLElement;
    expect(gridcell.tabIndex).toBe(-1);
  });

  it('clicking the cell calls onReveal with its index', async () => {
    const onReveal = vi.fn();
    const user = userEvent.setup();
    const gameState = createGame(BEGINNER);

    render(
      <Cell
        index={5}
        cell={gameState.cells[5]!}
        status="ready"
        triggeringMine={false}
        isCursor={false}
        ariaLabel="Row 1, column 6, covered"
        onReveal={onReveal}
        onFlag={vi.fn()}
        onChord={vi.fn()}
      />
    );

    await user.click(screen.getByRole('gridcell'));
    expect(onReveal).toHaveBeenCalledOnce();
    expect(onReveal).toHaveBeenCalledWith(5);
  });

  it('right-clicking (contextmenu) the cell calls onFlag with its index and prevents the default context menu', async () => {
    const onFlag = vi.fn();
    const gameState = createGame(BEGINNER);

    render(
      <Cell
        index={5}
        cell={gameState.cells[5]!}
        status="ready"
        triggeringMine={false}
        isCursor={false}
        ariaLabel="Row 1, column 6, covered"
        onReveal={vi.fn()}
        onFlag={onFlag}
        onChord={vi.fn()}
      />
    );

    const gridcell = screen.getByRole('gridcell');
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    gridcell.dispatchEvent(event);

    expect(onFlag).toHaveBeenCalledOnce();
    expect(onFlag).toHaveBeenCalledWith(5);
    expect(event.defaultPrevented).toBe(true);
  });
});
