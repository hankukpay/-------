/**
 * In-memory fallback cache for Google Sheets API failures
 * Stores the last successfully fetched data to provide resilience during outages
 */

interface CacheEntry<T> {
  data: T;
  fetchedAt: number;
}

const cache = new Map<string, CacheEntry<unknown>>();

/**
 * Store data in the last-known-good cache
 */
export function setLastKnownGood<T>(key: string, data: T): void {
  cache.set(key, {
    data,
    fetchedAt: Date.now(),
  });
}

/**
 * Retrieve data from the last-known-good cache
 * Returns null if no cached data exists
 */
export function getLastKnownGood<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) {
    return null;
  }
  return entry.data as T;
}

/**
 * Check if data exists in the last-known-good cache
 */
export function hasLastKnownGood(key: string): boolean {
  return cache.has(key);
}

/**
 * Get the timestamp when the cached data was fetched
 * Returns null if no cached data exists
 */
export function getLastKnownGoodTimestamp(key: string): number | null {
  const entry = cache.get(key);
  return entry?.fetchedAt ?? null;
}

/**
 * Cache keys for different data types
 */
export const CACHE_KEYS = {
  ALLOWLIST: "allowlist",
  INSTALLMENTS: "installments",
} as const;
