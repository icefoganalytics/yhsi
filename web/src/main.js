import Vue from "vue"
import axios from "axios"

import App from "./App.vue"
import router from "./router.js"
import store from "./store"

import vuetify from "./plugins/vuetify"
Vue.config.productionTip = false

import HistorySidebarComponent from "./components/HistorySidebar.vue"
import MapDialog from "./components/MapDialog.vue"

Vue.component("history-sidebar", HistorySidebarComponent)
Vue.component("map-dialog", MapDialog)

axios.defaults.withCredentials = true
axios.defaults.headers.common["Access-Control-Allow-Origin"] = "*"
new Vue({
  router,
  store,
  vuetify,
  render: (h) => h(App),
}).$mount("#app")
