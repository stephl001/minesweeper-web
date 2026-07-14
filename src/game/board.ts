import { Cell, Difficulty, Rng } from './types';
import { neighbors } from './grid';

export function createBoard(difficulty: Difficulty): Cell[] {
  const size = difficulty.width * difficulty.height;
  const cells: Cell[] = [];
  for (let i = 0; i < size; i++) {
    cells.push({ hasMine: false, adjacent: 0, state: 'covered' });
  }
  return cells;
}

export function computeAdjacents(cells: readonly Cell[], width: number, height: number): Cell[] {
  const result = cells.map((cell) => cell);

  for (let i = 0; i < result.length; i++) {
    if (result[i]!.hasMine) continue;

    const adjacentNeighbors = neighbors(i, width, height);
    let count = 0;
    for (const neighborIdx of adjacentNeighbors) {
      if (result[neighborIdx]?.hasMine) {
        count++;
      }
    }
    result[i] = { ...result[i]!, adjacent: count };
  }

  return result;
}

export function placeMines(
  cells: readonly Cell[],
  difficulty: Difficulty,
  safeIndex: number,
  rng: Rng
): Cell[] {
  const { width, height, mines } = difficulty;

  // Build candidate pool: all indices except safeIndex and its neighbors
  const safeNeighbors = new Set([safeIndex]);
  for (const neighbor of neighbors(safeIndex, width, height)) {
    safeNeighbors.add(neighbor);
  }

  const candidates: number[] = [];
  for (let i = 0; i < cells.length; i++) {
    if (!safeNeighbors.has(i)) {
      candidates.push(i);
    }
  }

  // Shuffle and select mines
  const selected = new Set<number>();
  for (let i = 0; i < mines; i++) {
    const randomIdx = Math.floor(rng() * candidates.length);
    selected.add(candidates[randomIdx]!);
    // Remove from candidates by swapping with last
    candidates[randomIdx] = candidates[candidates.length - 1]!;
    candidates.pop();
  }

  // Create new cells array with mines placed
  const newCells = cells.map((cell, idx) => ({
    ...cell,
    hasMine: selected.has(idx),
  }));

  // Compute adjacent counts
  return computeAdjacents(newCells, width, height);
}
