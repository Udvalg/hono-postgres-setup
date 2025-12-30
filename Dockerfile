FROM node:22-alpine3.20 as base

WORKDIR /home/node/app

# Enable pnpm
RUN corepack enable

COPY package.json pnpm-lock.yaml ./
COPY tsconfig.json ./

RUN pnpm install --frozen-lockfile

# ----------------------------

FROM node:22-alpine3.20 as builder
WORKDIR /home/node/app

RUN corepack enable

COPY --from=base /home/node/app/node_modules ./node_modules
COPY . .

RUN pnpm run build

# ----------------------------

FROM node:22-alpine3.20 as production-deps
WORKDIR /home/node/app

RUN corepack enable

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --prod --frozen-lockfile

# ----------------------------

FROM node:22-alpine3.20 as production
WORKDIR /home/node/app

COPY --from=builder /home/node/app/dist ./dist
COPY --from=builder /home/node/app/drizzle ./drizzle
COPY --from=builder /home/node/app/.env .env
COPY --from=production-deps /home/node/app/node_modules ./node_modules
COPY package.json pnpm-lock.yaml ./

CMD ["node", "dist/index.js"]
