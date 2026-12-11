<template>
  <div>
    <v-breadcrumbs
      :items="[
        { title: 'Home', to: '/', exact: true },
        { title: 'Sites', to: '/sites', exact: true },
        { title: 'Change Requests' },
      ]"
    ></v-breadcrumbs>
    <h1>Site Change Requests</h1>
    <div class="mt-2">
      <v-card class="default">
        <v-card-text>
          <v-data-table-server
            class="clickable-row"
            :headers="headers"
            :items="items"
            :loading="loading"
            :items-length="totalCount"
            :items-per-page-options="[10, 20, 100]"
            density="compact"
            @update:options="updateOptions"
            @click:row="goToSiteChangeRequestDetails"
          >
            <template #item.editorEmail="{ value }">{{ value || "Unknown" }}</template>
            <template #item.editDate="{ value }">{{ prettyDate(value) }}</template>
          </v-data-table-server>
        </v-card-text>
      </v-card>
    </div>
  </div>
</template>

<script>
import api from "@/api-legacy/place-edits-api"

export default {
  name: "SitesChangeRequestsTable",
  components: {},
  props: {},
  data: () => ({
    items: [],
    loading: false,
    options: {},
    page: 1,
    totalCount: 0,
  }),
  computed: {
    headers() {
      return [
        { title: "YHSI ID", key: "yHSIId", sortable: false },
        { title: "Primary name", key: "primaryName", sortable: false },
        { title: "Editor", key: "editorEmail", sortable: false },
        { title: "Edit Date", key: "editDate", sortable: false },
      ]
    },
  },
  mounted() {},
  methods: {
    getPlaceEdits({ page, itemsPerPage }) {
      api.getAll({ page, itemsPerPage }).then(({ data, meta }) => {
        this.items = data
        this.totalCount = meta.totalCount
      })
    },
    goToSiteChangeRequestDetails(_event, { item }) {
      this.$router.push(`/sites-change-requests/${item.id}`)
    },
    prettyDate(value) {
      return new Date(value).toLocaleDateString()
    },
    updateOptions(options) {
      this.options = options
      return this.getPlaceEdits(options)
    },
  },
}
</script>

<style scoped></style>
