import { GameStatus } from '../game';
import { NeutralFace, WinFace, LossFace } from './glyphs';
import styles from './FaceButton.module.css';

interface Props {
  status: GameStatus;
  onNewGame: () => void;
}

export default function FaceButton({ status, onNewGame }: Props) {
  return (
    <button className={styles.button} onClick={onNewGame} title="New Game" aria-label="New game">
      {status === 'won' && <WinFace />}
      {(status === 'ready' || status === 'playing') && <NeutralFace />}
      {status === 'lost' && <LossFace />}
    </button>
  );
}
