import Redis from "ioredis";
import { env } from "./env";
import { logger } from "../lib/logger";

// In-memory fallback store for when Redis is not configured
class InMemoryStore {
  private store = new Map<string, { value: string; expiry?: number }>();

  async get(key: string): Promise<string | null> {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expiry && Date.now() > entry.expiry) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  async set(key: string, value: string, ex?: string, ttl?: number): Promise<void> {
    const expiry = ttl ? Date.now() + ttl * 1000 : undefined;
    this.store.set(key, { value, expiry });
  }

  async setex(key: string, ttl: number, value: string): Promise<void> {
    const expiry = Date.now() + ttl * 1000;
    this.store.set(key, { value, expiry });
  }

  async del(key: string): Promise<void> {
    this.store.delete(key);
  }

  async exists(key: string): Promise<number> {
    return this.store.has(key) ? 1 : 0;
  }
}

let redisClient: Redis | InMemoryStore;

if (env.REDIS_URL) {
  const client = new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: 3,
    lazyConnect: true,
  });

  client.on("connect", () => logger.info("✅ Redis connected"));
  client.on("error", (err) => logger.warn({ err }, "Redis error — continuing"));

  redisClient = client;
} else {
  logger.warn("REDIS_URL not set — using in-memory store (not suitable for production)");
  redisClient = new InMemoryStore();
}

export { redisClient };

// For rate-limit-redis compatibility
export function getRedisClient(): Redis | null {
  return redisClient instanceof Redis ? redisClient : null;
}
