import { defineConfig } from "vitest/config"
import tsconfigPaths from "vite-tsconfig-paths"

export default defineConfig({
  plugins: [
    tsconfigPaths({
      root: ".",
      projects: ["./tsconfig.json", "./tests/tsconfig.json"],
    }),
  ],
  test: {
    globals: true,
    root: ".",
    env: {
      // Vite sets BASE_URL to "/", which express-openid-connect rejects as its base URL.
      BASE_URL: "http://localhost:3000",
    },
    globalSetup: "./tests/global-setup.mts",
    setupFiles: ["./tests/setup.ts"],
    isolate: true,
    maxWorkers: 1,
    // Mocking
    clearMocks: true,
    mockReset: true,
    restoreMocks: true,
    unstubEnvs: true,
    unstubGlobals: true,
  },
  cacheDir: process.env.VITEST ? "./tmp/.vitest-cache" : undefined,
})
