import styles from './StatusLine.module.css';

interface Props {
  text: string;
}

export default function StatusLine({ text }: Props) {
  return (
    <div className={styles.status} role="status" aria-live="polite">
      {text}
    </div>
  );
}
