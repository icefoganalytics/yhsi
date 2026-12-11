<template>
  <v-select
    label="Contributing resources"
    :items="contributingResourceTypeOptions"
    :loading="loading"
    multiple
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
import api from "@/api-legacy/contributing-resource-types-api"

export default {
  name: "ContributingResourceTypesSelect",
  data: () => ({
    contributingResourceTypeOptions: [],
    loading: false,
  }),
  computed: {
    isEditing() {
      return this.$route.path.includes("/edit")
    },
  },
  mounted() {
    this.getRecordTypes()
  },
  methods: {
    getRecordTypes() {
      this.loading = true
      return api
        .getAll()
        .then(({ data }) => {
          this.contributingResourceTypeOptions = data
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
