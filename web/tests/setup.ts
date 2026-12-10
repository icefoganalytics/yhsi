import { enableAutoUnmount } from "@vue/test-utils"
import ResizeObserver from "resize-observer-polyfill"

import { mockHttpClient } from "@/tests/support/mock-http-client"

// Polyfill for ResizeObserver (required by Vuetify components)
// See: https://vuetifyjs.com/en/getting-started/unit-testing/#using-vite
globalThis.ResizeObserver = ResizeObserver

beforeEach(() => {
  mockHttpClient()
})

enableAutoUnmount(afterEach)
