<template>
  <v-autocomplete
    v-model="ownershipTypeValues"
    :items="ownershipTypes"
    item-title="text"
    :loading="loading"
    label="Category of Property"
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

import api from "@/api-legacy/ownership-types-api"

import restorableFilterMixin from "@/components/Sites/sites-table/restorable-filter-mixin"

export default {
  name: "OwnershipTypesFilter",
  restoreFilter: {
    model: "ownershipTypeValues",
    include: "includingOwnershipTypes",
    exclude: "excludingOwnershipTypes",
  },
  mixins: [restorableFilterMixin],
  emits: ["input"],
  data: () => ({
    ownershipTypes: [],
    ownershipTypeValues: [],
    includeFilter: true,
    loading: false,
  }),
  computed: {
    filter() {
      if (isEmpty(this.ownershipTypeValues)) return {}

      return {
        [this.queryName]: this.ownershipTypeValues,
      }
    },
    queryName() {
      return this.includeFilter ? "includingOwnershipTypes" : "excludingOwnershipTypes"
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
        this.ownershipTypes = data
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
