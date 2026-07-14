import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import HeaderBar from './HeaderBar';

describe('HeaderBar', () => {
  it('renders mine counter, face button, and timer counter in that left-to-right DOM order', () => {
    render(<HeaderBar minesRemaining={10} elapsed={0} status="ready" onNewGame={vi.fn()} />);

    const minesLabel = screen.getByLabelText('Mines remaining');
    const faceButton = screen.getByRole('button', { name: /new game/i });
    const timerLabel = screen.getByLabelText('Elapsed time');

    // Use compareDocumentPosition to verify DOM order
    // DOCUMENT_POSITION_FOLLOWING = 4 means the reference node follows the compared node
    const minesBeforeFace =
      (minesLabel.compareDocumentPosition(faceButton) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    const faceBeforeTimer =
      (faceButton.compareDocumentPosition(timerLabel) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

    expect(minesBeforeFace).toBe(true);
    expect(faceBeforeTimer).toBe(true);
  });
});
