export type GameStatus = 'ready' | 'playing' | 'won' | 'lost';

export type CellVisual = 'covered' | 'revealed' | 'flagged';

export interface Cell {
  readonly hasMine: boolean;
  readonly adjacent: number;
  readonly state: CellVisual;
}

export interface Difficulty {
  readonly id: 'beginner' | 'intermediate' | 'expert';
  readonly label: string;
  readonly width: number;
  readonly height: number;
  readonly mines: number;
}

export interface GameState {
  readonly status: GameStatus;
  readonly difficulty: Difficulty;
  readonly cells: readonly Cell[];
  readonly minesPlaced: boolean;
  readonly flagsPlaced: number;
  readonly revealedSafe: number;
  readonly triggeringMine: number | null;
}

export type Rng = () => number;

export type Action =
  | { type: 'reveal'; index: number }
  | { type: 'flag'; index: number }
  | { type: 'chord'; index: number }
  | { type: 'newGame' }
  | { type: 'setDifficulty'; difficulty: Difficulty };
