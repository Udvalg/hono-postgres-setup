import type { Config } from 'drizzle-kit';

const DB_PORT = process.env.DB_PORT || '5432';
const sslEnabled = process.env.DB_SSL_ENABLED === 'true' || false;
// const sslConfig: {
//   ssl?: ConnectionOptions;
// } = sslEnabled
//   ? {
//       ssl: {
//         rejectUnauthorized: false,
//         // eslint-disable-next-line no-undef
//         ca: fs.readFileSync(
//           process.env.DB_CERT_PATH || path.join(__dirname, '/root.crt')
//         ),
//       },
//     }
//   : {};

const dbConfig: {
  [key: string]: {
    host: string;
    port?: number;
    user?: string;
    password?: string;
    database: string;
    ssl?: boolean;
  };
} = {
  development: {
    host: process.env.DB_HOST || '',
    database: process.env.DB_DATABASE || '',
    user: process.env.DB_USER || '',
    password: process.env.DB_PASSWORD || '',
    port: parseInt(DB_PORT),
    ssl: sslEnabled,
  },
  test: {
    host: process.env.TEST_DB_HOST || '',
    database: process.env.TEST_DB_DATABASE || 'api_test',
    user: process.env.TEST_DB_USER || '',
    password: process.env.TEST_DB_PASSWORD,
    port: parseInt(process.env.TEST_DB_PORT || '5432'),
    ssl: sslEnabled,
  },
  production: {
    host: process.env.DB_HOST || '',
    database: process.env.DB_DATABASE || '',
    user: process.env.DB_USER || '',
    password: process.env.DB_PASSWORD || '',
    port: parseInt(DB_PORT),
    ssl: sslEnabled,
    // ...sslConfig,
  },
};

const env = process.env.NODE_ENV || 'development';
const currentDbConfig = dbConfig[env];

export default {
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
  dbCredentials: currentDbConfig,
} satisfies Config;
