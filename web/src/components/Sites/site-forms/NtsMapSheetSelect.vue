<template>
  <v-autocomplete
    label="NTS map sheet"
    :items="ntsMapSheetOptions"
    item-title="name"
    item-value="name"
    :loading="loading"
    v-bind="$attrs"
    :readonly="!isEditing"
    clearable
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
  </v-autocomplete>
</template>

<script>
import api from "@/api-legacy/nts-map-sheets-api"

export default {
  name: "NtsMapSheetSelect",
  data: () => ({
    ntsMapSheetOptions: [],
    loading: false,
  }),
  computed: {
    isEditing() {
      return this.$route.path.includes("/edit") || this.$route.path.includes("/create")
    },
  },
  mounted() {
    this.getNtsMapSheets()
  },
  methods: {
    getNtsMapSheets() {
      this.loading = true
      return api
        .getAll()
        .then(({ data }) => {
          this.ntsMapSheetOptions = data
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
