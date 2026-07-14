import LcdCounter from './LcdCounter';
import FaceButton from './FaceButton';
import { GameStatus } from '../game';
import styles from './HeaderBar.module.css';

interface Props {
  minesRemaining: number;
  elapsed: number;
  status: GameStatus;
  onNewGame: () => void;
}

export default function HeaderBar({ minesRemaining, elapsed, status, onNewGame }: Props) {
  return (
    <div className={styles.bar}>
      <LcdCounter value={minesRemaining} label="Mines remaining" />
      <FaceButton status={status} onNewGame={onNewGame} />
      <LcdCounter value={elapsed} label="Elapsed time" />
    </div>
  );
}
