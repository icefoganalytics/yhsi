<template>
  <v-autocomplete
    v-model="firstNationAssociationTypeValues"
    :items="firstNationAssociationTypes"
    item-title="text"
    :loading="loading"
    label="First Nation Association Type"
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

import api from "@/api-legacy/first-nation-association-types-api"

import restorableFilterMixin from "@/components/Sites/sites-table/restorable-filter-mixin"

export default {
  name: "FirstNationAssociationTypesFilter",
  restoreFilter: {
    model: "firstNationAssociationTypeValues",
    include: "includingFirstNationAssociationTypes",
    exclude: "excludingFirstNationAssociationTypes",
  },
  mixins: [restorableFilterMixin],
  emits: ["input"],
  data: () => ({
    firstNationAssociationTypes: [],
    firstNationAssociationTypeValues: [],
    includeFilter: true,
    loading: false,
  }),
  computed: {
    filter() {
      if (isEmpty(this.firstNationAssociationTypeValues)) return {}

      return {
        [this.queryName]: this.firstNationAssociationTypeValues,
      }
    },
    queryName() {
      return this.includeFilter
        ? "includingFirstNationAssociationTypes"
        : "excludingFirstNationAssociationTypes"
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
        this.firstNationAssociationTypes = data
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
