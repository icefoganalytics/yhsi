# Stage 0 - base node customizations
FROM node:24.22.2-alpine3.23 AS base-node

# Stage 1 - api build - requires development environment because typescript
FROM base-node AS api-build-stage

ENV NODE_ENV=development

WORKDIR /usr/src/api

COPY api/package*.json ./
COPY api/tsconfig*.json ./
RUN npm clean-install

COPY api ./

RUN npm run build

# Copy runtime assets that TypeScript build does not emit.
COPY api/templates ./dist/templates

# Stage 2 - web build - requires development environment to install vue-tsc and vite
FROM base-node AS web-build-stage

ENV NODE_ENV=development

WORKDIR /usr/src/web

COPY web/package*.json ./
COPY web/tsconfig*.json ./
COPY web/vite.config.js ./
RUN npm clean-install

COPY web ./

# Switching to production mode for build environment.
ENV NODE_ENV=production
RUN npm run build

# Stage 3 - production setup
FROM base-node

ARG RELEASE_TAG
ARG GIT_COMMIT_HASH

ENV RELEASE_TAG=${RELEASE_TAG}
ENV GIT_COMMIT_HASH=${GIT_COMMIT_HASH}

# Supports Puppeteer
RUN apk add --no-cache \
      chromium \
      nss \
      freetype \
      harfbuzz \
      ca-certificates \
      ttf-freefont \
      udev

# Tells Puppeteer to skip installing Chrome. We'll be using the installed package.
ENV PUPPETEER_SKIP_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

# Persists TZ=UTC effect after container build and into container run
# Ensures dates/times are consistently formated as UTC
# Conversion to local time should happen in the UI
ENV TZ=UTC

ENV NODE_ENV=production

WORKDIR /usr/src/app
RUN chown node:node /usr/src/app
USER node

COPY --from=api-build-stage --chown=node:node /usr/src/api/package*.json ./
RUN npm clean-install

COPY --from=api-build-stage --chown=node:node /usr/src/api/dist ./dist/
COPY --from=web-build-stage --chown=node:node /usr/src/web/dist ./dist/web/

# Pug views are rendered from ./templates relative to the working directory.
COPY --from=api-build-stage --chown=node:node /usr/src/api/templates ./templates/

# config.ts loads .env.production from the working directory; see "Running the application production" in README.md.
COPY --chown=node:node api/.env* ./

RUN echo "RELEASE_TAG=${RELEASE_TAG}" >> VERSION
RUN echo "GIT_COMMIT_HASH=${GIT_COMMIT_HASH}" >> VERSION

EXPOSE 3000

COPY --from=api-build-stage --chown=node:node /usr/src/api/bin/boot-app.sh ./bin/

RUN chmod +x ./bin/boot-app.sh

CMD ["./bin/boot-app.sh"]
