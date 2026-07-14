import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import StatusLine from './StatusLine';

describe('StatusLine', () => {
  it('renders the given text', () => {
    render(<StatusLine text="In progress." />);
    expect(screen.getByText('In progress.')).toBeInTheDocument();
  });

  it('is a polite live region', () => {
    render(<StatusLine text="Status message" />);
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-live', 'polite');
  });
});
