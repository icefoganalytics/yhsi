/// <reference types="vitest/config" />
import { fileURLToPath, URL } from "node:url"

import vue from "@vitejs/plugin-vue"
import { defineConfig } from "vite"
import vuetify from "vite-plugin-vuetify"

export default defineConfig({
  cacheDir: "/tmp/vite",
  plugins: [vue(), vuetify({ autoImport: true })],
  resolve: {
    alias: {
      "@/tests": fileURLToPath(new URL("./tests", import.meta.url)),
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  optimizeDeps: {
    // Vuetify stacks overlays through a shared singleton; pre-bundle these together so overlays
    // opened inside dialogs stay on top in dev. See the Vuetify 4 upgrade guide, "Tooling".
    include: [
      "vuetify/components/VOverlay",
      "vuetify/components/VDialog",
      "vuetify/components/VMenu",
      "vuetify/components/VSelect",
      "vuetify/components/VTooltip",
    ],
  },
  server: {
    port: 8080,
  },
  test: {
    environment: "jsdom",
    globals: true, // https://vitest.dev/config/#globals
    server: {
      deps: {
        inline: ["vuetify"],
      },
    },
    setupFiles: ["./tests/setup.ts"],
    // Mocking
    clearMocks: true,
    mockReset: true,
    restoreMocks: true,
    unstubEnvs: true,
    unstubGlobals: true,
    // Mock CSS imports
    css: {
      modules: {
        classNameStrategy: "non-scoped",
      },
    },
  },
})
