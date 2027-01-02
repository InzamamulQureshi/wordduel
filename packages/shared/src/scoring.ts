export const PENALTY_POINTS = 3;
export const MIN_CUSTOM_GAME_SECONDS = 30;
export const MAX_GAME_SECONDS = 3600;
export const ALLOWED_TURN_SECONDS = [0, 5, 10, 15, 20, 30] as const;

/**
 * Computes points for a valid word:
 * - 1-4 letters: 1 pt
 * - 5-6 letters: (length - 3) + 1 bonus
 * - 7+ letters: (length - 3) + 3 bonus
 */
export function scoreWord(word: string): number {
  const len = word.length;
  let pts = Math.max(0, len - 3);
  if (len >= 7) {
    pts += 3;
  } else if (len >= 5) {
    pts += 1;
  }
  return Math.max(1, pts);
}

/** Normalizes raw player word input. */
export function normalizeWord(raw: string): string {
  return raw.trim().toLowerCase();
}

/** Checks that a normalized word contains only ASCII lowercase letters a-z. */
export function isAlphabeticWord(word: string): boolean {
  return /^[a-z]+$/.test(word);
}

/** Sanitizes a player display name, collapsing repeated whitespace. */
export function sanitizePlayerName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}
