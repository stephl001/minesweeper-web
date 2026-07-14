import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DifficultySelector from './DifficultySelector';
import { EXPERT } from '../game/difficulty';

describe('DifficultySelector', () => {
  it('renders three radio controls labeled Beginner, Intermediate, Expert', () => {
    const onSelect = vi.fn();
    render(<DifficultySelector current="beginner" onSelect={onSelect} />);

    expect(screen.getByRole('radio', { name: 'Beginner' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Intermediate' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Expert' })).toBeInTheDocument();
  });

  it('the current difficulty control is checked', () => {
    const onSelect = vi.fn();
    render(<DifficultySelector current="expert" onSelect={onSelect} />);

    const expertRadio = screen.getByRole('radio', { name: 'Expert' }) as HTMLInputElement;
    const beginnerRadio = screen.getByRole('radio', { name: 'Beginner' }) as HTMLInputElement;
    const intermediateRadio = screen.getByRole('radio', {
      name: 'Intermediate',
    }) as HTMLInputElement;

    expect(expertRadio.checked).toBe(true);
    expect(beginnerRadio.checked).toBe(false);
    expect(intermediateRadio.checked).toBe(false);
  });

  it('selecting a different difficulty calls onSelect with that Difficulty object', async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<DifficultySelector current="beginner" onSelect={onSelect} />);

    const expertRadio = screen.getByRole('radio', { name: 'Expert' });
    await user.click(expertRadio);

    expect(onSelect).toHaveBeenCalledOnce();
    expect(onSelect).toHaveBeenCalledWith(EXPERT);
  });

  it('the group has role="radiogroup" with an accessible name "Difficulty"', () => {
    const onSelect = vi.fn();
    render(<DifficultySelector current="beginner" onSelect={onSelect} />);

    const group = screen.getByRole('radiogroup', { name: 'Difficulty' });
    expect(group).toBeInTheDocument();
  });
});
