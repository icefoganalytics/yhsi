<template>
  <v-navigation-drawer
    v-model="drawer"
    absolute
    location="right"
    temporary
    width="400"
  >
    <v-list-item>
      <v-list-item-title>Recently Views Sites</v-list-item-title>
    </v-list-item>

    <v-divider></v-divider>

    <v-data-table
      hide-default-footer
      :headers="[
        { title: 'YHSI Id', key: 'yHSIId' },
        { title: 'Primary Name', key: 'primaryName' },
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
    drawer: false,
    history: [],
  }),
  methods: {
    show() {
      this.drawer = true
      this.history = this.siteHistory
    },
    openSite(_event, { item }) {
      this.drawer = false
      this.$router.push(`/sites/${item.id}`)
    },
  },
}
</script>
