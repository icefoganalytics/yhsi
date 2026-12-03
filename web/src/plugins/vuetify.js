import "@mdi/font/css/materialdesignicons.css"
import "vuetify/styles"
import "@/assets/vuetify-legacy-compat.css"
import "@/assets/app-styles.css"

import { createVuetify } from "vuetify"
import { aliases, mdi } from "vuetify/iconsets/mdi"

export default createVuetify({
  icons: {
    defaultSet: "mdi",
    aliases,
    sets: { mdi },
  },
  defaults: {
    // Vuetify 3+ makes buttons inside card actions and toolbars text-only; Vuetify 2 kept them
    // elevated unless marked `text`, and the autofix already turned those into variant="text".
    VCardActions: {
      VBtn: { variant: "elevated" },
    },
    VToolbar: {
      VBtn: { variant: "elevated" },
    },
    // v-tab renders as a v-btn since Vuetify 3, so yk-style.css's page-button rule (white text,
    // 15px margin) reaches tabs. Theme color and spacing utilities outrank that layer.
    VTab: {
      baseColor: "rgba(var(--v-theme-on-surface), var(--v-high-emphasis-opacity))",
      class: "ma-0",
    },
  },
  // Vuetify 4 lowered the breakpoints; keep the ones every layout here was built against.
  display: {
    thresholds: {
      md: 960,
      lg: 1280,
      xl: 1920,
      xxl: 2560,
    },
  },
  theme: {
    defaultTheme: "light",
    themes: {
      light: {
        dark: false,
        colors: {
          primary: "#0097a9",
          secondary: "#fff",
          anchor: "#00818f",
        },
      },
    },
  },
})
