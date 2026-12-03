<template>
  <v-card
    class="default mb-0"
    tag="section"
  >
    <v-card-title
      class="mb-0 text-h6"
      tag="h3"
      >Functional Uses</v-card-title
    >
    <v-card-text tag="form">
      <template v-if="functionalUses.length === 0"><span>No functional uses</span></template>
      <template v-else>
        <v-row
          v-for="(functionalUse, i) in functionalUses"
          :key="i"
        >
          <v-col cols="4">
            <FunctionalUseTypeSelect
              v-model="functionalUse.functionalUseType"
              readonly
              dense
              outlined
              hide-details
              background-color="white"
            ></FunctionalUseTypeSelect>
          </v-col>
          <v-col cols="8">
            <FunctionalTypeSelect
              v-model="functionalUse.functionalTypeId"
              readonly
              dense
              outlined
              hide-details
              background-color="white"
            ></FunctionalTypeSelect>
          </v-col>
        </v-row>
      </template>
    </v-card-text>
  </v-card>
</template>

<script>
import FunctionalTypeSelect from "@/components/Sites/site-forms/themes-and-functions/FunctionalTypeSelect.vue"
import FunctionalUseTypeSelect from "@/components/Sites/site-forms/themes-and-functions/FunctionalUseTypeSelect.vue"

export default {
  name: "FunctionalUsesViewer",
  components: {
    FunctionalTypeSelect,
    FunctionalUseTypeSelect,
  },
  props: {
    value: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    functionalUses() {
      return this.value
    },
  },
}
</script>

<style scoped></style>
