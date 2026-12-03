<template>
  <v-text-field
    v-model="constructionStyleTerm"
    label="Construction Style"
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
  name: "ConstructionStyleContainsFilter",
  restoreFilter: { model: "constructionStyleTerm", key: "constructionStyleContains" },
  mixins: [restorableFilterMixin],
  emits: ["input"],
  data: () => ({
    constructionStyleTerm: "",
  }),
  computed: {
    filter() {
      if (isEmpty(this.constructionStyleTerm)) return {}

      return {
        constructionStyleContains: this.constructionStyleTerm,
      }
    },
  },
}
</script>
