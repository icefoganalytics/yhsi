<template>
  <v-autocomplete
    v-model="firstNationIds"
    :items="firstNations"
    :loading="loading"
    label="First Nation Association"
    item-title="description"
    item-value="id"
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

import api from "@/api-legacy/first-nations-api"

import restorableFilterMixin from "@/components/Sites/sites-table/restorable-filter-mixin"

export default {
  name: "FirstNationsFilter",
  restoreFilter: {
    model: "firstNationIds",
    include: "includingFirstNationIds",
    exclude: "excludingFirstNationIds",
  },
  mixins: [restorableFilterMixin],
  emits: ["input"],
  data: () => ({
    firstNations: [],
    firstNationIds: [],
    includeFilter: true,
    loading: false,
  }),
  computed: {
    filter() {
      if (isEmpty(this.firstNationIds)) return {}

      return {
        [this.queryName]: this.firstNationIds,
      }
    },
    queryName() {
      return this.includeFilter ? "includingFirstNationIds" : "excludingFirstNationIds"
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
        this.firstNations = data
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
