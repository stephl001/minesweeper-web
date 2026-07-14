import { useState, useRef, useEffect } from 'react';
import { GameState, cellAriaLabel } from '../game';
import { Cell } from './Cell';
import styles from './Board.module.css';

interface Props {
  state: GameState;
  onReveal: (index: number) => void;
  onFlag: (index: number) => void;
  onChord: (index: number) => void;
}

export default function Board({ state, onReveal, onFlag, onChord }: Props) {
  const [cursor, setCursor] = useState(0);
  const [navigationMode, setNavigationMode] = useState(false);
  const cellRefs = useRef<{ [key: number]: HTMLButtonElement | null }>({});

  const { width, height } = state.difficulty;
  const rows = Array.from({ length: height }, (_, i) => i);
  const cols = Array.from({ length: width }, (_, i) => i);

  useEffect(() => {
    if (state.status === 'ready') {
      setCursor(0);
      setNavigationMode(false);
    }
  }, [state.difficulty.id, state.status]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const totalCells = width * height;

    switch (e.key) {
      case 'ArrowUp':
        e.preventDefault();
        setNavigationMode(true);
        setCursor((prev) => Math.max(0, prev - width));
        break;
      case 'ArrowDown':
        e.preventDefault();
        setNavigationMode(true);
        setCursor((prev) => Math.min(totalCells - 1, prev + width));
        break;
      case 'ArrowLeft':
        e.preventDefault();
        setNavigationMode(true);
        setCursor((prev) => {
          const row = Math.floor(prev / width);
          const col = prev % width;
          return row * width + Math.max(0, col - 1);
        });
        break;
      case 'ArrowRight':
        e.preventDefault();
        setNavigationMode(true);
        setCursor((prev) => {
          const row = Math.floor(prev / width);
          const col = prev % width;
          return row * width + Math.min(width - 1, col + 1);
        });
        break;
      case 'f':
      case 'F':
        e.preventDefault();
        onFlag(cursor);
        break;
      case 'c':
      case 'C':
        e.preventDefault();
        onChord(cursor);
        break;
      // Note: Enter/Space are handled by the native button click behavior
    }
  };

  useEffect(() => {
    if (!navigationMode) return;
    const ref = cellRefs.current[cursor];
    if (ref) ref.focus();
  }, [cursor, navigationMode]);

  return (
    <div
      className={styles.board}
      role="grid"
      onKeyDown={handleKeyDown}
      onContextMenu={(e) => e.preventDefault()}
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${width}, var(--cell-size))`,
        gap: '2px',
      }}
    >
      {rows.map((row) => (
        <div key={row} role="row" style={{ display: 'contents' }}>
          {cols.map((col) => {
            const index = row * width + col;
            const cell = state.cells[index];
            const ariaLabel = cellAriaLabel(state, index);
            return (
              <Cell
                key={index}
                cell={cell!}
                index={index}
                status={state.status}
                triggeringMine={index === state.triggeringMine}
                isCursor={cursor === index}
                onReveal={onReveal}
                onFlag={onFlag}
                onChord={onChord}
                ariaLabel={ariaLabel}
                ref={(el) => {
                  cellRefs.current[index] = el;
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
