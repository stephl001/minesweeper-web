import { describe, it, expect } from 'vitest';
import { createGame, reducer } from './engine';
import { BEGINNER, INTERMEDIATE, EXPERT } from './difficulty';

describe('engine', () => {
  describe('createGame', () => {
    it('creates a game in ready status', () => {
      const game = createGame(BEGINNER);
      expect(game.status).toBe('ready');
    });

    it('creates a board with correct difficulty dimensions', () => {
      const game = createGame(INTERMEDIATE);
      expect(game.cells).toHaveLength(16 * 16);
    });

    it('sets minesPlaced to false', () => {
      const game = createGame(BEGINNER);
      expect(game.minesPlaced).toBe(false);
    });

    it('initializes flagsPlaced to 0', () => {
      const game = createGame(BEGINNER);
      expect(game.flagsPlaced).toBe(0);
    });

    it('initializes revealedSafe to 0', () => {
      const game = createGame(BEGINNER);
      expect(game.revealedSafe).toBe(0);
    });

    it('initializes triggeringMine to null', () => {
      const game = createGame(BEGINNER);
      expect(game.triggeringMine).toBe(null);
    });

    it('starts with all cells covered', () => {
      const game = createGame(BEGINNER);
      game.cells.forEach((cell) => {
        expect(cell.state).toBe('covered');
      });
    });

    it('stores the correct difficulty', () => {
      const game = createGame(EXPERT);
      expect(game.difficulty).toEqual(EXPERT);
    });
  });

  describe('reducer - newGame action', () => {
    it('resets the game state', () => {
      const game = createGame(BEGINNER);
      const modified = {
        ...game,
        status: 'playing' as const,
        flagsPlaced: 5,
        revealedSafe: 10,
      };

      const reset = reducer(modified, { type: 'newGame' });
      expect(reset.status).toBe('ready');
      expect(reset.flagsPlaced).toBe(0);
      expect(reset.revealedSafe).toBe(0);
    });

    it('preserves difficulty when creating new game', () => {
      const game = createGame(INTERMEDIATE);
      const reset = reducer(game, { type: 'newGame' });
      expect(reset.difficulty).toEqual(INTERMEDIATE);
    });
  });

  describe('reducer - setDifficulty action', () => {
    it('switches to new difficulty', () => {
      const game = createGame(BEGINNER);
      const changed = reducer(game, { type: 'setDifficulty', difficulty: EXPERT });
      expect(changed.difficulty).toEqual(EXPERT);
      expect(changed.cells).toHaveLength(30 * 16);
    });

    it('resets game state when difficulty changes', () => {
      const game = createGame(BEGINNER);
      const changed = reducer(game, { type: 'setDifficulty', difficulty: INTERMEDIATE });
      expect(changed.status).toBe('ready');
      expect(changed.flagsPlaced).toBe(0);
      expect(changed.revealedSafe).toBe(0);
    });
  });

  describe('difficulty constants', () => {
    it('Beginner is 9x9 with 10 mines', () => {
      expect(BEGINNER.width).toBe(9);
      expect(BEGINNER.height).toBe(9);
      expect(BEGINNER.mines).toBe(10);
    });

    it('Intermediate is 16x16 with 40 mines', () => {
      expect(INTERMEDIATE.width).toBe(16);
      expect(INTERMEDIATE.height).toBe(16);
      expect(INTERMEDIATE.mines).toBe(40);
    });

    it('Expert is 30x16 with 99 mines', () => {
      expect(EXPERT.width).toBe(30);
      expect(EXPERT.height).toBe(16);
      expect(EXPERT.mines).toBe(99);
    });
  });
});
