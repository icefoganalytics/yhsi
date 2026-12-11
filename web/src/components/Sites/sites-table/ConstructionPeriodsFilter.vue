<template>
  <v-autocomplete
    v-model="constructionPeriodValues"
    :items="constructionPeriods"
    item-title="text"
    :loading="loading"
    label="Construction Period"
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

import api from "@/api-legacy/construction-period-types-api"

import restorableFilterMixin from "@/components/Sites/sites-table/restorable-filter-mixin"

export default {
  name: "ConstructionPeriodsFilter",
  restoreFilter: {
    model: "constructionPeriodValues",
    include: "includingConstructionPeriodValues",
    exclude: "excludingConstructionPeriodValues",
  },
  mixins: [restorableFilterMixin],
  emits: ["input"],
  data: () => ({
    constructionPeriods: [],
    constructionPeriodValues: [],
    includeFilter: true,
    loading: false,
  }),
  computed: {
    filter() {
      if (isEmpty(this.constructionPeriodValues)) return {}

      return {
        [this.queryName]: this.constructionPeriodValues,
      }
    },
    queryName() {
      return this.includeFilter
        ? "includingConstructionPeriodValues"
        : "excludingConstructionPeriodValues"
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
        this.constructionPeriods = data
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
