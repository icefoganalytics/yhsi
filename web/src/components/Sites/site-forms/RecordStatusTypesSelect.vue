<template>
  <v-select
    label="Record status"
    :items="recordStatusTypeOptions"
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
import api from "@/api-legacy/record-status-types-api"

export default {
  name: "RecordStatusTypesSelect",
  data: () => ({
    recordStatusTypeOptions: [],
    loading: false,
  }),
  computed: {
    isEditing() {
      return this.$route.path.includes("/edit") || this.$route.path.includes("/create")
    },
  },
  mounted() {
    this.getRecordStatusTypes()
  },
  methods: {
    getRecordStatusTypes() {
      this.loading = true
      return api
        .getAll()
        .then(({ data }) => {
          this.recordStatusTypeOptions = data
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
