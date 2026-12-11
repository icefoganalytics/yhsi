<template>
  <v-select
    label="Association"
    :items="firstNationAssociationTypeOptions"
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
import api from "@/api-legacy/first-nation-association-types-api"

export default {
  name: "FirstNationAssociationTypesSelect",
  components: {},
  props: {},
  data: () => ({
    firstNationAssociationTypeOptions: [],
    loading: false,
  }),
  computed: {},
  watch: {},
  mounted() {
    this.getFirstNationAssociationTypeOptions()
  },
  methods: {
    getFirstNationAssociationTypeOptions() {
      this.loading = true
      return api
        .getAll()
        .then(({ data }) => {
          this.firstNationAssociationTypeOptions = data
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
