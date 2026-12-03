<template>
  <div class="px-5 py-3">
    <h3>Functional Uses</h3>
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
  </div>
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
