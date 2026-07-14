import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

describe('tokens.css', () => {
  it('--focus-outline is not equal to any of --num-1 through --num-8', () => {
    const tokensPath = resolve(__dirname, 'tokens.css');
    const content = readFileSync(tokensPath, 'utf8');

    // Extract --focus-outline value
    const focusOutlineMatch = content.match(/--focus-outline\s*:\s*([^;]+);/);
    expect(focusOutlineMatch).toBeTruthy();
    const focusOutlineValue = focusOutlineMatch?.[1]?.trim() || '';

    // Extract --num-1 through --num-8 values
    const numberColors: Record<number, string> = {};
    for (let i = 1; i <= 8; i++) {
      const regex = new RegExp(`--num-${i}\\s*:\\s*([^;]+);`);
      const match = content.match(regex);
      if (match && match[1]) {
        numberColors[i] = match[1].trim();
      }
    }

    // Assert that focus-outline is not equal to any number color
    const numberColorValues = Object.values(numberColors);
    expect(numberColorValues).toHaveLength(8);
    expect(numberColorValues).not.toContain(focusOutlineValue);
  });
});
