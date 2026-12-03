<template>
  <v-navigation-drawer
    v-model="drawer"
    absolute
    right
    temporary
    width="400"
    loading
  >
    <v-list-item loading>
      <v-list-item-content>
        <v-list-item-title>Recently Views Sites</v-list-item-title>
      </v-list-item-content>
    </v-list-item>

    <v-divider></v-divider>

    <v-data-table
      hide-default-footer
      :headers="[
        { text: 'YHSI Id', value: 'yHSIId' },
        { text: 'Primary Name', value: 'primaryName' },
      ]"
      :items="history"
      @click:row="openSite"
    ></v-data-table>
  </v-navigation-drawer>
</template>

<script>
import { useSiteHistory } from "../use/use-site-history"

export default {
  name: "Home",
  setup() {
    const { siteHistory } = useSiteHistory()
    return { siteHistory }
  },
  data: () => ({
    drawer: null,
    history: [],
  }),
  methods: {
    show() {
      this.drawer = true
      this.history = this.siteHistory
    },
    openSite(item) {
      this.drawer = false
      this.$router.push(`/sites/${item.id}`)
    },
  },
}
</script>
