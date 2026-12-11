import { describe, expect, it } from 'vitest';
import { WordDictionary } from '../src/dictionary/wordList.js';

describe('WordDictionary', () => {
  it('loads the bundled English dictionary with over 100k words', () => {
    const dict = new WordDictionary();
    expect(dict.size).toBeGreaterThan(100_000);
    expect(dict.has('tiger')).toBe(true);
    expect(dict.has('  RABBIT ')).toBe(true);
    expect(dict.has('notarealwordxyz')).toBe(false);
    expect(dict.has('a')).toBe(false);
  });
});
