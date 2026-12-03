<template>
  <v-text-field
    v-model="revisedDateTerm"
    label="Revised Date"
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
  name: "RevisedDateContainsFilter",
  restoreFilter: { model: "revisedDateTerm", key: "revisedDateContains" },
  mixins: [restorableFilterMixin],
  emits: ["input"],
  data: () => ({
    revisedDateTerm: "",
  }),
  computed: {
    filter() {
      if (isEmpty(this.revisedDateTerm)) return {}

      return {
        revisedDateContains: this.revisedDateTerm,
      }
    },
  },
}
</script>
