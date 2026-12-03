import { createApp } from "vue"
import axios from "axios"

import App from "./App.vue"
import router from "./router.js"
import vuetify from "./plugins/vuetify"

import HistorySidebarComponent from "./components/HistorySidebar.vue"
import MapDialog from "./components/MapDialog.vue"

axios.defaults.withCredentials = true
axios.defaults.headers.common["Access-Control-Allow-Origin"] = "*"

const app = createApp(App)

app.component("history-sidebar", HistorySidebarComponent)
app.component("map-dialog", MapDialog)

app.use(router).use(vuetify).mount("#app")
