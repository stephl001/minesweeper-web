import '../src/styles/tokens.css';
import { BEGINNER, statusLineText, minesRemaining } from './game';
import { useGame } from './hooks/useGame';
import { useTimer } from './hooks/useTimer';
import DifficultySelector from './ui/DifficultySelector';
import HeaderBar from './ui/HeaderBar';
import StatusLine from './ui/StatusLine';
import Board from './ui/Board';

export default function App() {
  const { state, reveal, flag, chord, newGame, setDifficulty } = useGame(BEGINNER);
  const { elapsed } = useTimer(state.status);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
      <h1>Minesweeper</h1>
      <DifficultySelector current={state.difficulty.id} onSelect={setDifficulty} />
      <HeaderBar
        minesRemaining={minesRemaining(state)}
        elapsed={elapsed}
        status={state.status}
        onNewGame={newGame}
      />
      <Board state={state} onReveal={reveal} onFlag={flag} onChord={chord} />
      <StatusLine text={statusLineText(state, elapsed)} />
    </div>
  );
}
