import { useReducer, useCallback } from 'react';
import { createGame, reducer, Difficulty, GameState } from '../game';

interface UseGameReturn {
  state: GameState;
  reveal: (index: number) => void;
  flag: (index: number) => void;
  chord: (index: number) => void;
  newGame: () => void;
  setDifficulty: (d: Difficulty) => void;
}

export function useGame(initialDifficulty: Difficulty): UseGameReturn {
  const [state, dispatch] = useReducer(reducer, initialDifficulty, createGame);

  const reveal = useCallback((index: number) => {
    dispatch({ type: 'reveal', index });
  }, []);

  const flag = useCallback((index: number) => {
    dispatch({ type: 'flag', index });
  }, []);

  const chord = useCallback((index: number) => {
    dispatch({ type: 'chord', index });
  }, []);

  const newGame = useCallback(() => {
    dispatch({ type: 'newGame' });
  }, []);

  const setDifficulty = useCallback((difficulty: Difficulty) => {
    dispatch({ type: 'setDifficulty', difficulty });
  }, []);

  return { state, reveal, flag, chord, newGame, setDifficulty };
}
