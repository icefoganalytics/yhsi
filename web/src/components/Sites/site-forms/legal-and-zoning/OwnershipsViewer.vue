<template>
  <v-card
    class="default mb-0"
    tag="section"
  >
    <v-card-title
      class="mb-0 text-headline-small"
      tag="h3"
      >Ownerships</v-card-title
    >
    <v-card-text tag="form">
      <template v-if="ownerships.length === 0"><span>No ownerships</span></template>
      <template v-else>
        <v-row
          v-for="(ownership, i) in ownerships"
          :key="i"
        >
          <v-col cols="6">
            <OwnershipTypesSelect
              v-model="ownership.ownershipType"
              readonly
              density="compact"
              variant="outlined"
              bg-color="white"
              hide-details
            ></OwnershipTypesSelect>
          </v-col>
          <v-col cols="6">
            <v-text-field
              v-model="ownership.comments"
              label="Comments"
              readonly
              density="compact"
              variant="outlined"
              bg-color="white"
              hide-details
            ></v-text-field>
          </v-col>
        </v-row>
      </template>
    </v-card-text>
  </v-card>
</template>

<script>
import OwnershipTypesSelect from "@/components/Sites/site-forms/legal-and-zoning/OwnershipTypesSelect.vue"

export default {
  name: "OwnershipsEditor",
  components: {
    OwnershipTypesSelect,
  },
  props: {
    modelValue: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    ownerships() {
      return this.modelValue
    },
  },
}
</script>

<style scoped></style>
