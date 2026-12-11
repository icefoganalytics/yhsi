<template>
  <v-select
    label="CRHP category"
    :items="categoryTypeOptions"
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
import api from "@/api-legacy/category-types-api"

export default {
  name: "CategoryTypesSelect",
  data: () => ({
    categoryTypeOptions: [],
    loading: false,
  }),
  computed: {
    isEditing() {
      return this.$route.path.includes("/edit") || this.$route.path.includes("/create")
    },
  },
  mounted() {
    this.getCategoryTypes()
  },
  methods: {
    getCategoryTypes() {
      this.loading = true
      return api
        .getAll()
        .then(({ data }) => {
          this.categoryTypeOptions = data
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
