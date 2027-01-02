import { LRUCache } from 'lru-cache';

interface FreeDictResponse {
  entries?: Array<{
    senses?: Array<{
      definition?: unknown;
    }>;
  }>;
}

interface OldDictEntry {
  meanings?: Array<{
    definitions?: Array<{
      definition?: unknown;
    }>;
  }>;
}

function extractFromFreeDict(data: FreeDictResponse): string {
  if (!Array.isArray(data?.entries)) return '';
  for (const entry of data.entries) {
    if (!Array.isArray(entry.senses)) continue;
    for (const sense of entry.senses) {
      if (typeof sense.definition === 'string' && sense.definition.trim()) {
        return sense.definition.trim();
      }
    }
  }
  return '';
}

function extractFromOldDict(data: unknown): string {
  if (!Array.isArray(data)) return '';
  for (const entry of data as OldDictEntry[]) {
    if (!Array.isArray(entry.meanings)) continue;
    for (const meaning of entry.meanings) {
      if (!Array.isArray(meaning.definitions)) continue;
      for (const def of meaning.definitions) {
        if (typeof def.definition === 'string' && def.definition.trim()) {
          return def.definition.trim();
        }
      }
    }
  }
  return '';
}

export class DefinitionService {
  private readonly cache = new LRUCache<string, string>({
    max: 2000,
    ttl: 1000 * 60 * 60 * 24,
  });
  private readonly inFlight = new Map<string, Promise<string>>();
  private freeDictRateLimitedUntil = 0;

  getCached(word: string): string | undefined {
    return this.cache.get(word.toLowerCase());
  }

  async fetchDefinition(rawWord: string): Promise<string> {
    const word = rawWord.trim().toLowerCase();
    const cached = this.cache.get(word);
    if (cached !== undefined) return cached;

    const pending = this.inFlight.get(word);
    if (pending) return pending;

    const task = this.lookupRemote(word).finally(() => {
      this.inFlight.delete(word);
    });
    this.inFlight.set(word, task);
    return task;
  }

  private async lookupRemote(word: string): Promise<string> {
    if (Date.now() >= this.freeDictRateLimitedUntil) {
      const primary = await this.queryFreeDict(word);
      if (primary !== null) {
        if (primary) this.cache.set(word, primary);
        return primary;
      }
    }

    const fallback = await this.queryOldDict(word);
    if (fallback) {
      this.cache.set(word, fallback);
    }
    return fallback;
  }

  private async queryFreeDict(word: string): Promise<string | null> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    try {
      const res = await fetch(
        `https://freedictionaryapi.com/api/v1/entries/en/${encodeURIComponent(word)}`,
        {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        },
      );
      if (res.status === 429) {
        this.freeDictRateLimitedUntil = Date.now() + 5 * 60 * 1000;
        return null;
      }
      if (!res.ok) return null;
      const data = (await res.json()) as FreeDictResponse;
      return extractFromFreeDict(data);
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  private async queryOldDict(word: string): Promise<string> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    try {
      const res = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`,
        { signal: controller.signal },
      );
      if (!res.ok) return '';
      const data = await res.json();
      return extractFromOldDict(data);
    } catch {
      return '';
    } finally {
      clearTimeout(timer);
    }
  }
}
