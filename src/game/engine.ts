import { GameState, Action, Difficulty, Rng, Cell } from './types';
import { createBoard, placeMines } from './board';
import { neighbors } from './grid';
import { isInputLocked } from './selectors';

export function createGame(difficulty: Difficulty): GameState {
  return {
    status: 'ready',
    difficulty,
    cells: createBoard(difficulty),
    minesPlaced: false,
    flagsPlaced: 0,
    revealedSafe: 0,
    triggeringMine: null,
  };
}

export function reveal(state: GameState, index: number, rng: Rng = Math.random): GameState {
  if (isInputLocked(state)) return state;

  const cell = state.cells[index];
  if (!cell) return state;

  // Can't reveal flagged or already revealed cells
  if (cell.state === 'flagged' || cell.state === 'revealed') {
    return state;
  }

  let newState = state;

  // First reveal: place mines
  if (!state.minesPlaced) {
    const newCells = placeMines(state.cells, state.difficulty, index, rng);
    newState = {
      ...state,
      cells: newCells,
      minesPlaced: true,
      status: 'playing',
    };
  }

  const { cells, difficulty } = newState;
  const targetCell = cells[index];
  if (!targetCell || targetCell.state !== 'covered') {
    return newState;
  }

  // Reveal hits a mine -> loss
  if (targetCell.hasMine) {
    const revealedMines = cells.map((cell) =>
      cell.hasMine ? { ...cell, state: 'revealed' as const } : cell
    );
    return {
      ...newState,
      cells: revealedMines,
      status: 'lost',
      triggeringMine: index,
    };
  }

  // Safe reveal
  const revealedCells = performReveal(cells, index, difficulty.width, difficulty.height);

  // Count revealed safe cells
  let revealedSafe = 0;
  for (const cell of revealedCells) {
    if (cell.state === 'revealed' && !cell.hasMine) {
      revealedSafe++;
    }
  }

  // Win check
  const totalSafeCells = difficulty.width * difficulty.height - difficulty.mines;
  if (revealedSafe === totalSafeCells) {
    // Auto-flag all remaining covered cells (they're all mines)
    const autoFlaggedCells = revealedCells.map((cell) =>
      cell.state === 'covered' && cell.hasMine ? { ...cell, state: 'flagged' as const } : cell
    );
    return {
      ...newState,
      cells: autoFlaggedCells,
      status: 'won',
      revealedSafe,
      flagsPlaced: newState.flagsPlaced + difficulty.mines - newState.flagsPlaced,
    };
  }

  return {
    ...newState,
    cells: revealedCells,
    revealedSafe,
  };
}

function performReveal(
  cells: readonly Cell[],
  index: number,
  width: number,
  height: number
): Cell[] {
  const result: Cell[] = cells.map((c) => c);
  const queue: number[] = [index];
  const visited = new Set<number>();

  while (queue.length > 0) {
    const current = queue.shift();
    if (current === undefined || visited.has(current)) continue;
    visited.add(current);

    const cell = result[current];
    if (!cell) continue;

    // Skip if already revealed or flagged or is a mine
    if (cell.state !== 'covered' || cell.hasMine) continue;

    // Reveal this cell
    result[current] = { ...cell, state: 'revealed' };

    // If zero adjacent, queue neighbors for cascade
    if (cell.adjacent === 0) {
      const neighborIndices = neighbors(current, width, height);
      for (const neighbor of neighborIndices) {
        if (!visited.has(neighbor)) {
          queue.push(neighbor);
        }
      }
    }
  }

  return result;
}

export function toggleFlag(state: GameState, index: number): GameState {
  if (isInputLocked(state)) return state;

  const cell = state.cells[index];
  if (!cell || cell.state === 'revealed') {
    return state;
  }

  let newCell: Cell;
  let newFlagsPlaced = state.flagsPlaced;

  if (cell.state === 'covered') {
    newCell = { ...cell, state: 'flagged' };
    newFlagsPlaced++;
  } else {
    // flagged -> covered
    newCell = { ...cell, state: 'covered' };
    newFlagsPlaced--;
  }

  const newCells = state.cells.map((c, idx) => (idx === index ? newCell : c));
  return {
    ...state,
    cells: newCells,
    flagsPlaced: newFlagsPlaced,
  };
}

export function chord(state: GameState): GameState {
  // Milestone 1: no-op stub
  return state;
}

export function createReducer(rng: Rng = Math.random) {
  return function reducer(state: GameState, action: Action): GameState {
    switch (action.type) {
      case 'reveal':
        return reveal(state, action.index, rng);
      case 'flag':
        return toggleFlag(state, action.index);
      case 'chord':
        return chord(state);
      case 'newGame':
        return createGame(state.difficulty);
      case 'setDifficulty':
        return createGame(action.difficulty);
    }
  };
}

export const reducer = createReducer();
