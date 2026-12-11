<template>
  <v-autocomplete
    v-model="communityIds"
    :items="communities"
    :loading="loading"
    label="Communities"
    item-title="name"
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

import restorableFilterMixin from "@/components/Sites/sites-table/restorable-filter-mixin"
import { useCommunities } from "@/use-legacy/use-communities"

export default {
  name: "CommunitiesFilter",
  restoreFilter: {
    model: "communityIds",
    include: "includingCommunityIds",
    exclude: "excludingCommunityIds",
  },
  mixins: [restorableFilterMixin],
  emits: ["input"],
  setup() {
    const { communities, loading } = useCommunities()
    return { communities, loading }
  },
  data: () => ({
    communityIds: [],
    includeFilter: true,
  }),
  computed: {
    filter() {
      if (isEmpty(this.communityIds)) return {}

      return {
        [this.queryName]: this.communityIds,
      }
    },
    queryName() {
      return this.includeFilter ? "includingCommunityIds" : "excludingCommunityIds"
    },
    filterTypeIcon() {
      return this.includeFilter ? "mdi-filter-plus-outline" : "mdi-filter-minus-outline"
    },
  },
  methods: {
    toggleFilterType() {
      this.includeFilter = !this.includeFilter
      this.$emit("input", this.filter)
    },
  },
}
</script>
