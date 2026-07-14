import { describe, it, expect } from 'vitest';
import { createBoard, placeMines, computeAdjacents } from './board';
import { BEGINNER, INTERMEDIATE, EXPERT } from './difficulty';

describe('board', () => {
  describe('createBoard', () => {
    it('creates a board with correct dimensions for Beginner', () => {
      const board = createBoard(BEGINNER);
      expect(board).toHaveLength(9 * 9);
    });

    it('creates a board with correct dimensions for Intermediate', () => {
      const board = createBoard(INTERMEDIATE);
      expect(board).toHaveLength(16 * 16);
    });

    it('creates a board with correct dimensions for Expert', () => {
      const board = createBoard(EXPERT);
      expect(board).toHaveLength(30 * 16);
    });

    it('starts with all cells covered', () => {
      const board = createBoard(BEGINNER);
      board.forEach((cell) => {
        expect(cell.state).toBe('covered');
      });
    });

    it('starts with no mines', () => {
      const board = createBoard(BEGINNER);
      board.forEach((cell) => {
        expect(cell.hasMine).toBe(false);
      });
    });

    it('starts with adjacent count of 0', () => {
      const board = createBoard(BEGINNER);
      board.forEach((cell) => {
        expect(cell.adjacent).toBe(0);
      });
    });
  });

  describe('placeMines', () => {
    it('places correct number of mines for Beginner', () => {
      const board = createBoard(BEGINNER);
      const withMines = placeMines(board, BEGINNER, 0, Math.random);
      const mineCount = withMines.filter((cell) => cell.hasMine).length;
      expect(mineCount).toBe(10);
    });

    it('places correct number of mines for Expert', () => {
      const board = createBoard(EXPERT);
      const withMines = placeMines(board, EXPERT, 0, Math.random);
      const mineCount = withMines.filter((cell) => cell.hasMine).length;
      expect(mineCount).toBe(99);
    });

    it('avoids placing mines on safe index', () => {
      const seededRng = (() => {
        let value = 0;
        return () => {
          value = (value + 0.1) % 1;
          return value;
        };
      })();

      const board = createBoard(BEGINNER);
      const safeIndex = 40; // middle of board
      const withMines = placeMines(board, BEGINNER, safeIndex, seededRng);
      expect(withMines[safeIndex]?.hasMine).toBe(false);
    });

    it('avoids placing mines on neighbors of safe index', () => {
      const seededRng = (() => {
        let value = 0;
        return () => {
          value = (value + 0.1) % 1;
          return value;
        };
      })();

      const board = createBoard(BEGINNER);
      const safeIndex = 40; // middle of 9x9 board
      const withMines = placeMines(board, BEGINNER, safeIndex, seededRng);

      // Neighbors of (4,4) are:
      // (3,3)=30, (3,4)=31, (3,5)=32,
      // (4,3)=39, (4,5)=41,
      // (5,3)=48, (5,4)=49, (5,5)=50
      const unsafe = [30, 31, 32, 39, 41, 48, 49, 50];
      unsafe.forEach((idx) => {
        expect(withMines[idx]?.hasMine).toBe(false);
      });
    });

    it('E7: safe index at corner excludes only corner and three neighbors', () => {
      const seededRng = (() => {
        let value = 0;
        return () => {
          value = (value + 0.1) % 1;
          return value;
        };
      })();

      const board = createBoard(BEGINNER);
      const safeIndex = 0; // top-left corner of 9x9 board
      const withMines = placeMines(board, BEGINNER, safeIndex, seededRng);

      // Corner (0,0) only has 3 neighbors:
      // (0,0)=0 (safe), (0,1)=1, (1,0)=9, (1,1)=10
      expect(withMines[0]?.hasMine).toBe(false); // safeIndex
      expect(withMines[1]?.hasMine).toBe(false); // neighbor
      expect(withMines[9]?.hasMine).toBe(false); // neighbor
      expect(withMines[10]?.hasMine).toBe(false); // neighbor
      // Cells far from corner should have mines (via seededRng)
      expect(withMines.filter((c) => c.hasMine).length).toBe(10);
    });
  });

  describe('computeAdjacents', () => {
    it('computes correct adjacent counts', () => {
      const board = createBoard(BEGINNER);
      // Manually place mines for reproducibility
      const withMines = [
        ...board.slice(0, 10),
        { ...board[10]!, hasMine: true },
        ...board.slice(11, 19),
        { ...board[19]!, hasMine: true },
        ...board.slice(20),
      ];

      const result = computeAdjacents(withMines, 9, 9);

      // Cell (1,1) = index 10 should be a mine (count N/A)
      expect(result[10]!.hasMine).toBe(true);

      // Cell (0,0) = index 0 should have 1 adjacent mine
      expect(result[0]!.adjacent).toBe(1);

      // Cell (1,0) = index 9 should have 2 adjacent mines
      expect(result[9]!.adjacent).toBe(2);
    });

    it('computes zero adjacent count for isolated safe cell', () => {
      const smallDifficulty: typeof BEGINNER = {
        id: 'beginner',
        label: 'Test',
        width: 3,
        height: 3,
        mines: 0,
      };
      const board = createBoard(smallDifficulty);
      // 3x3 board, no mines
      const result = computeAdjacents(board, 3, 3);
      result.forEach((cell) => {
        expect(cell.adjacent).toBe(0);
      });
    });
  });
});
