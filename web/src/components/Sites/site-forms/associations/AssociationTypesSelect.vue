<template>
  <v-select
    label="Association type"
    :items="associationTypeOptions"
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
import api from "@/api-legacy/association-types-api"

export default {
  name: "AssociationTypesSelect",
  components: {},
  props: {},
  data: () => ({
    associationTypeOptions: [],
    loading: false,
  }),
  computed: {},
  watch: {},
  mounted() {
    this.getAssociationTypeOptions()
  },
  methods: {
    getAssociationTypeOptions() {
      this.loading = true
      return api
        .getAll()
        .then(({ data }) => {
          this.associationTypeOptions = data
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
