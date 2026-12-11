<template>
  <v-select
    :readonly="!isEditing"
    label="Revision Type"
    :items="revisionLogTypeOptions"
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
import api from "@/api-legacy/revision-log-types-api"

export default {
  name: "RevisionLogTypeSelect",
  data: () => ({
    revisionLogTypeOptions: [],
    loading: false,
  }),
  computed: {
    isEditing() {
      return this.$route.path.includes("/edit")
    },
  },
  mounted() {
    this.getRevisionLogTypeOptions()
  },
  methods: {
    getRevisionLogTypeOptions() {
      this.loading = true
      return api
        .getAll()
        .then(({ data }) => {
          this.revisionLogTypeOptions = data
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
