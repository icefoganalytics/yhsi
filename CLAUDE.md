# CLAUDE.md — YHSI Developer Reference

## Project Overview

**YHSI (Yukon Heritage Sites Initiative)** is a heritage site management web application for tracking historical and cultural records in the Yukon. It is a monorepo with three components: an Express/TypeScript API, a Vue 3 frontend, and a SQL Server database.

## Tech Stack

- **API** (`/api`): Node.js 24 + Express 4 + TypeScript, port 3000
- **Frontend** (`/web`): Vue 3.5 + Vuetify 4 + Vue Router 5, built with Vite 8, port 8080; TypeScript adopted incrementally (`allowJs`, so existing `.js`/Options API code stays as is)
- **Database**: Microsoft SQL Server (MSSQL) via Sequelize 7 (alpha) models, migrating gradually from the legacy Knex.js 3 query builder (`tedious` driver)
- **Auth**: OIDC/OAuth via `express-openid-connect`
- **Maps**: Leaflet + ESRI ArcGIS (esri-loader)
- **Monitoring**: Sentry / GlitchTip
- **Templates**: Pug for API PDF/report templates; Vue components use HTML templates

## Architecture

Service-based MVC pattern:

```
Routes (Express routers, input validation via express-validator)
  → Controllers (orchestration)
    → Services (business logic, BaseService with perform() pattern)
      → Sequelize models (new) / legacy Knex query builder → MSSQL
```

## Project Structure

```
/api
  src/
    server.ts             # Server entry point (listens on API_PORT); compiles to dist/server.js
    app.ts                # Express app (routes, middleware); imported by tests
    config.ts             # Environment variable configuration
    routes/               # 50+ Express routers (one per domain)
    controllers/          # Domain controllers
    services/             # 30+ business logic services
    models/               # Sequelize models (base-model.ts, registered in index.ts) + legacy plain TS models (*-legacy.ts)
    middleware/           # Auth (authorizationMiddleware loads req.currentUser, the Sequelize User; authorize()), validation
    policies/             # Access control policies
    initializers/         # Ordered startup steps (wait for DB, create DB, migrate, seed)
    config.d/knexfile.ts  # Knex CLI bridge to the migration client
    data/
      *-entities.ts       # Field definitions (PLACE_FIELDS, PHOTO_FIELDS, etc.)
    db/
      db-client.ts        # Runtime Sequelize instance
      db-client-legacy.ts # Runtime Knex instance (legacy; imported as dbLegacy)
      db-migration-client.ts # Knex client for migrations and seeds
      migrations/         # Knex migrations
      seeds/              # Seeds grouped by environment
      scripts/            # One-off SQL scripts not yet in migrations
    templates/            # Pug report templates, loaded from TEMPLATE_ROOT_PATH (copied to dist/templates)
    utils/                # Helpers (PDF, images, spatial)
  tests/                  # Vitest suite (see api/tests/README.md): factories/, support/, controllers/, models/

/web
  src/
    components/         # Vue components organized by domain
    pages/              # Page-level views
    views/              # Auth views (sign-in, sign-up)
    use-legacy/         # Composables holding shared state (current user, snack, places, grid state)
    modules/            # Feature modules (AirplaneCrashes, maps)
    api/                # Typed API clients (http-client, base-api, places-api, users-api, …)
    api-legacy/         # ~40 legacy API client modules (Axios), including the former controllers/
    router.js           # Vue Router config
    plugins/            # Vuetify setup
    layouts/            # Layout components
  tests/                # Vitest + jsdom + Vue Test Utils suite (see web/tests/README.md): support/, api/
```

## Core Business Domains

| Domain             | Route Prefix                    | Description                                                      |
| ------------------ | ------------------------------- | ---------------------------------------------------------------- |
| Places/Sites       | `/api/place`                    | Primary entity — heritage locations with change request workflow |
| Photos             | `/api/photo`, `/api/photobatch` | Batch management, ownership, projects, subjects                  |
| Boats              | `/api/boats`                    | Historical watercraft with ownership history                     |
| Burials            | `/api/burials`                  | Cemetery and burial records                                      |
| People             | `/api/people`                   | Historical figures                                               |
| Airplane Crashes   | `/api/aircrash`                 | Aviation incidents (YACSI numbers)                               |
| Interpretive Sites | `/api/interpretive-sites`       | Educational sites with actions, assets, inspections              |
| Communities        | `/api/communities`              | Geographic/administrative communities                            |
| Maps               | `/api/maps`                     | Geospatial interface                                             |

There are 40+ lookup/reference tables (association-types, category-types, condition-types, etc.) managed via admin UI and corresponding API routes.

## Authorization

16 roles with granular access control:

- **Admin**: Administrator, Site Admin
- **Sites**: Site Editor, Site Viewer, Site Viewer Limited
- **Photos**: Photo Admin, Photo Editor, Photo Viewer
- **Domain-specific**: Airplane Crash Editor/Viewer, Boats Editor/Viewer, Burials Editor/Viewer, People Editor, Place Editor, YRHP Editor, Interpretive Sites Editor/Viewer
- **Maps**: Advanced Maps

Authorization middleware: `authorize(roles[], allowPending?)` in `/api/src/middleware/authorization.ts`. The signed-in user is loaded per request by `authorizationMiddleware` in `/api/src/middleware/authorization-middleware.ts` into `req.currentUser` (the Sequelize `User` with `siteAccesses` preloaded); type handlers that read it with its exported `AuthorizationRequest` (there is no global Express `Request` augmentation).

## Common Commands

```bash
# Development (Docker)
docker compose -f docker-compose.development.yml build
docker compose -f docker-compose.development.yml up

# Or using the dev helper
dev build
dev up

# API standalone
cd api
npm install
cp .env.sample .env.development    # Edit with local DB credentials
npm run initializers         # Provision and migrate the local development database
npm run start               # ts-node-dev on port 3000

# Frontend standalone
cd web
npm install
npm run start               # Vite dev server on port 8080

# Development database migrations (also run by development Compose boot)
cd api
npm run knex -- migrate:latest

# Build
cd api && npm run build     # TypeScript compile + tsc-alias
cd web && npm run build     # vue-tsc type check + Vite production build

# Lint and type check
cd web && npm run lint
cd web && npm run check-types   # vue-tsc --noEmit over app, then app + tests

# API tests (Vitest, against the yhsi_test database)
dev test api -- --run                                       # all tests
dev test api -- --run api/tests/controllers/current-user-controller.test.ts  # or the source path: api/src/controllers/current-user-controller.ts
dev test api --skip-setup -- --run                          # skip migrations/seeds after the first run
cd api && npm run check-types                               # tsc over app + tests

# Web tests (Vitest + jsdom)
dev test web -- --run                                       # all tests
dev test web -- --run web/tests/api/http-client.test.ts     # or the source path: web/src/api/http-client.ts
```

## Database Notes

- **Engine**: Microsoft SQL Server (not PostgreSQL) — use T-SQL syntax
- **Data access**: Sequelize 7 models for tables that have been converted; everything else still uses the legacy Knex client (`dbLegacy`). Convert one table at a time, never all at once:
  - add `api/src/models/<table>.ts` extending `BaseModel`, mapping each column (PascalCase in most schemas, snake_case in `Security`) to a camelCase attribute with `@ColumnName` (tables have no audit timestamps, so `timestamps: false` is the default)
  - register it with `db.addModels` in `api/src/models/index.ts`, re-export it there, and import it from `@/models`
  - move that table's service queries to the model and remove the replaced plain class from its `api/src/models/*-legacy.ts` file
  - Sequelize and Knex run separate connection pools, so one transaction cannot span both clients
  - Knex still owns migrations; never call `sequelize.sync()`
- **Connection config**: Environment variables `DB_HOST`, `DB_USER`, `DB_PASS`, `DB_NAME`, `DB_PORT` (default 1433)
- **Dev database**: SQL Server 2019 RTM-GDR container pinned to match production (YHIS_PROD 15.0.2210.4)
- **Dev credentials**: SA password `1m5ecure!`, database `yhsi_development` (owned by docker-compose.development.yml)

## Key Patterns

- **Services** extend a `BaseService` class with a `perform()` method
- **Entity field definitions** are arrays (e.g., `PLACE_FIELDS`) in `/api/src/data/*-entities.ts`
- **Frontend API clients**: new clients are typed `.ts` modules in `/web/src/api/` using its `http-client`; the older per-domain Axios clients are in `/web/src/api-legacy/`
- **Frontend state** lives in module-level composables in `/web/src/use-legacy/` (`use-current-user`, `use-snack`, `use-place`, …); Options API components pull them in through `setup()`
- **Component style**: new components use `<script setup lang="ts">` (Composition API) and new modules are `.ts`; existing Options API components stay as they are and are converted only when largely rewritten, not for small fixes. When converting:
  - add `defineExpose` for any method a parent calls through `$refs` (e.g. `App.vue` calls `$refs.notifier.showError()`)
  - declare every emitted event with `defineEmits`
  - turn mixins into composables; convert all users of `restorableFilterMixin` together
- **Vuetify 4 look**: `web/src/assets/vuetify-legacy-compat.css` and the `defaults` in `web/src/plugins/vuetify.js` keep the Vuetify 2 look (reset, grid, button styles); `web/public/layers.css` fixes the CSS layer order and must load first
- **Forms**: check validity with `isFormValid(this.$refs.form)` from `web/src/utils/is-form-valid.js`; Vuetify's `validate()` returns a Promise
- **File uploads** handled via Multer; image processing via Sharp
- **PDF generation** uses Puppeteer (backend) and jsPDF (frontend)
- **Static SPA serving**: The production build serves the compiled Vue app from the Express server with fallback to `index.html`
