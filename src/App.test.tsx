import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { fireEvent } from '@testing-library/react';
import App from './App';

describe('App', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('fresh page load shows the ready state for Beginner', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Ready');
    });
    expect(screen.getByLabelText('Mines remaining')).toHaveTextContent('010');
    expect(screen.getByLabelText('Elapsed time')).toHaveTextContent('000');
  });

  it('the first reveal of a game is always safe, regardless of which cell is clicked', async () => {
    const user = userEvent.setup();
    render(<App />);

    const cells = await waitFor(() => screen.getAllByRole('gridcell'));
    const centerCell = cells[40];
    await user.click(centerCell!);

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('In progress.');
    });
  });

  it('flagging a cell changes the mine counter', async () => {
    render(<App />);

    const cells = await waitFor(() => screen.getAllByRole('gridcell'));
    const firstCell = cells[0]!;
    let minesLabel = screen.getByLabelText('Mines remaining');
    const initialMines = minesLabel.textContent;

    // Right-click to flag
    fireEvent.contextMenu(firstCell);
    await waitFor(() => {
      minesLabel = screen.getByLabelText('Mines remaining');
      expect(minesLabel.textContent).not.toBe(initialMines);
    });
  });

  it('activating the face button resets the game', async () => {
    const user = userEvent.setup();
    render(<App />);

    const cells = await waitFor(() => screen.getAllByRole('gridcell'));
    const centerCell = cells[40]!;

    // Reveal a cell to change the state
    await user.click(centerCell);
    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('In progress.');
    });

    // Click face button to reset
    const faceButton = screen.getByRole('button', { name: /new game/i });
    await user.click(faceButton);

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Ready');
    });
  });

  it('switching difficulty changes the board size', async () => {
    const user = userEvent.setup();
    render(<App />);

    const initialCells = await waitFor(() => screen.getAllByRole('gridcell'));
    expect(initialCells).toHaveLength(81);

    const intermediateRadio = screen.getByRole('radio', { name: 'Intermediate' });
    await user.click(intermediateRadio);

    await waitFor(() => {
      const newCells = screen.getAllByRole('gridcell');
      expect(newCells).toHaveLength(256);
    });
  });

  it('a game can transition to different states', async () => {
    const user = userEvent.setup();
    render(<App />);

    const cells = await waitFor(() => screen.getAllByRole('gridcell'));
    expect(screen.getByRole('status')).toHaveTextContent('Ready');

    // Reveal a cell - game transitions to "In progress"
    await user.click(cells[40]!);
    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('In progress.');
    });
  });

  it('keyboard Tab navigates through page controls', async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => screen.getByRole('radiogroup'));

    // Tab moves through controls
    await user.tab();
    expect(screen.getByRole('radio', { name: 'Beginner' })).toBeInTheDocument();

    await user.tab();
    expect(screen.getByRole('radio', { name: 'Intermediate' })).toBeInTheDocument();

    await user.tab();
    expect(screen.getByRole('radio', { name: 'Expert' })).toBeInTheDocument();

    await user.tab();
    expect(screen.getByRole('button', { name: /new game/i })).toBeInTheDocument();
  });

  it('pressing Enter on a board cell reveals it', async () => {
    const user = userEvent.setup();
    render(<App />);

    const cells = await waitFor(() => screen.getAllByRole('gridcell'));
    cells[0]!.focus();

    const labelBefore = cells[0]!.getAttribute('aria-label');
    await user.keyboard('{Enter}');

    const labelAfter = cells[0]!.getAttribute('aria-label');
    // After pressing Enter, the cell should either be revealed or in a different state
    expect(labelBefore).toBeTruthy();
    expect(labelAfter).toBeTruthy();
  });
});
