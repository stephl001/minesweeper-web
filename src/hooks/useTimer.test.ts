import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { GameStatus } from '../game';
import { useTimer } from './useTimer';

describe('useTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('starts at 0 for status:ready', () => {
    const { result } = renderHook(() => useTimer('ready'));
    expect(result.current.elapsed).toBe(0);
  });

  it('does not increment while status stays ready', () => {
    const { result } = renderHook(() => useTimer('ready'));
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(result.current.elapsed).toBe(0);
  });

  it('increments once per second once status becomes playing', () => {
    const { result, rerender } = renderHook(
      ({ status }: { status: GameStatus }) => useTimer(status),
      {
        initialProps: { status: 'ready' as GameStatus },
      }
    );

    rerender({ status: 'playing' as GameStatus });
    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(result.current.elapsed).toBe(3);
  });

  it('stops incrementing when status becomes won', () => {
    const { result, rerender } = renderHook(
      ({ status }: { status: GameStatus }) => useTimer(status),
      {
        initialProps: { status: 'ready' as GameStatus },
      }
    );

    rerender({ status: 'playing' as GameStatus });
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    const beforeWon = result.current.elapsed;

    rerender({ status: 'won' as GameStatus });
    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(result.current.elapsed).toBe(beforeWon);
  });

  it('stops incrementing when status becomes lost', () => {
    const { result, rerender } = renderHook(
      ({ status }: { status: GameStatus }) => useTimer(status),
      {
        initialProps: { status: 'ready' as GameStatus },
      }
    );

    rerender({ status: 'playing' as GameStatus });
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    const beforeLost = result.current.elapsed;

    rerender({ status: 'lost' as GameStatus });
    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(result.current.elapsed).toBe(beforeLost);
  });

  it('resets to 0 when status returns to ready', () => {
    const { result, rerender } = renderHook(
      ({ status }: { status: GameStatus }) => useTimer(status),
      {
        initialProps: { status: 'ready' as GameStatus },
      }
    );

    rerender({ status: 'playing' as GameStatus });
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(result.current.elapsed).toBeGreaterThan(0);

    rerender({ status: 'ready' as GameStatus });
    expect(result.current.elapsed).toBe(0);
  });

  it('caps displayed elapsed at 999', () => {
    const { result, rerender } = renderHook(
      ({ status }: { status: GameStatus }) => useTimer(status),
      {
        initialProps: { status: 'ready' as GameStatus },
      }
    );

    rerender({ status: 'playing' as GameStatus });
    act(() => {
      vi.advanceTimersByTime(1_005_000);
    });

    expect(result.current.elapsed).toBe(999);
  });

  it('clears its interval on unmount', () => {
    const clearIntervalSpy = vi.spyOn(global, 'clearInterval');
    const { unmount } = renderHook(() => useTimer('playing'));

    unmount();

    expect(clearIntervalSpy).toHaveBeenCalled();
    clearIntervalSpy.mockRestore();
  });
});
