# API Tests

The API test suite uses [Vitest](https://vitest.dev/) and mirrors WRAP's setup: tests run against a real SQL Server database, with factories for test data and `supertest` for HTTP requests.

## Running Tests

From the repo root:

- All tests: `dev test api -- --run`
- One file: `dev test api -- --run api/tests/controllers/current-user-controller.test.ts`
- Watch mode: `dev test api` (omit `--run`)
- Skip global setup (database creation, migrations, seeds) after the first run: `dev test api --skip-setup -- --run`
- Type-check the app and tests: `dev check-types`, or `npm run check-types` from `api/`

`dev test` runs the `test_api` Compose service, which uses `NODE_ENV=test` and the `yhsi_test` database on the development SQL Server container.

To run Vitest directly from `api/` against the database container on your machine, point it at the test database:

```bash
NODE_ENV=test DB_NAME=yhsi_test DB_HOST=localhost npx vitest --run
```

## How It Works

- [`global-setup.mts`](global-setup.mts) runs the API initializers once per run: wait for the database, create `yhsi_test` if missing, run migrations, and run the seeds in `api/src/db/seeds/test`.
- [`setup.ts`](setup.ts) empties every table before each test. The cleaner keeps the Knex migration tables and `Security.SiteAccessType`, which the test seeds fill and the code refers to by id.
- The cleaner refuses to run unless `DB_NAME` ends in `_test`, because the tests load `api/.env.development` and would otherwise wipe the development database.

## Writing Tests

- Put tests under `api/tests/`, mirroring the path of the file under test inside `api/src/` (for example `api/src/controllers/current-user-controller.ts` → `api/tests/controllers/current-user-controller.test.ts`). `dev test api -- --run api/src/controllers/current-user-controller.ts` maps a source path to its test file.
- Create records with the factories in [`factories/`](factories/index.ts): `await userFactory.create({ roles: User.Roles.ADMINISTRATOR })`.
- Use `mockCurrentUser(user)` and `request()` from `@/support` to call endpoints as a signed-in user. Without `mockCurrentUser`, requests run the real authorization middleware and are treated as signed out.
- Controller tests assert `response.status` first, then the whole `response.body` with `toEqual(...)`, using `expect.objectContaining(...)` for parts that don't matter to the test.
- Include at least one negative case per controller test file, such as a signed-out request.
