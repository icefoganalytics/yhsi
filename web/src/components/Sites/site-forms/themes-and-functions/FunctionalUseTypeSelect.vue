<template>
  <v-select
    :readonly="!isEditing"
    label="Use type"
    :items="functionalUseTypeOptions"
    :loading="loading"
    item-title="text"
    v-bind="$attrs"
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
import api from "@/api-legacy/functional-use-types-api"

export default {
  name: "FunctionalUseTypeSelect",
  data: () => ({
    functionalUseTypeOptions: [],
    loading: false,
  }),
  computed: {
    isEditing() {
      return this.$route.path.includes("/edit")
    },
  },
  mounted() {
    this.getFunctionalUseTypes()
  },
  methods: {
    getFunctionalUseTypes() {
      this.loading = true
      return api
        .getAll()
        .then(({ data }) => {
          this.functionalUseTypeOptions = data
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
