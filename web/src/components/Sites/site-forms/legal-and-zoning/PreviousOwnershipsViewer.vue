<template>
  <v-card
    class="default mb-0"
    tag="section"
  >
    <v-card-title
      class="mb-0 text-headline-small"
      tag="h3"
      >Previous Ownerships</v-card-title
    >
    <v-card-text tag="form">
      <template v-if="previousOwnerships.length === 0"
        ><span>No previous ownerships</span></template
      >
      <template v-else>
        <v-row
          v-for="(previousOwnership, i) in previousOwnerships"
          :key="i"
        >
          <v-col cols="6">
            <v-text-field
              v-model="previousOwnership.ownershipDate"
              label="Dates"
              readonly
              density="compact"
              variant="outlined"
              bg-color="white"
              hide-details
            ></v-text-field>
          </v-col>
          <v-col cols="6">
            <v-text-field
              v-model="previousOwnership.ownershipNumber"
              label="Title number"
              readonly
              density="compact"
              variant="outlined"
              bg-color="white"
              hide-details
            ></v-text-field>
          </v-col>
          <v-col cols="12">
            <v-text-field
              v-model="previousOwnership.ownershipName"
              label="Names"
              readonly
              density="compact"
              variant="outlined"
              bg-color="white"
              hide-details
            ></v-text-field>
          </v-col>
          <v-col
            v-if="i < previousOwnerships.length - 1"
            cols="12"
          >
            <v-divider class="bg-black"></v-divider>
          </v-col>
        </v-row>
      </template>
    </v-card-text>
  </v-card>
</template>

<script>
export default {
  name: "PreviousOwnershipsEditor",
  props: {
    modelValue: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    previousOwnerships() {
      return this.modelValue
    },
  },
}
</script>

<style scoped></style>
