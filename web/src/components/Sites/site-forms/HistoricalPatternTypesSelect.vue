<template>
  <v-select
    label="Historical pattern"
    :items="historicalPatternTypeOptions"
    :loading="loading"
    item-title="text"
    v-bind="$attrs"
    :readonly="!isEditing"
  >
    <template
      v-for="(_, slot) of $slots"
      v-slot:[slot]="scope"
    >
      <slot
        :name="slot"
        v-bind="scope"
      ></slot>
    </template>
  </v-select>
</template>

<script>
import api from "@/api-legacy/historical-pattern-types-api"

export default {
  name: "HistoricalPatternTypesSelect",
  data: () => ({
    historicalPatternTypeOptions: [],
    loading: false,
  }),
  computed: {
    isEditing() {
      return this.$route.path.includes("/edit")
    },
  },
  mounted() {
    this.getHistoricalPatternTypes()
  },
  methods: {
    getHistoricalPatternTypes() {
      this.loading = true
      return api
        .getAll()
        .then(({ data }) => {
          this.historicalPatternTypeOptions = data
          return data
        })
        .finally(() => {
          this.loading = false
        })
    },
  },
}
</script>

<style scoped></style>
