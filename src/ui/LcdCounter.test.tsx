import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import LcdCounter from './LcdCounter';

describe('LcdCounter', () => {
  it('displays a positive value zero-padded to 3 digits', () => {
    render(<LcdCounter value={7} label="Test counter" />);
    expect(screen.getByLabelText('Test counter')).toHaveTextContent('007');
  });

  it('displays a negative value with a leading minus and 2-digit padding', () => {
    render(<LcdCounter value={-5} label="Test counter" />);
    expect(screen.getByLabelText('Test counter')).toHaveTextContent('-05');
  });

  it('clamps display at 999 for values above it', () => {
    render(<LcdCounter value={1500} label="Test counter" />);
    expect(screen.getByLabelText('Test counter')).toHaveTextContent('999');
  });

  it('clamps display at -99 for values below it', () => {
    render(<LcdCounter value={-150} label="Test counter" />);
    expect(screen.getByLabelText('Test counter')).toHaveTextContent('-99');
  });

  it('has an aria-label from the label prop and is not a live region', () => {
    render(<LcdCounter value={10} label="Mines remaining" />);
    const counter = screen.getByLabelText('Mines remaining');
    expect(counter).toHaveAttribute('aria-label', 'Mines remaining');
    expect(counter).not.toHaveAttribute('aria-live');
  });
});
