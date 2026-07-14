import { describe, it, expect } from 'vitest';
import { createGame, reveal, toggleFlag, chord, reducer, createReducer } from './engine';
import { BEGINNER, INTERMEDIATE, EXPERT } from './difficulty';
import { isInputLocked, minesRemaining } from './selectors';
import type { GameState, Cell } from './types';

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

  describe('reveal - basic mechanics', () => {
    it('places mines on first reveal', () => {
      const game = createGame(BEGINNER);
      const seededRng = () => 0.5;
      const afterReveal = reveal(game, 40, seededRng);
      expect(afterReveal.minesPlaced).toBe(true);
    });

    it('transitions to playing on first reveal', () => {
      const game = createGame(BEGINNER);
      const afterReveal = reveal(game, 40);
      expect(afterReveal.status).toBe('playing');
    });

    it('avoids placing mines on clicked cell', () => {
      const game = createGame(BEGINNER);
      const seededRng = () => 0.5;
      const afterReveal = reveal(game, 40, seededRng);
      expect(afterReveal.cells[40]?.hasMine).toBe(false);
    });

    it('reveals a safe cell', () => {
      const game = createGame(BEGINNER);
      const afterReveal = reveal(game, 0);
      expect(afterReveal.cells[0]?.state).toBe('revealed');
    });

    it('ignores reveal on flagged cell', () => {
      const game = createGame(BEGINNER);
      let state = reveal(game, 0);
      state = toggleFlag(state, 1);
      const before = state.cells[1];
      state = reveal(state, 1);
      const after = state.cells[1];
      expect(before).toEqual(after);
    });

    it('ignores reveal on already revealed cell', () => {
      const game = createGame(BEGINNER);
      let state = reveal(game, 0);
      const before = state.cells[0];
      state = reveal(state, 0);
      const after = state.cells[0];
      expect(before).toEqual(after);
    });
  });

  describe('reveal - mine hit (loss)', () => {
    it('sets status to lost when hitting a mine', () => {
      const game = createGame(BEGINNER);
      // Manually create a board with mines
      const mineIndices = new Set([10, 20, 30, 40, 50, 60, 70, 80]);
      const cellsWithMines = game.cells.map((c, idx) => ({
        ...c,
        hasMine: mineIndices.has(idx),
        adjacent: 0,
      }));
      const boardState = { ...game, cells: cellsWithMines, minesPlaced: true };

      const lossState = reveal(boardState, 10);
      expect(lossState.status).toBe('lost');
    });

    it('records triggering mine index', () => {
      const game = createGame(BEGINNER);
      const mineIndices = new Set([10, 20, 30, 40, 50, 60, 70, 80]);
      const cellsWithMines = game.cells.map((c, idx) => ({
        ...c,
        hasMine: mineIndices.has(idx),
        adjacent: 0,
      }));
      const boardState = { ...game, cells: cellsWithMines, minesPlaced: true };

      const lossState = reveal(boardState, 50);
      expect(lossState.triggeringMine).toBe(50);
    });

    it('reveals all mines on loss', () => {
      const game = createGame(BEGINNER);
      const mineIndices = [10, 20, 30, 40, 50, 60, 70, 80];
      const cellsWithMines = game.cells.map((c, idx) => ({
        ...c,
        hasMine: mineIndices.includes(idx),
        adjacent: 0,
      }));
      const boardState = { ...game, cells: cellsWithMines, minesPlaced: true };

      const lossState = reveal(boardState, 10);
      mineIndices.forEach((idx) => {
        expect(lossState.cells[idx]?.state).toBe('revealed');
      });
    });
  });

  describe('reveal - cascade', () => {
    it('cascades when zero adjacent mines', () => {
      const game = createGame(BEGINNER);

      // Create a board with all safe, zero-adjacent cells
      const cellsAllZero = game.cells.map(() => ({
        hasMine: false,
        adjacent: 0,
        state: 'covered' as const,
      }));

      const cascadeState = {
        ...game,
        cells: cellsAllZero,
        minesPlaced: true,
      };
      const afterCascade = reveal(cascadeState, 0);

      // Count revealed cells - with all zeros, cascade should reach all
      const revealedCount = afterCascade.cells.filter((c) => c.state === 'revealed').length;
      expect(revealedCount).toBeGreaterThan(1);
    });

    it('skips flagged cells during cascade', () => {
      const game = createGame(BEGINNER);
      const state = reveal(game, 0);

      // Create a small board with one flagged cell
      const cells = state.cells.map((c) => ({
        ...c,
        hasMine: false,
        adjacent: 0,
      }));
      cells[5] = { ...cells[5]!, state: 'flagged' };

      const cascadeState = { ...state, cells, minesPlaced: true };
      const afterCascade = reveal(cascadeState, 0);

      // Cell 5 should still be flagged
      expect(afterCascade.cells[5]?.state).toBe('flagged');
    });
  });

  describe('reveal - win condition', () => {
    it('sets status to won when all safe cells revealed', () => {
      const game = createGame(BEGINNER);
      const boardSize = BEGINNER.width * BEGINNER.height;
      const mineCount = BEGINNER.mines;
      const safeCount = boardSize - mineCount;

      // Create board with mines at the end
      const mineIndices = new Set<number>();
      for (let i = 0; i < mineCount; i++) {
        mineIndices.add(boardSize - 1 - i);
      }

      const cells = game.cells.map((c, idx) => ({
        ...c,
        hasMine: mineIndices.has(idx),
        adjacent: 0,
        state: 'covered' as const,
      }));

      // Manually reveal safe cells
      let revealedCount = 0;
      let gameState = { ...game, cells: cells as readonly Cell[], minesPlaced: true } as GameState;

      for (let idx = 0; idx < boardSize; idx++) {
        if (!mineIndices.has(idx)) {
          gameState = reveal(gameState, idx);
          revealedCount++;
          if (revealedCount === safeCount) break;
        }
      }

      expect(gameState.status).toBe('won');
    });

    it('auto-flags remaining mines on win', () => {
      const game = createGame(BEGINNER);
      const boardSize = BEGINNER.width * BEGINNER.height;
      const mineCount = BEGINNER.mines;

      const mineIndices = new Set<number>();
      for (let i = 0; i < mineCount; i++) {
        mineIndices.add(boardSize - 1 - i);
      }

      const cells = game.cells.map((c, idx) => ({
        ...c,
        hasMine: mineIndices.has(idx),
        adjacent: 0,
        state: 'covered' as const,
      }));

      let gameState = { ...game, cells: cells as readonly Cell[], minesPlaced: true } as GameState;

      // Reveal all safe cells
      for (let idx = 0; idx < boardSize; idx++) {
        if (!mineIndices.has(idx)) {
          gameState = reveal(gameState, idx);
        }
      }

      expect(gameState.status).toBe('won');
      mineIndices.forEach((idx) => {
        expect(gameState.cells[idx]?.state).toBe('flagged');
      });
    });
  });

  describe('toggleFlag', () => {
    it('flags a covered cell', () => {
      const game = createGame(BEGINNER);
      const flagged = toggleFlag(game, 0);
      expect(flagged.cells[0]?.state).toBe('flagged');
    });

    it('increments flagsPlaced when flagging', () => {
      const game = createGame(BEGINNER);
      const flagged = toggleFlag(game, 0);
      expect(flagged.flagsPlaced).toBe(1);
    });

    it('unflags a flagged cell', () => {
      const game = createGame(BEGINNER);
      let state = toggleFlag(game, 0);
      state = toggleFlag(state, 0);
      expect(state.cells[0]?.state).toBe('covered');
    });

    it('decrements flagsPlaced when unflagging', () => {
      const game = createGame(BEGINNER);
      let state = toggleFlag(game, 0);
      expect(state.flagsPlaced).toBe(1);
      state = toggleFlag(state, 0);
      expect(state.flagsPlaced).toBe(0);
    });

    it('ignores flag on revealed cell', () => {
      const game = createGame(BEGINNER);
      let state = reveal(game, 0);
      const before = state.cells[0];
      state = toggleFlag(state, 0);
      const after = state.cells[0];
      expect(before).toEqual(after);
    });

    it('allows negative flag count when over-flagged', () => {
      const game = createGame(BEGINNER);
      // Set up so we can simulate over-flagging
      let state = game;
      // Flag more cells than there are mines (10)
      for (let i = 0; i < 12; i++) {
        state = toggleFlag(state, i);
      }
      expect(state.flagsPlaced).toBe(12);
      // Mines remaining would be -2
      expect(minesRemaining(state)).toBe(-2);
    });

    it('ignores flag when input locked', () => {
      const game = createGame(BEGINNER);
      const state = reveal(game, 0);

      // Manually set to lost
      const lostState = { ...state, status: 'lost' as const };
      const before = lostState.cells[1];
      const flagged = toggleFlag(lostState, 1);
      const after = flagged.cells[1];

      expect(before).toEqual(after);
    });
  });

  describe('input locking', () => {
    it('locks input when status is won', () => {
      const game = createGame(BEGINNER);
      const wonGame = { ...game, status: 'won' as const };
      expect(isInputLocked(wonGame)).toBe(true);
    });

    it('locks input when status is lost', () => {
      const game = createGame(BEGINNER);
      const lostGame = { ...game, status: 'lost' as const };
      expect(isInputLocked(lostGame)).toBe(true);
    });

    it('ignores reveal when input locked', () => {
      const game = createGame(BEGINNER);
      const lostGame = { ...game, status: 'lost' as const };
      const before = lostGame.cells[0];
      const afterReveal = reveal(lostGame, 0);
      const after = afterReveal.cells[0];
      expect(before).toEqual(after);
    });
  });

  describe('chord', () => {
    it('is a no-op in Milestone 1', () => {
      const game = createGame(BEGINNER);
      const result = chord(game);
      expect(result).toEqual(game);
    });
  });

  describe('reducer', () => {
    it('dispatches reveal action', () => {
      const game = createGame(BEGINNER);
      const newGame = reducer(game, { type: 'reveal', index: 0 });
      expect(newGame.cells[0]?.state).toBe('revealed');
    });

    it('dispatches flag action', () => {
      const game = createGame(BEGINNER);
      const newGame = reducer(game, { type: 'flag', index: 0 });
      expect(newGame.cells[0]?.state).toBe('flagged');
    });

    it('dispatches newGame action', () => {
      let game = createGame(BEGINNER);
      game = reducer(game, { type: 'reveal', index: 0 });
      expect(game.status).toBe('playing');
      game = reducer(game, { type: 'newGame' });
      expect(game.status).toBe('ready');
    });

    it('dispatches setDifficulty action', () => {
      const game = createGame(BEGINNER);
      const newGame = reducer(game, { type: 'setDifficulty', difficulty: EXPERT });
      expect(newGame.difficulty).toEqual(EXPERT);
      expect(newGame.cells).toHaveLength(EXPERT.width * EXPERT.height);
    });
  });

  describe('createReducer with seeded RNG', () => {
    it('uses provided RNG for mine placement', () => {
      const game = createGame(BEGINNER);
      const seededRng = () => 0.5;
      const customReducer = createReducer(seededRng);
      const newGame = customReducer(game, { type: 'reveal', index: 0 });
      expect(newGame.minesPlaced).toBe(true);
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

  describe('engine gap-fill tests (Kent plan E1-E9)', () => {
    it('E2: first click at board corner and its neighbors are safe', () => {
      const game = createGame(BEGINNER);
      const result = reveal(game, 0); // Top-left corner

      // After first reveal, mines are placed. Corner and its 3 neighbors should be safe
      expect(result.cells[0]?.hasMine).toBe(false); // (0,0)
      expect(result.cells[1]?.hasMine).toBe(false); // (0,1)
      expect(result.cells[9]?.hasMine).toBe(false); // (1,0)
      expect(result.cells[10]?.hasMine).toBe(false); // (1,1)
      expect(result.minesPlaced).toBe(true);
      expect(result.status).toBe('playing');
    });

    it('E1: cascade stops at numbered boundary', () => {
      // Build state with center 0-adjacent, neighbors 1+, and beyond-boundary cells left covered
      const game = createGame(BEGINNER);
      const cells = game.cells.map((c) => ({ ...c }));

      // Index 0: adjacent 0, neighbors have adjacent 1, beyond are uncovered
      cells[0] = { ...cells[0]!, adjacent: 0, state: 'covered' as const };
      cells[1] = { ...cells[1]!, adjacent: 1, state: 'covered' as const };
      cells[9] = { ...cells[9]!, adjacent: 1, state: 'covered' as const };
      cells[10] = { ...cells[10]!, adjacent: 1, state: 'covered' as const };
      // Simulate cells 2 steps away still covered (different cascade region)
      cells[2] = { ...cells[2]!, adjacent: 2, state: 'covered' as const };
      cells[11] = { ...cells[11]!, adjacent: 3, state: 'covered' as const };

      const state = { ...game, cells: cells as readonly Cell[], minesPlaced: true } as GameState;
      const revealed = reveal(state, 0);

      expect(revealed.cells[0]?.state).toBe('revealed');
      expect(revealed.cells[1]?.state).toBe('revealed');
      expect(revealed.cells[9]?.state).toBe('revealed');
      expect(revealed.cells[10]?.state).toBe('revealed');
      // Cells 2+ steps away should stay covered (boundary stops cascade)
      expect(revealed.cells[2]?.state).toBe('covered');
    });

    it('E3: copy-on-write preserves object identity for unchanged cells', () => {
      const game = createGame(BEGINNER);
      let state = reveal(game, 40);

      // Get the state from far away
      const before = state.cells[0];
      // Flag a different cell (index 41, outside cascade of 40)
      state = toggleFlag(state, 41);
      const after = state.cells[0];

      // Reference equality check (toBe, not toEqual)
      expect(before).toBe(after);
    });

    it('E4: chord action dispatched through reducer is no-op', () => {
      const game = createGame(BEGINNER);
      const state = reveal(game, 0);
      const result = reducer(state, { type: 'chord', index: 5 });
      expect(result).toEqual(state);
    });

    it('E5: win reached via cascade reveal sets status won', () => {
      // Build a 3x3 board with 1 mine at index 8
      const smallDifficulty: typeof BEGINNER = {
        id: 'beginner',
        label: 'Test',
        width: 3,
        height: 3,
        mines: 1,
      };
      const game = createGame(smallDifficulty);

      // Build cells: all zero-adjacent except around the mine
      const cells = game.cells.map((c, idx) => ({
        ...c,
        hasMine: idx === 8,
        adjacent: 0,
        state: 'covered' as const,
      }));

      const state = {
        ...game,
        cells: cells as readonly Cell[],
        difficulty: smallDifficulty,
        minesPlaced: true,
      } as GameState;
      const revealed = reveal(state, 0);

      expect(revealed.status).toBe('won');
      expect(revealed.cells[8]?.state).toBe('flagged');
    });

    it('E6: flagsPlaced equals mine count on win', () => {
      const game = createGame(BEGINNER);
      const boardSize = BEGINNER.width * BEGINNER.height;
      const mineCount = BEGINNER.mines;

      // Build with mines at end
      const mineIndices = new Set<number>();
      for (let i = 0; i < mineCount; i++) {
        mineIndices.add(boardSize - 1 - i);
      }

      const cells = game.cells.map((c, idx) => ({
        ...c,
        hasMine: mineIndices.has(idx),
        adjacent: 0,
        state: 'covered' as const,
      }));

      let gameState = { ...game, cells: cells as readonly Cell[], minesPlaced: true } as GameState;

      // Reveal all safe cells
      for (let idx = 0; idx < boardSize; idx++) {
        if (!mineIndices.has(idx)) {
          gameState = reveal(gameState, idx);
        }
      }

      expect(gameState.status).toBe('won');
      expect(gameState.flagsPlaced).toBe(BEGINNER.mines);
    });

    it('E9: reveal with out-of-range index returns state unchanged', () => {
      const game = createGame(BEGINNER);
      const result = reveal(game, 999);
      expect(result).toEqual(game);
    });
  });
});
