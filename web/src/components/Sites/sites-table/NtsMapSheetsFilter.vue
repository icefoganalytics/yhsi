<template>
  <v-autocomplete
    v-model="ntsMapSheetValues"
    :items="ntsMapSheets"
    :loading="loading"
    label="NTS Map Sheet"
    item-title="name"
    item-value="name"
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

import api from "@/api-legacy/nts-map-sheets-api"

import restorableFilterMixin from "@/components/Sites/sites-table/restorable-filter-mixin"

export default {
  name: "NtsMapSheetsFilter",
  restoreFilter: {
    model: "ntsMapSheetValues",
    include: "includingNtsMapSheets",
    exclude: "excludingNtsMapSheets",
  },
  mixins: [restorableFilterMixin],
  emits: ["input"],
  data: () => ({
    ntsMapSheets: [],
    ntsMapSheetValues: [],
    includeFilter: true,
    loading: false,
  }),
  computed: {
    filter() {
      if (isEmpty(this.ntsMapSheetValues)) return {}

      return {
        [this.queryName]: this.ntsMapSheetValues,
      }
    },
    queryName() {
      return this.includeFilter ? "includingNtsMapSheets" : "excludingNtsMapSheets"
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
        this.ntsMapSheets = data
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
