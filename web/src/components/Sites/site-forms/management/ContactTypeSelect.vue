<template>
  <v-select
    :readonly="!isEditing"
    label="Type"
    :items="contactTypeOptions"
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
import api from "@/api-legacy/contact-types-api"

export default {
  name: "ContactTypeSelect",
  data: () => ({
    contactTypeOptions: [],
    loading: false,
  }),
  computed: {
    isEditing() {
      return this.$route.path.includes("/edit")
    },
  },
  mounted() {
    this.getContactTypeOptions()
  },
  methods: {
    getContactTypeOptions() {
      this.loading = true
      return api
        .getAll()
        .then(({ data }) => {
          this.contactTypeOptions = data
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
