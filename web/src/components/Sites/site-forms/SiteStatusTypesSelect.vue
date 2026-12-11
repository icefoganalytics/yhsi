<template>
  <v-select
    label="Site status"
    :items="siteStatusTypeOptions"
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
import api from "@/api-legacy/site-status-types-api"

export default {
  name: "SiteStatusTypesSelect",
  data: () => ({
    siteStatusTypeOptions: [],
    loading: false,
  }),
  computed: {
    isEditing() {
      return this.$route.path.includes("/edit") || this.$route.path.includes("/create")
    },
  },
  mounted() {
    this.getSiteStatusTypes()
  },
  methods: {
    getSiteStatusTypes() {
      this.loading = true
      return api
        .getAll()
        .then(({ data }) => {
          this.siteStatusTypeOptions = data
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
