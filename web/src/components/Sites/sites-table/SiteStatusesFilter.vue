<template>
  <v-autocomplete
    v-model="siteStatusIds"
    :items="siteStatuses"
    item-title="text"
    :loading="loading"
    label="Sites Status"
    :prepend-icon="filterTypeIcon"
    clearable
    density="compact"
    variant="outlined"
    chips
    closable-chips
    multiple
    bg-color="white"
    @click:prepend="toggleFilterType"
    @update:model-value="$emit('input', filter)"
  />
</template>

<script>
import { isEmpty } from "lodash"

import api from "@/api-legacy/site-status-types-api"

import restorableFilterMixin from "@/components/Sites/sites-table/restorable-filter-mixin"

export default {
  name: "SiteStatusesFilter",
  restoreFilter: {
    model: "siteStatusIds",
    include: "includingSiteStatusIds",
    exclude: "excludingSiteStatusIds",
  },
  mixins: [restorableFilterMixin],
  emits: ["input"],
  data: () => ({
    siteStatuses: [],
    siteStatusIds: [],
    includeFilter: true,
    loading: false,
  }),
  computed: {
    filter() {
      if (isEmpty(this.siteStatusIds)) return {}

      return {
        [this.queryName]: this.siteStatusIds,
      }
    },
    queryName() {
      return this.includeFilter ? "includingSiteStatusIds" : "excludingSiteStatusIds"
    },
    filterTypeIcon() {
      return this.includeFilter ? "mdi-filter-plus-outline" : "mdi-filter-minus-outline"
    },
  },
  mounted() {
    this.loading = true
    api
      .getAll()
      .then(({ data }) => {
        this.siteStatuses = data
      })
      .finally(() => {
        this.loading = false
      })
  },
  methods: {
    toggleFilterType() {
      this.includeFilter = !this.includeFilter
      this.$emit("input", this.filter)
    },
  },
}
</script>
