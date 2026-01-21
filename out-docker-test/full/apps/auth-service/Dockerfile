FROM oven/bun:1 AS base

WORKDIR /app

# Copy workspace metadata first for better cache
COPY package.json bun.lock ./
COPY packages ./packages
COPY apps ./apps

RUN bun install --frozen-lockfile

WORKDIR /app/apps/auth-service

EXPOSE 9000

CMD ["bun", "run", "src/index.ts"]
