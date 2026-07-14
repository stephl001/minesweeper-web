import { describe, it, expect } from 'vitest';
import { createGame } from './engine';
import { BEGINNER } from './difficulty';
import { minesRemaining, isInputLocked, cellAriaLabel, statusLineText } from './selectors';

describe('selectors', () => {
  describe('minesRemaining', () => {
    it('returns total mines at start', () => {
      const game = createGame(BEGINNER);
      expect(minesRemaining(game)).toBe(10);
    });

    it('decrements when flags placed', () => {
      let game = createGame(BEGINNER);
      game = { ...game, flagsPlaced: 3 };
      expect(minesRemaining(game)).toBe(7);
    });

    it('allows negative when over-flagged', () => {
      let game = createGame(BEGINNER);
      game = { ...game, flagsPlaced: 12 };
      expect(minesRemaining(game)).toBe(-2);
    });
  });

  describe('isInputLocked', () => {
    it('returns false for ready status', () => {
      const game = createGame(BEGINNER);
      expect(isInputLocked(game)).toBe(false);
    });

    it('returns false for playing status', () => {
      let game = createGame(BEGINNER);
      game = { ...game, status: 'playing' };
      expect(isInputLocked(game)).toBe(false);
    });

    it('returns true for won status', () => {
      let game = createGame(BEGINNER);
      game = { ...game, status: 'won' };
      expect(isInputLocked(game)).toBe(true);
    });

    it('returns true for lost status', () => {
      let game = createGame(BEGINNER);
      game = { ...game, status: 'lost' };
      expect(isInputLocked(game)).toBe(true);
    });
  });

  describe('cellAriaLabel', () => {
    it('labels covered cell in ready state', () => {
      const game = createGame(BEGINNER);
      const label = cellAriaLabel(game, 0);
      expect(label).toBe('Row 1, column 1, covered');
    });

    it('labels flagged cell', () => {
      let game = createGame(BEGINNER);
      game = {
        ...game,
        cells: game.cells.map((c, idx) => (idx === 0 ? { ...c, state: 'flagged' } : c)),
      };
      const label = cellAriaLabel(game, 0);
      expect(label).toBe('Row 1, column 1, flagged');
    });

    it('labels revealed zero adjacent', () => {
      let game = createGame(BEGINNER);
      game = {
        ...game,
        cells: game.cells.map((c, idx) =>
          idx === 0 ? { ...c, state: 'revealed', adjacent: 0 } : c
        ),
      };
      const label = cellAriaLabel(game, 0);
      expect(label).toBe('Row 1, column 1, revealed, blank');
    });

    it('labels revealed with adjacent mines', () => {
      let game = createGame(BEGINNER);
      game = {
        ...game,
        cells: game.cells.map((c, idx) =>
          idx === 0 ? { ...c, state: 'revealed', adjacent: 3 } : c
        ),
      };
      const label = cellAriaLabel(game, 0);
      expect(label).toBe('Row 1, column 1, revealed, 3 adjacent mines');
    });

    it('labels revealed mine in lost state', () => {
      let game = createGame(BEGINNER);
      game = {
        ...game,
        status: 'lost',
        cells: game.cells.map((c, idx) =>
          idx === 0 ? { ...c, state: 'revealed', hasMine: true } : c
        ),
      };
      const label = cellAriaLabel(game, 0);
      expect(label).toBe('Row 1, column 1, mine');
    });

    it('labels triggering mine', () => {
      let game = createGame(BEGINNER);
      game = {
        ...game,
        status: 'lost',
        triggeringMine: 0,
        cells: game.cells.map((c, idx) =>
          idx === 0 ? { ...c, state: 'revealed', hasMine: true } : c
        ),
      };
      const label = cellAriaLabel(game, 0);
      expect(label).toBe('Row 1, column 1, mine, triggering');
    });

    it('labels wrong flag in lost state', () => {
      let game = createGame(BEGINNER);
      game = {
        ...game,
        status: 'lost',
        cells: game.cells.map((c, idx) =>
          idx === 0 ? { ...c, state: 'flagged', hasMine: false } : c
        ),
      };
      const label = cellAriaLabel(game, 0);
      expect(label).toBe('Row 1, column 1, wrong flag');
    });

    it('uses 1-indexed row/column in labels', () => {
      const game = createGame(BEGINNER);
      // Index 10 = row 1, col 1 (second row, second column)
      const label = cellAriaLabel(game, 10);
      expect(label).toContain('Row 2, column 2');
    });
  });

  describe('statusLineText', () => {
    it('returns ready text', () => {
      const game = createGame(BEGINNER);
      const text = statusLineText(game, 0);
      expect(text).toBe('Ready. Beginner — 10 mines.');
    });

    it('returns playing text', () => {
      let game = createGame(BEGINNER);
      game = { ...game, status: 'playing' };
      const text = statusLineText(game, 5);
      expect(text).toBe('In progress.');
    });

    it('returns win text with time and difficulty', () => {
      let game = createGame(BEGINNER);
      game = { ...game, status: 'won' };
      const text = statusLineText(game, 42);
      expect(text).toBe('You win! Time: 42s. Difficulty: Beginner.');
    });

    it('returns loss text with time', () => {
      let game = createGame(BEGINNER);
      game = { ...game, status: 'lost' };
      const text = statusLineText(game, 15);
      expect(text).toBe('You lose. Time: 15s.');
    });
  });
});
