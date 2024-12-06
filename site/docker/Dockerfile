# use the official Bun image
# see all versions at https://hub.docker.com/r/oven/bun/tags
FROM oven/bun:1 AS base
WORKDIR /usr/src/app

# install dependencies into temp directory
# this will cache them and speed up future builds
FROM base AS dev-install
RUN mkdir -p /temp/dev
COPY package.json bun.lockb /temp/dev/
RUN cd /temp/dev && bun install --frozen-lockfile

FROM base AS dev-sync
COPY --from=dev-install /temp/dev/node_modules node_modules
COPY . .
RUN bunx @sveltejs/kit sync

# hot reloading development image
FROM base AS dev
COPY --from=dev-install /temp/dev/node_modules node_modules
COPY --from=dev-sync /usr/src/app/.svelte-kit .svelte-kit
COPY package.json svelte.config.js postcss.config.js tailwind.config.ts tsconfig.json vite.config.ts ./
USER bun
EXPOSE 3000/tcp
ENTRYPOINT [ "sleep", "infinity" ]
# VOLUME [ "/usr/src/app/src", "/usr/src/app/static", "/usr/src/app/.svelte-kit" ]
# ENTRYPOINT [ "bun", "run", "dev", "--port", "3000", "--host" ]

# install dependencies into temp directory
# this will cache them and speed up future builds
FROM base AS prod-install
RUN mkdir -p /temp/dev
COPY package.json bun.lockb /temp/prod/
RUN cd /temp/dev && bun install --frozen-lockfile
# install with --production (exclude devDependencies)
RUN mkdir -p /temp/prod
COPY package.json bun.lockb /temp/prod/
RUN cd /temp/prod && bun install --frozen-lockfile --production

# copy node_modules from temp directory
# then copy all (non-ignored) project files into the image
FROM base AS prerelease
COPY --from=prod-install /temp/dev/node_modules node_modules
COPY . .
# [optional] tests & build
ENV NODE_ENV=production
# RUN bun test
RUN bun run build

# copy production dependencies and source code into final image
FROM base AS release
COPY --from=prod-install /temp/prod/node_modules node_modules
COPY --from=prerelease /usr/src/app/build build
# run the app
USER bun
EXPOSE 3000/tcp
ENTRYPOINT [ "bun", "build" ]
# ! If that doesn't work, try the following:
# ENTRYPOINT [ "bun", "run", "build/index.js" ]