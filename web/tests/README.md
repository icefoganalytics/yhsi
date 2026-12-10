# Web Tests

The web test suite uses [Vitest](https://vitest.dev/), jsdom, and [Vue Test Utils](https://test-utils.vuejs.org/), and mirrors WRAP's web setup.

## Running Tests

From the repo root:

- All tests: `dev test web -- --run`
- One file: `dev test web -- --run web/tests/api/http-client.test.ts`
- Watch mode: `dev test web` (omit `--run`)
- Type-check the app and tests: `npm run check-types` from `web/`

`dev test web` runs the `test_web` Compose service. To run Vitest directly, use `npx vitest --run` from `web/`.

## How It Works

- [`setup.ts`](setup.ts) polyfills `ResizeObserver` for Vuetify, auto-mocks `@/api/http-client` before each test so no test reaches the network, and unmounts mounted wrappers after each test.
- The Vitest config in `web/vite.config.js` clears, resets, and restores mocks after each test; don't repeat that cleanup in test files.
- A test of the HTTP client itself calls `vi.unmock("@/api/http-client")` and swaps `httpClient.defaults.adapter`, as in [`api/http-client.test.ts`](api/http-client.test.ts).

## Writing Tests

- Put tests under `web/tests/`, mirroring the path of the file under test inside `web/src/` (for example `web/src/api/http-client.ts` → `web/tests/api/http-client.test.ts`). `dev test web -- --run web/src/api/http-client.ts` maps a source path to its test file.
- Name the outer `describe` after the source path, then nest the export and function under test.
- Use `test`, not `it`, with explicit `// Arrange`, `// Act`, and `// Assert` sections and descriptive `when ..., does ...` names.
- Import shared mocks from `@/tests/support`.
