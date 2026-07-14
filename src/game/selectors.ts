import { GameState } from './types';

export function minesRemaining(state: GameState): number {
  return state.difficulty.mines - state.flagsPlaced;
}

export function isInputLocked(state: GameState): boolean {
  return state.status === 'won' || state.status === 'lost';
}

export function cellAriaLabel(state: GameState, index: number): string {
  const cell = state.cells[index];
  if (!cell) return 'Unknown cell';

  const { row, col } = coordFromIndex(index, state.difficulty.width);
  const rowDisplay = row + 1;
  const colDisplay = col + 1;

  if (cell.state === 'covered') {
    return cell.hasMine && state.status === 'lost'
      ? `Row ${rowDisplay}, column ${colDisplay}, mine`
      : cell.hasMine && state.status === 'won'
        ? `Row ${rowDisplay}, column ${colDisplay}, flagged`
        : `Row ${rowDisplay}, column ${colDisplay}, covered`;
  }

  if (cell.state === 'flagged') {
    const isFlagWrong = !cell.hasMine && state.status === 'lost';
    return isFlagWrong
      ? `Row ${rowDisplay}, column ${colDisplay}, wrong flag`
      : `Row ${rowDisplay}, column ${colDisplay}, flagged`;
  }

  // revealed
  if (cell.hasMine) {
    const isTriggering = index === state.triggeringMine;
    return isTriggering
      ? `Row ${rowDisplay}, column ${colDisplay}, mine, triggering`
      : `Row ${rowDisplay}, column ${colDisplay}, mine`;
  }

  if (cell.adjacent === 0) {
    return `Row ${rowDisplay}, column ${colDisplay}, revealed, blank`;
  }

  return `Row ${rowDisplay}, column ${colDisplay}, revealed, ${cell.adjacent} adjacent mines`;
}

export function statusLineText(state: GameState, elapsed: number): string {
  if (state.status === 'ready') {
    return `Ready. ${state.difficulty.label} — ${state.difficulty.mines} mines.`;
  }
  if (state.status === 'playing') {
    return 'In progress.';
  }
  if (state.status === 'won') {
    return `You win! Time: ${elapsed}s. Difficulty: ${state.difficulty.label}.`;
  }
  return `You lose. Time: ${elapsed}s.`;
}

function coordFromIndex(index: number, width: number): { row: number; col: number } {
  return {
    row: Math.floor(index / width),
    col: index % width,
  };
}
