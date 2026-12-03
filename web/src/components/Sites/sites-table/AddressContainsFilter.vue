<template>
  <v-text-field
    v-model="addressTerm"
    label="Address"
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
  name: "AddressContainsFilter",
  restoreFilter: { model: "addressTerm", key: "addressContains" },
  mixins: [restorableFilterMixin],
  emits: ["input"],
  data: () => ({
    addressTerm: "",
  }),
  computed: {
    filter() {
      if (isEmpty(this.addressTerm)) return {}

      return {
        addressContains: this.addressTerm,
      }
    },
  },
}
</script>
