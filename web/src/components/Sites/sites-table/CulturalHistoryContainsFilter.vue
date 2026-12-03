<template>
  <v-text-field
    v-model="culturalHistoryTerm"
    label="Cultural History"
    prepend-icon="mdi-magnify"
    density="compact"
    variant="outlined"
    clearable
    bg-color="white"
    @update:model-value="$emit('input', filter)"
  />
</template>

<script>
import { isEmpty } from "lodash"

import restorableFilterMixin from "@/components/Sites/sites-table/restorable-filter-mixin"

export default {
  name: "CulturalHistoryContainsFilter",
  restoreFilter: { model: "culturalHistoryTerm", key: "culturalHistoryContains" },
  mixins: [restorableFilterMixin],
  emits: ["input"],
  data: () => ({
    culturalHistoryTerm: "",
  }),
  computed: {
    filter() {
      if (isEmpty(this.culturalHistoryTerm)) return {}

      return {
        culturalHistoryContains: this.culturalHistoryTerm,
      }
    },
  },
}
</script>
