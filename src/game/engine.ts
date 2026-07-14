import { GameState, Action, Difficulty } from './types';
import { createBoard } from './board';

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

export function reveal(state: GameState): GameState {
  // Stub - will be implemented in Step 2
  return state;
}

export function toggleFlag(state: GameState): GameState {
  // Stub - will be implemented in Step 2
  return state;
}

export function chord(state: GameState): GameState {
  // Milestone 1: no-op stub
  return state;
}

export function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'reveal':
      return reveal(state);
    case 'flag':
      return toggleFlag(state);
    case 'chord':
      return chord(state);
    case 'newGame':
      return createGame(state.difficulty);
    case 'setDifficulty':
      return createGame(action.difficulty);
  }
}
