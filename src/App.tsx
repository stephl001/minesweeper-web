import '../src/styles/tokens.css';
import DifficultySelector from './ui/DifficultySelector';
import HeaderBar from './ui/HeaderBar';
import StatusLine from './ui/StatusLine';
import { BEGINNER, GameState, statusLineText, minesRemaining } from './game';

export default function App() {
  const mockGame: GameState = {
    status: 'ready',
    difficulty: BEGINNER,
    cells: [],
    minesPlaced: false,
    flagsPlaced: 0,
    revealedSafe: 0,
    triggeringMine: null,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
      <h1>Minesweeper</h1>
      <DifficultySelector current={mockGame.difficulty.id} onSelect={() => {}} />
      <HeaderBar
        minesRemaining={minesRemaining(mockGame)}
        elapsed={0}
        status={mockGame.status}
        onNewGame={() => {}}
      />
      <StatusLine text={statusLineText(mockGame, 0)} />
    </div>
  );
}
