<template>
  <v-select
    label="Decription type"
    :items="descriptionTypeOptions"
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
import api from "@/api-legacy/description-types-api"

export default {
  name: "DescriptionTypeSelect",
  data: () => ({
    descriptionTypeOptions: [],
    loading: false,
  }),
  computed: {
    isEditing() {
      return this.$route.path.includes("/edit")
    },
  },
  mounted() {
    this.getDescriptionTypeOptions()
  },
  methods: {
    getDescriptionTypeOptions() {
      this.loading = true
      return api
        .getAll()
        .then(({ data }) => {
          this.descriptionTypeOptions = data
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
