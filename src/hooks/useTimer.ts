import { useEffect, useState } from 'react';
import { GameStatus } from '../game';

interface UseTimerReturn {
  elapsed: number;
}

export function useTimer(status: GameStatus): UseTimerReturn {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (status === 'ready') {
      setElapsed(0);
      return;
    }

    if (status !== 'playing') {
      return;
    }

    const interval = setInterval(() => {
      setElapsed((prev) => Math.min(prev + 1, 999));
    }, 1000);

    return () => clearInterval(interval);
  }, [status]);

  return { elapsed };
}
