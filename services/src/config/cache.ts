import { Redis } from 'ioredis';
import { env } from './env.js';
import { logger } from './logger.js';

type CacheEntry<T> = { data: T; exp: number };

const memoryCache = new Map<string, CacheEntry<unknown>>();
const DEFAULT_TTL_MS = 60_000;

type RedisClient = InstanceType<typeof Redis>;
let redisClient: RedisClient | null = null;

function getRedis(): RedisClient | null {
  if (!env.redisUrl) return null;
  if (!redisClient) {
    try {
      redisClient = new Redis(env.redisUrl, {
        maxRetriesPerRequest: 2,
        lazyConnect: true,
      });
      redisClient.on('error', (e: unknown) => logger.warn({ err: e }, 'Redis error'));
    } catch (e) {
      logger.warn({ err: e }, 'Redis indisponível, usando memória');
      return null;
    }
  }
  return redisClient;
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  const r = getRedis();
  if (r) {
    try {
      await r.connect();
      const v = await r.get(key);
      return v ? (JSON.parse(v) as T) : null;
    } catch {
      return null;
    }
  }

  const entry = memoryCache.get(key) as CacheEntry<T> | undefined;
  if (!entry) return null;
  if (entry.exp < Date.now()) {
    memoryCache.delete(key);
    return null;
  }
  return entry.data;
}

export async function cacheSet<T>(
  key: string,
  data: T,
  ttlMs: number = DEFAULT_TTL_MS
): Promise<void> {
  const r = getRedis();
  if (r) {
    try {
      await r.connect();
      await r.set(key, JSON.stringify(data), 'PX', ttlMs);
      return;
    } catch (e) {
      logger.debug({ err: e }, 'cacheSet redis → memória');
    }
  }
  memoryCache.set(key, { data, exp: Date.now() + ttlMs });
}

