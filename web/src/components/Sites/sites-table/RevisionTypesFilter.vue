<template>
  <v-autocomplete
    v-model="revisionTypeValues"
    :items="revisionTypes"
    item-title="text"
    :loading="loading"
    label="Revision Type"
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

import api from "@/api-legacy/revision-log-types-api"

import restorableFilterMixin from "@/components/Sites/sites-table/restorable-filter-mixin"

export default {
  name: "RevisionTypesFilter",
  restoreFilter: {
    model: "revisionTypeValues",
    include: "includingRevisionTypes",
    exclude: "excludingRevisionTypes",
  },
  mixins: [restorableFilterMixin],
  emits: ["input"],
  data: () => ({
    revisionTypes: [],
    revisionTypeValues: [],
    includeFilter: true,
    loading: false,
  }),
  computed: {
    filter() {
      if (isEmpty(this.revisionTypeValues)) return {}

      return {
        [this.queryName]: this.revisionTypeValues,
      }
    },
    queryName() {
      return this.includeFilter ? "includingRevisionTypes" : "excludingRevisionTypes"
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
        this.revisionTypes = data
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
