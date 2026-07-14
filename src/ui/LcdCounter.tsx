import styles from './LcdCounter.module.css';

interface Props {
  value: number;
  label: string;
}

export default function LcdCounter({ value, label }: Props) {
  const display = formatDisplay(value);
  return (
    <div className={styles.counter} aria-label={label}>
      <div className={styles.display}>{display}</div>
    </div>
  );
}

function formatDisplay(value: number): string {
  const clamped = Math.max(-99, Math.min(999, value));
  if (clamped < 0) {
    return `-${String(Math.abs(clamped)).padStart(2, '0')}`;
  }
  return String(clamped).padStart(3, '0');
}
