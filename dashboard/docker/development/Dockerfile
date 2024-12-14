# syntax=docker.io/docker/dockerfile:1

# === Base image ===
FROM oven/bun:1 AS base
WORKDIR /app

# === Install dependencies ===
FROM base AS install
RUN mkdir -p /temp/development
COPY package.json bun.lockb /temp/development/
RUN cd /temp/development && bun install --frozen-lockfile

# === Run the app ===
FROM base AS dev

# Copy configuration files
COPY next.config.js postcss.config.js tailwind.config.ts tsconfig.json next-env.d.ts /app/

# Copy the installed dependencies
COPY --from=install /temp/development/node_modules /app/node_modules

# Copy the package.json files
COPY --from=install /temp/development/package.json /app/package.json

RUN chown -R bun:bun /app
USER bun
EXPOSE 3000/tcp
VOLUME ["./src", "./public"]
CMD ["bun", "run", "dev"]