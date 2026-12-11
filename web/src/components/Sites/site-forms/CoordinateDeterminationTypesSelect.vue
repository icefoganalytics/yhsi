<template>
  <v-select
    label="Coordinate determination"
    :items="coordinateDeterminationTypeOptions"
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
import api from "@/api-legacy/coordinate-determination-types-api"

export default {
  name: "CoordinateDeterminationTypesSelect",
  data: () => ({
    coordinateDeterminationTypeOptions: [],
    loading: false,
  }),
  computed: {
    isEditing() {
      return this.$route.path.includes("/edit") || this.$route.path.includes("/create")
    },
  },
  mounted() {
    this.getCoordinateDeterminationTypes()
  },
  methods: {
    getCoordinateDeterminationTypes() {
      this.loading = true
      return api
        .getAll()
        .then(({ data }) => {
          this.coordinateDeterminationTypeOptions = data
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
