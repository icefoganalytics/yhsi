<template>
  <v-select
    :readonly="!isEditing"
    label="Jurisdiction"
    :items="jurisdictionTypeOptions"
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
import api from "@/api-legacy/jurisdiction-types-api"

export default {
  name: "JurisdictionTypeSelect",
  data: () => ({
    jurisdictionTypeOptions: [],
    loading: false,
  }),
  computed: {
    isEditing() {
      return this.$route.path.includes("/edit") || this.$route.path.includes("/create")
    },
  },
  mounted() {
    this.getJurisdictionTypeOptions()
  },
  methods: {
    getJurisdictionTypeOptions() {
      this.loading = true
      return api
        .getAll()
        .then(({ data }) => {
          this.jurisdictionTypeOptions = data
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
