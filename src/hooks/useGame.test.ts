import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useGame } from './useGame';
import { BEGINNER, EXPERT } from '../game/difficulty';

describe('useGame', () => {
  it('initial state is createGame(BEGINNER)', () => {
    const { result } = renderHook(() => useGame(BEGINNER));

    expect(result.current.state.status).toBe('ready');
    expect(result.current.state.cells).toHaveLength(81);
    expect(result.current.state.difficulty).toEqual(BEGINNER);
  });

  it('reveal(index) updates state via the reducer', () => {
    const { result } = renderHook(() => useGame(BEGINNER));

    act(() => {
      result.current.reveal(0);
    });

    expect(result.current.state.status).not.toBe('ready');
    expect(result.current.state.minesPlaced).toBe(true);
  });

  it('flag(index) toggles a flag', () => {
    const { result } = renderHook(() => useGame(BEGINNER));

    act(() => {
      result.current.flag(0);
    });

    expect(result.current.state.cells[0]?.state).toBe('flagged');
  });

  it('chord(index) is a no-op', () => {
    const { result } = renderHook(() => useGame(BEGINNER));

    act(() => {
      result.current.reveal(40);
    });

    const stateBefore = result.current.state;
    act(() => {
      result.current.chord(0);
    });

    expect(result.current.state).toEqual(stateBefore);
  });

  it('newGame() resets to a fresh ready state', () => {
    const { result } = renderHook(() => useGame(BEGINNER));

    act(() => {
      result.current.reveal(0);
    });

    expect(result.current.state.status).not.toBe('ready');

    act(() => {
      result.current.newGame();
    });

    expect(result.current.state.status).toBe('ready');
    expect(result.current.state.cells.every((c) => c.state === 'covered')).toBe(true);
  });

  it('setDifficulty(d) regenerates the board at the new size', () => {
    const { result } = renderHook(() => useGame(BEGINNER));

    expect(result.current.state.cells).toHaveLength(81);
    expect(result.current.state.difficulty.id).toBe('beginner');

    act(() => {
      result.current.setDifficulty(EXPERT);
    });

    expect(result.current.state.cells).toHaveLength(480);
    expect(result.current.state.difficulty.id).toBe('expert');
  });

  it('the five dispatcher functions are referentially stable across re-renders', () => {
    const { result, rerender } = renderHook(() => useGame(BEGINNER));

    const reveal1 = result.current.reveal;
    const flag1 = result.current.flag;
    const chord1 = result.current.chord;
    const newGame1 = result.current.newGame;
    const setDifficulty1 = result.current.setDifficulty;

    rerender();

    expect(result.current.reveal).toBe(reveal1);
    expect(result.current.flag).toBe(flag1);
    expect(result.current.chord).toBe(chord1);
    expect(result.current.newGame).toBe(newGame1);
    expect(result.current.setDifficulty).toBe(setDifficulty1);
  });
});
