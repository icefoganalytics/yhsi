<template>
  <v-select
    :readonly="!isEditing"
    label="Owner Consent"
    :items="ownerConsentTypeOptions"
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
import api from "@/api-legacy/owner-consent-types-api"

export default {
  name: "OwnerConsentTypeSelect",
  data: () => ({
    ownerConsentTypeOptions: [],
    loading: false,
  }),
  computed: {
    isEditing() {
      return this.$route.path.includes("/edit") || this.$route.path.includes("/create")
    },
  },
  mounted() {
    this.getOwnerConsentTypeOptions()
  },
  methods: {
    getOwnerConsentTypeOptions() {
      this.loading = true
      return api
        .getAll()
        .then(({ data }) => {
          this.ownerConsentTypeOptions = data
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
