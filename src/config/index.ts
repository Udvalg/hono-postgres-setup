import { env } from './env';

export default {
  corsOrigin: env.CORS_ORIGIN || 'http://localhost:3000,http://localhost:3001',
  cookieSubdomain: env.COOKIE_SUBDOMAIN || 'localhost',
  cookieSameSite: (env.COOKIE_SAME_SITE || 'lax') as
    | 'Strict'
    | 'Lax'
    | 'None'
    | 'strict'
    | 'lax'
    | 'none',
  logLevel: env.LOG_LEVEL || 'debug',
};
