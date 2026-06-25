import type { CacheOptions, CacheEntry, EntityCacheKey, WorkerEnv } from '@svelteshop/schema';

/**
 * 3-tier caching for Cloudflare Workers:
 *   Tier 1: Cloudflare KV (shared, persistent, slowest of the 3)
 *   Tier 2: In-memory Map (fast, per-isolate, ephemeral)
 *   Tier 3: D1 database (source of truth)
 *
 * The middleware checks KV → memory → D1 with configurable TTL per entity type.
 */

const DEFAULT_TTL = 300; // 5 minutes
const MEMORY_CACHE_LIMIT = 1000; // Max entries in memory cache

// Entity-specific default TTLs (in seconds)
const ENTITY_TTL: Partial<Record<EntityCacheKey, number>> = {
  product: 600, // 10 min
  category: 900, // 15 min
  setting: 1800, // 30 min
  coupon: 300,
  page: 600,
  blog: 600,
  service: 600,
  media: 3600, // 1 hour
};

// In-memory cache (per-isolate, fast)
export class MemoryCache {
  private cache = new Map<string, CacheEntry<unknown>>();
  private keys = new Map<string, Set<string>>(); // tag -> keys

  get<T>(key: string): T | undefined {
    const entry = this.cache.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return undefined;
    }
    return entry.data as T;
  }

  set<T>(key: string, data: T, ttl: number, tags: string[] = []): void {
    // Evict oldest if over limit
    if (this.cache.size >= MEMORY_CACHE_LIMIT) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) this.cache.delete(oldestKey);
    }

    this.cache.set(key, {
      data,
      expiresAt: Date.now() + ttl * 1000,
      tags,
    });

    // Index by tags
    for (const tag of tags) {
      if (!this.keys.has(tag)) {
        this.keys.set(tag, new Set());
      }
      this.keys.get(tag)!.add(key);
    }
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  invalidateByTag(tag: string): void {
    const keys = this.keys.get(tag);
    if (!keys) return;
    for (const key of keys) {
      this.cache.delete(key);
    }
    this.keys.delete(tag);
  }

  clear(): void {
    this.cache.clear();
    this.keys.clear();
  }
}

/**
 * Cache middleware factory.
 * Provides wrapped D1 operations that automatically use 3-tier caching.
 */
export function createCacheMiddleware(env: WorkerEnv) {
  const kv = env.KV_CACHE;
  const memory = new MemoryCache();

  function getEntityTTL(entityType: EntityCacheKey): number {
    const envVar = env[`CACHE_TTL_${entityType.toUpperCase()}` as keyof WorkerEnv];
    if (envVar && typeof envVar === 'string') {
      return parseInt(envVar, 10);
    }
    return ENTITY_TTL[entityType] ?? DEFAULT_TTL;
  }

  /**
   * Get cached data from the 3-tier system.
   * Checks: memory → KV → falls through to caller
   */
  async function getCached<T>(
    cacheKey: string,
    entityType: EntityCacheKey,
    options?: CacheOptions,
  ): Promise<T | null> {
    if (options?.bypass) return null;

    const ttl = options?.ttl ?? getEntityTTL(entityType);

    // Tier 1: In-memory cache
    const memResult = memory.get<T>(cacheKey);
    if (memResult !== undefined) {
      return memResult;
    }

    // Tier 2: KV cache
    try {
      const kvResult = await kv.get<CacheEntry<T>>(cacheKey, 'json');
      if (kvResult && Date.now() < kvResult.expiresAt) {
        // Populate memory cache
        memory.set(cacheKey, kvResult.data, ttl, kvResult.tags);
        return kvResult.data;
      }
    } catch {
      // KV miss or error — fall through
    }

    return null;
  }

  /**
   * Set cached data in both memory and KV.
   */
  async function setCached<T>(
    cacheKey: string,
    data: T,
    entityType: EntityCacheKey,
    options?: CacheOptions,
  ): Promise<void> {
    const ttl = options?.ttl ?? getEntityTTL(entityType);
    const tags = options?.tags ?? [entityType];

    // Set in memory
    memory.set(cacheKey, data, ttl, tags);

    // Set in KV
    const entry: CacheEntry<T> = {
      data,
      expiresAt: Date.now() + ttl * 1000,
      tags,
    };

    try {
      await kv.put(cacheKey, JSON.stringify(entry), {
        expirationTtl: ttl,
      });
    } catch {
      // KV write failure is non-fatal
    }
  }

  /**
   * Invalidate cache by tag (entity type or specific tag).
   */
  async function invalidateCache(tag: string): Promise<void> {
    // Invalidate memory
    memory.invalidateByTag(tag);

    // KV doesn't support tag-based invalidation natively.
    // In production, we'd use a KV list + delete approach.
    // For now, we set a version key that can be checked.
    try {
      const version = Date.now().toString();
      await kv.put(`cache:version:${tag}`, version, { expirationTtl: 3600 });
    } catch {
      // Non-fatal
    }
  }

  /**
   * Delete a specific cache key.
   */
  async function deleteCached(key: string): Promise<void> {
    memory.delete(key);
    try {
      await kv.delete(key);
    } catch {
      // Non-fatal
    }
  }

  /**
   * Clear all cached data.
   */
  async function clearAll(): Promise<void> {
    memory.clear();
    // KV clear is not possible via API — we use version-based invalidation
    try {
      await kv.put('cache:version:global', Date.now().toString(), { expirationTtl: 3600 });
    } catch {
      // Non-fatal
    }
  }

  /**
   * Wrapper for D1 queries that includes caching.
   * Returns cached result if available, otherwise runs the query and caches.
   */
  async function queryWithCache<T>(
    cacheKey: string,
    query: () => Promise<T[]>,
    entityType: EntityCacheKey,
    options?: CacheOptions,
  ): Promise<T[]> {
    const cached = await getCached<T[]>(cacheKey, entityType, options);
    if (cached !== null) return cached;

    const results = await query();
    await setCached(cacheKey, results, entityType, options);
    return results;
  }

  /**
   * Wrapper for D1 single-row queries with caching.
   */
  async function queryOneWithCache<T>(
    cacheKey: string,
    query: () => Promise<T | undefined>,
    entityType: EntityCacheKey,
    options?: CacheOptions,
  ): Promise<T | undefined> {
    const cached = await getCached<T>(cacheKey, entityType, options);
    if (cached !== null) return cached;

    const result = await query();
    if (result) {
      await setCached(cacheKey, result, entityType, options);
    }
    return result;
  }

  return {
    getCached,
    setCached,
    invalidateCache,
    deleteCached,
    clearAll,
    queryWithCache,
    queryOneWithCache,
    memory,
  } as const;
}

export interface CacheMiddleware {
  getCached: <T>(cacheKey: string, entityType: EntityCacheKey, options?: CacheOptions) => Promise<T | null>;
  setCached: <T>(cacheKey: string, data: T, entityType: EntityCacheKey, options?: CacheOptions) => Promise<void>;
  invalidateCache: (tag: string) => Promise<void>;
  deleteCached: (key: string) => Promise<void>;
  clearAll: () => Promise<void>;
  queryWithCache: <T>(cacheKey: string, query: () => Promise<T[]>, entityType: EntityCacheKey, options?: CacheOptions) => Promise<T[]>;
  queryOneWithCache: <T>(cacheKey: string, query: () => Promise<T | undefined>, entityType: EntityCacheKey, options?: CacheOptions) => Promise<T | undefined>;
  memory: MemoryCache;
}