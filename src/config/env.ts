import 'dotenv/config';
import { z } from 'zod';

console.log('Loading environment variables...');

const serverSchema = z.object({
  // Node
  NODE_ENV: z.string(),
  // Database
  DB_USER: z.string(),
  DB_PASSWORD: z.string(),
  DB_HOST: z.string(),
  DB_PORT: z.string(),
  DB_DATABASE: z.string(),

  // server setup
  PORT: z.string(),
  CORS_ORIGIN: z.string(),
  API_CORS_ORIGIN: z.string(),
  COOKIE_SUBDOMAIN: z.string(),
  COOKIE_SAME_SITE: z.string(),
  REDIS_URI: z.string(),
  LOG_LEVEL: z.string().optional(),

  // Supabase (optional for backwards compatibility)
  SUPABASE_URL: z.string().optional(),
  SUPABASE_SERVICE_ROLE: z.string().optional(),
  SENTRY_DSN: z.string().optional(),
});

const _serverEnv = serverSchema.safeParse(process.env);

if (!_serverEnv.success) {
  console.error('Invalid environment variables:\n');
  _serverEnv.error.issues.forEach((issue) => {
    console.error(issue);
  });
  throw new Error('Invalid environment variables');
}

const {
  NODE_ENV,
  SUPABASE_SERVICE_ROLE,
  SUPABASE_URL,
  SENTRY_DSN,
  DB_USER,
  DB_PASSWORD,
  DB_HOST,
  DB_PORT,
  DB_DATABASE,
  PORT,
  CORS_ORIGIN,
  API_CORS_ORIGIN,
  COOKIE_SUBDOMAIN,
  COOKIE_SAME_SITE,
  REDIS_URI,
  LOG_LEVEL,
} = _serverEnv.data;

export const env = {
  NODE_ENV,
  SUPABASE_SERVICE_ROLE,
  SUPABASE_URL,
  SENTRY_DSN,
  DB_USER,
  DB_PASSWORD,
  DB_HOST,
  DB_PORT,
  DB_DATABASE,
  PORT,
  CORS_ORIGIN,
  API_CORS_ORIGIN,
  COOKIE_SUBDOMAIN,
  COOKIE_SAME_SITE,
  REDIS_URI,
  LOG_LEVEL,
};

console.log('Environment variables loaded');
