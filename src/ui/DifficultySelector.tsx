import { Difficulty, BEGINNER, INTERMEDIATE, EXPERT } from '../game';
import styles from './DifficultySelector.module.css';

interface Props {
  current: Difficulty['id'];
  onSelect: (d: Difficulty) => void;
}

const difficulties = [BEGINNER, INTERMEDIATE, EXPERT];

export default function DifficultySelector({ current, onSelect }: Props) {
  return (
    <fieldset className={styles.group} role="radiogroup">
      <legend>Difficulty</legend>
      {difficulties.map((d) => (
        <label key={d.id} className={styles.label}>
          <input
            type="radio"
            name="difficulty"
            value={d.id}
            checked={current === d.id}
            onChange={() => onSelect(d)}
            role="radio"
            aria-label={d.label}
          />
          {d.label}
        </label>
      ))}
    </fieldset>
  );
}
