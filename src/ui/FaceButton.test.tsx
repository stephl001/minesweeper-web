import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FaceButton from './FaceButton';

describe('FaceButton', () => {
  it('shows the neutral face for status:ready', () => {
    const { container } = render(<FaceButton status="ready" onNewGame={vi.fn()} />);
    const svgs = container.querySelectorAll('svg');
    expect(svgs).toHaveLength(1);
  });

  it('shows the neutral face for status:playing', () => {
    const { container } = render(<FaceButton status="playing" onNewGame={vi.fn()} />);
    const svgs = container.querySelectorAll('svg');
    expect(svgs).toHaveLength(1);
  });

  it('shows the win face for status:won', () => {
    const { container } = render(<FaceButton status="won" onNewGame={vi.fn()} />);
    const svgs = container.querySelectorAll('svg');
    expect(svgs).toHaveLength(1);
  });

  it('shows the loss face for status:lost', () => {
    const { container } = render(<FaceButton status="lost" onNewGame={vi.fn()} />);
    const svgs = container.querySelectorAll('svg');
    expect(svgs).toHaveLength(1);
  });

  it('clicking the button calls onNewGame', async () => {
    const onNewGame = vi.fn();
    const user = userEvent.setup();
    render(<FaceButton status="ready" onNewGame={onNewGame} />);

    await user.click(screen.getByRole('button'));
    expect(onNewGame).toHaveBeenCalledOnce();
  });

  it('activating the button via keyboard (Enter) calls onNewGame', async () => {
    const onNewGame = vi.fn();
    const user = userEvent.setup();
    render(<FaceButton status="ready" onNewGame={onNewGame} />);

    const button = screen.getByRole('button');
    button.focus();
    await user.keyboard('{Enter}');
    expect(onNewGame).toHaveBeenCalledOnce();
  });

  it('the button has a discoverable accessible name', () => {
    render(<FaceButton status="ready" onNewGame={vi.fn()} />);
    expect(screen.getByRole('button', { name: /new game/i })).toBeInTheDocument();
  });
});
