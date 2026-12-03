<template>
  <v-text-field
    v-model="revisedByTerm"
    label="Revised By"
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
  name: "RevisedByContainsFilter",
  restoreFilter: { model: "revisedByTerm", key: "revisedByContains" },
  mixins: [restorableFilterMixin],
  emits: ["input"],
  data: () => ({
    revisedByTerm: "",
  }),
  computed: {
    filter() {
      if (isEmpty(this.revisedByTerm)) return {}

      return {
        revisedByContains: this.revisedByTerm,
      }
    },
  },
}
</script>
