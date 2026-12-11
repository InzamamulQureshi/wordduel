import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

export class WordDictionary {
  private readonly words: Set<string>;

  constructor(initialWords?: Iterable<string>) {
    const source: Iterable<string> =
      initialWords ?? (require('an-array-of-english-words') as string[]);
    const set = new Set<string>();
    for (const raw of source) {
      const normalized = raw.trim().toLowerCase();
      // Minimum 2 letters prevents single-letter spam loops while preserving fast lookups.
      if (normalized.length >= 2 && /^[a-z]+$/.test(normalized)) {
        set.add(normalized);
      }
    }
    this.words = set;
  }

  has(word: string): boolean {
    return this.words.has(word.trim().toLowerCase());
  }

  get size(): number {
    return this.words.size;
  }
}
