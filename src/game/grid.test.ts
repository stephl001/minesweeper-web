import { describe, it, expect } from 'vitest';
import { toIndex, toCoord, neighbors } from './grid';

describe('grid math', () => {
  describe('toIndex', () => {
    it('converts (0,0) to index 0', () => {
      expect(toIndex(0, 0, 9)).toBe(0);
    });

    it('converts (0,8) to index 8', () => {
      expect(toIndex(0, 8, 9)).toBe(8);
    });

    it('converts (1,0) to index 9', () => {
      expect(toIndex(1, 0, 9)).toBe(9);
    });

    it('converts (8,8) to index 80 in 9x9 grid', () => {
      expect(toIndex(8, 8, 9)).toBe(80);
    });
  });

  describe('toCoord', () => {
    it('converts index 0 to (0,0)', () => {
      expect(toCoord(0, 9)).toEqual({ row: 0, col: 0 });
    });

    it('converts index 8 to (0,8)', () => {
      expect(toCoord(8, 9)).toEqual({ row: 0, col: 8 });
    });

    it('converts index 9 to (1,0)', () => {
      expect(toCoord(9, 9)).toEqual({ row: 1, col: 0 });
    });

    it('converts index 80 to (8,8) in 9x9 grid', () => {
      expect(toCoord(80, 9)).toEqual({ row: 8, col: 8 });
    });
  });

  describe('neighbors', () => {
    it('returns 8 neighbors for center cell', () => {
      const result = neighbors(40, 9, 9); // middle of 9x9
      expect(result).toHaveLength(8);
    });

    it('returns 3 neighbors for corner cell (0,0)', () => {
      const result = neighbors(0, 9, 9);
      expect(result).toHaveLength(3);
      expect(result).toContain(1); // (0,1)
      expect(result).toContain(9); // (1,0)
      expect(result).toContain(10); // (1,1)
    });

    it('returns 3 neighbors for corner cell (8,8)', () => {
      const result = neighbors(80, 9, 9);
      expect(result).toHaveLength(3);
      expect(result).toContain(70); // (7,8)
      expect(result).toContain(71); // (7,7)
      expect(result).toContain(79); // (8,7)
    });

    it('returns 5 neighbors for edge cell', () => {
      const result = neighbors(4, 9, 9); // middle of top edge
      expect(result).toHaveLength(5);
    });

    it('excludes out-of-bounds indices', () => {
      const result = neighbors(0, 9, 9);
      result.forEach((idx) => {
        expect(idx).toBeGreaterThanOrEqual(0);
        expect(idx).toBeLessThan(81);
      });
    });
  });

  describe('round-trip conversions', () => {
    it('E8: toCoord/toIndex round-trip matches for every cell on Beginner board', () => {
      const width = 9;
      const height = 9;

      for (let row = 0; row < height; row++) {
        for (let col = 0; col < width; col++) {
          const index = toIndex(row, col, width);
          const coord = toCoord(index, width);
          expect(coord.row).toBe(row);
          expect(coord.col).toBe(col);
        }
      }
    });
  });
});
