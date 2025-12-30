import config from '@/config';
import { drizzleDb } from '@/db';
import * as schema from '@/db/schema';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { randomUUID } from 'crypto';
import redis from './redis';

const env = (process.env.NODE_ENV || 'development') as
  | 'development'
  | 'test'
  | 'production';

const rateLimitExpiresWindow = process.env.RATE_LIMIT_EXPIRE_WINDOW || 10;
const rateLimitMaxRequestPerWindow = process.env.RATE_LIMIT_MAX_REQUEST || 100;

export const auth = betterAuth({
  database: drizzleAdapter(drizzleDb, {
    provider: 'pg',
    schema,
  }),
  // generateUserId: () => randomUUID(),
  user: {
    modelName: 'users',
    fields: {
      id: 'id',
      email: 'email',
      name: 'name',
      emailVerified: 'emailVerified',
      image: 'image',
      createdAt: 'createdAt',
      updatedAt: 'updatedAt',
    },
  },
  secondaryStorage: {
    get: async (key) => {
      const value = await redis.get(key);
      return value ? value : null;
    },
    set: async (key, value, ttl) => {
      if (ttl) await redis.set(key, value, 'EX', ttl);
      else await redis.set(key, value);
    },
    delete: async (key) => {
      await redis.del(key);
    },
  },
  emailAndPassword: {
    enabled: true,
  },
  advanced: {
    database: {
      generateId: 'uuid',
    },
    defaultCookieAttributes: {
      secure: env === 'production',
      httpOnly: true,
      sameSite: config.cookieSameSite,
    },
    crossSubDomainCookies: {
      enabled: true,
      domain: config.cookieSubdomain,
    },
  },
  rateLimit: {
    window: Number(rateLimitExpiresWindow), // time window in seconds
    max: Number(rateLimitMaxRequestPerWindow), // max requests in the window
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day (every 1 day the session expiration is updated)
  },
  logger: {
    disabled: false,
  },
});
