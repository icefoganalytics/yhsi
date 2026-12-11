<template>
  <v-select
    label="Site Categories"
    :items="siteCategoryTypeOptions"
    :loading="loading"
    multiple
    item-title="text"
    v-bind="$attrs"
    :readonly="!isEditing"
    :clearable="isEditing"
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
import api from "@/api-legacy/site-category-types-api"

export default {
  name: "SiteCategoryTypesSelect",
  data: () => ({
    siteCategoryTypeOptions: [],
    loading: false,
  }),
  computed: {
    isEditing() {
      return this.$route.path.includes("/edit")
    },
  },
  mounted() {
    this.getSiteCategoryTypes()
  },
  methods: {
    getSiteCategoryTypes() {
      this.loading = true
      return api
        .getAll()
        .then(({ data }) => {
          this.siteCategoryTypeOptions = data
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
