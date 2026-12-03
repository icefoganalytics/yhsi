<template>
  <v-card
    class="default mb-0"
    tag="section"
  >
    <v-card-title
      class="mb-0 text-headline-small"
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
              density="compact"
              variant="outlined"
              hide-details
              bg-color="white"
            ></FunctionalUseTypeSelect>
          </v-col>
          <v-col cols="8">
            <FunctionalTypeSelect
              v-model="functionalUse.functionalTypeId"
              readonly
              density="compact"
              variant="outlined"
              hide-details
              bg-color="white"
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
    modelValue: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    functionalUses() {
      return this.modelValue
    },
  },
}
</script>

<style scoped></style>
