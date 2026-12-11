<template>
  <v-select
    label="Category of Property"
    :items="ownershipTypeOptions"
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
import api from "@/api-legacy/ownership-types-api"

export default {
  name: "OwnershipTypesSelect",
  data: () => ({
    ownershipTypeOptions: [],
    loading: false,
  }),
  computed: {
    isEditing() {
      return this.$route.path.includes("/edit")
    },
  },
  mounted() {
    this.getOwnershipTypeOptions()
  },
  methods: {
    getOwnershipTypeOptions() {
      this.loading = true
      return api
        .getAll()
        .then(({ data }) => {
          this.ownershipTypeOptions = data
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
