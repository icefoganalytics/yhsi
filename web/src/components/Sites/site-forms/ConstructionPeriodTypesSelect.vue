<template>
  <v-select
    label="Construction period"
    :items="constructionPeriodOptions"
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
import api from "@/api-legacy/construction-period-types-api"

export default {
  name: "ConstructionPeriodTypesSelect",
  data: () => ({
    constructionPeriodOptions: [],
    loading: false,
  }),
  computed: {
    isEditing() {
      return this.$route.path.includes("/edit")
    },
  },
  mounted() {
    this.getConstructionPeriods()
  },
  methods: {
    getConstructionPeriods() {
      this.loading = true
      return api
        .getAll()
        .then(({ data }) => {
          this.constructionPeriodOptions = data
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
