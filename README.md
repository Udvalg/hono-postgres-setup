@ Hono Postgres setup

## Built With

- [Node.js](https://nodejs.org/)
- [Hono](https://hono.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [pnpm](https://pnpm.io/)
- [Drizzle ORM](https://orm.drizzle.team/)
- [PostgreSQL](https://www.postgresql.org/)
- [Redis](https://redis.io/)
- [Docker](https://www.docker.com/)
- [Zod](https://zod.dev/)
- [Vitest](https://vitest.dev/)
- [Biome](https://biomejs.dev/)
- [Sentry](https://sentry.io/)

## Getting Started

### Installation

1.  Run `pnpm install`
2.  After install all packages, copy the `.env.example` file and rename it to `.env`. Fill in the necessary environment variables.

### Sentry

Create a project in Sentry and put your envs into `.env`:

- SENTRY_DSN

## Database Setup

Add you db schema to db/schema.js then:

- `pnpm db:generate`
- `pnpm db:migrate`

## Docker

To run the application with Docker for local development, you can use the provided `docker-compose.local.yml` file.

Run `docker compose up -d` to start the services.

The API will be available at `http://localhost:4040`. You can forward ports.

## Better Auth

Run `npx @better-auth/cli secret` to generate a secret for Better Auth.

## Testing

To run the tests, use the test script in the package.json file:

`pnpm test` or `vitest run`
