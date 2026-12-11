import { describe, expect, it } from 'vitest';
import {
  CreateRoomSchema,
  JoinRoomSchema,
  StartSoloSchema,
  isAlphabeticWord,
  normalizeWord,
  scoreWord,
} from '../src/index.js';

describe('scoring & normalization', () => {
  it('scores words by length tier accurately', () => {
    expect(scoreWord('cat')).toBe(1);
    expect(scoreWord('tree')).toBe(1);
    expect(scoreWord('tiger')).toBe(3); // (5-3) + 1
    expect(scoreWord('rabbit')).toBe(4); // (6-3) + 1
    expect(scoreWord('monster')).toBe(7); // (7-3) + 3
  });

  it('normalizes and validates alphabetic words', () => {
    expect(normalizeWord('  Tiger  ')).toBe('tiger');
    expect(isAlphabeticWord('tiger')).toBe(true);
    expect(isAlphabeticWord('two words')).toBe(false);
    expect(isAlphabeticWord('abc1')).toBe(false);
  });
});

describe('zod event schemas', () => {
  it('preserves turnSeconds=0 in CreateRoomSchema', () => {
    const parsed = CreateRoomSchema.parse({
      name: 'Alice',
      turnSeconds: 0,
      gameDuration: 0,
      mode: 'penalty',
    });
    expect(parsed.turnSeconds).toBe(0);
    expect(parsed.gameDuration).toBe(0);
  });

  it('defaults blank solo name to Player', () => {
    const parsed = StartSoloSchema.parse({ name: '   ', turnSeconds: 15, mode: 'elimination' });
    expect(parsed.name).toBe('Player');
  });

  it('uppercases join room codes', () => {
    const parsed = JoinRoomSchema.parse({ name: 'Bob', code: 'ab12z' });
    expect(parsed.code).toBe('AB12Z');
  });
});
