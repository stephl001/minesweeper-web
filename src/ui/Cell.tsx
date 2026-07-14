import { memo, forwardRef } from 'react';
import { Cell as CellType, GameStatus, GameState } from '../game';
import { cellAriaLabel } from '../game';
import { FlagGlyph, MineGlyph, WrongFlagGlyph } from './glyphs';
import styles from './Cell.module.css';

interface Props {
  cell: CellType;
  index: number;
  row: number;
  col: number;
  status: GameStatus;
  triggeringMine: boolean;
  isCursor: boolean;
  onReveal: (index: number) => void;
  onFlag: (index: number) => void;
  onChord: (index: number) => void;
  gameState: GameState;
}

function CellComponent(
  { cell, index, status, triggeringMine, isCursor, onReveal, onFlag, gameState }: Props,
  ref: React.Ref<HTMLButtonElement>
) {
  const handleClick = () => onReveal(index);
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    onFlag(index);
  };

  let content = null;
  let className = styles.cell;

  if (cell.state === 'covered') {
    className += ' ' + styles.covered;
  } else if (cell.state === 'flagged') {
    className += ' ' + styles.flagged;
    content = <FlagGlyph />;
  } else {
    className += ' ' + styles.revealed;
    if (cell.hasMine) {
      content = triggeringMine ? <MineGlyph /> : <MineGlyph />;
    } else if (cell.adjacent === 0) {
      content = null;
    } else {
      content = <span style={{ color: `var(--num-${cell.adjacent})` }}>{cell.adjacent}</span>;
    }
  }

  if (status === 'lost' && cell.state === 'flagged' && !cell.hasMine) {
    content = <WrongFlagGlyph />;
  }

  if (isCursor) {
    className += ' ' + styles.focused;
  }

  if (triggeringMine && cell.hasMine && status === 'lost') {
    className += ' ' + styles.triggering;
  }

  return (
    <button
      ref={ref}
      className={className}
      role="gridcell"
      tabIndex={isCursor ? 0 : -1}
      aria-label={cellAriaLabel(gameState, index)}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      data-index={index}
    >
      {content}
    </button>
  );
}

export const Cell = memo(forwardRef(CellComponent));
