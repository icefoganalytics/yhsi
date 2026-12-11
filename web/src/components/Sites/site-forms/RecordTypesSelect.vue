<template>
  <v-select
    label="Records"
    :items="recordTypeOptions"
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
import api from "@/api-legacy/record-types-api"

export default {
  name: "RecordTypesSelect",
  data: () => ({
    recordTypeOptions: [],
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
          this.recordTypeOptions = data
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
