# === Build Custom Directus Extensions ===
FROM node:20-alpine AS extension-builder
# --- Build Stat Endpoint Extension ---
WORKDIR /directus-extension-stats-endpoint
COPY directus-extension-stats-endpoint .
RUN npm install
RUN npm run build

# === Build Directus ===
FROM directus/directus:11 AS runner

# --- Install 3rd party extensions ---
USER root
RUN corepack enable \
  && corepack prepare pnpm@8.7.6 --activate \
  && pnpm config set store-dir /home/node/.local/share/pnpm/store/v3 \
  && chown node:node /directus
EXPOSE 8055
RUN pnpm install directus-extension-schema-sync \
  directus-extension-generate-types
USER node

# --- Copy Custom Directus Extensions ---
  COPY --from=extension-builder /directus-extension-stats-endpoint/dist /directus/extensions/directus-extension-stats-endpoint/dist
  COPY --from=extension-builder /directus-extension-stats-endpoint/package.json /directus/extensions/directus-extension-stats-endpoint/package.json

# --- Start Directus ---
CMD : \
  && node /directus/cli.js bootstrap \
  && node /directus/cli.js start;