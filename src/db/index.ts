import { drizzle } from 'drizzle-orm/node-postgres';
import fs from 'fs';
import path from 'path';
import pg from 'pg';
import { env } from '@/config/env.js';

import * as schema from './schema';
import * as relation from './relations';

const sslEnabled = process.env.DB_SSL_ENABLED === 'true' || false;
const sslConfig = sslEnabled
  ? {
      ssl: {
        rejectUnauthorized: false,
        ca: fs.readFileSync(
          process.env.DB_CERT_PATH || path.join(__dirname, '/root.crt')
        ),
      },
    }
  : {};

export const dbConfig = {
  development: {
    host: env.DB_HOST,
    database: env.DB_DATABASE,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    port: parseInt(env.DB_PORT),
    min: 2,
    max: 10,
  },

  test: {
    host: env.DB_HOST,
    database: process.env.TEST_DB_DATABASE || 'andex_test',
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    port: parseInt(env.DB_PORT),
  },

  production: {
    host: env.DB_HOST,
    database: env.DB_DATABASE,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    port: parseInt(env.DB_PORT),
    min: 1,
    ...sslConfig,
  },
};

const serverEnv = (process.env.NODE_ENV || 'development') as
  | 'development'
  | 'test'
  | 'production';

export const pool = new pg.Pool(dbConfig[serverEnv]);

const dbSchema = {
  ...schema,
  ...relation,
} as const;

export const drizzleDb = drizzle(pool, {
  schema: dbSchema,
});

export const migrationClient = new pg.Client(dbConfig[serverEnv]);
