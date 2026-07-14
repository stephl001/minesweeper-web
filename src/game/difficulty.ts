import { Difficulty } from './types';

export const BEGINNER: Difficulty = {
  id: 'beginner',
  label: 'Beginner',
  width: 9,
  height: 9,
  mines: 10,
};

export const INTERMEDIATE: Difficulty = {
  id: 'intermediate',
  label: 'Intermediate',
  width: 16,
  height: 16,
  mines: 40,
};

export const EXPERT: Difficulty = {
  id: 'expert',
  label: 'Expert',
  width: 30,
  height: 16,
  mines: 99,
};

export const DIFFICULTIES: readonly Difficulty[] = [BEGINNER, INTERMEDIATE, EXPERT];

export function getDifficultyById(id: Difficulty['id']): Difficulty | undefined {
  return DIFFICULTIES.find((d) => d.id === id);
}
