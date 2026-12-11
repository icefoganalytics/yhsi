<template>
  <v-select
    :readonly="!isEditing"
    label="Link Type"
    :items="webLinkTypeOptions"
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
import api from "@/api-legacy/web-link-types-api"

export default {
  name: "WebLinkTypeSelect",
  data: () => ({
    webLinkTypeOptions: [],
    loading: false,
  }),
  computed: {
    isEditing() {
      return this.$route.path.includes("/edit")
    },
  },
  mounted() {
    this.getWebLinkTypeOptions()
  },
  methods: {
    getWebLinkTypeOptions() {
      this.loading = true
      return api
        .getAll()
        .then(({ data }) => {
          this.webLinkTypeOptions = data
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
