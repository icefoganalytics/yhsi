<template>
  <div class="px-5 py-3">
    <h3>Construction Periods</h3>
    <template v-if="constructionPeriods.length === 0"
      ><span>No construction periods</span></template
    >
    <template v-else>
      <v-row
        v-for="(constructionPeriod, i) in constructionPeriods"
        :key="i"
      >
        <v-col>
          <ConstructionPeriodTypesSelect
            :model-value="constructionPeriod.type"
            readonly
          ></ConstructionPeriodTypesSelect>
        </v-col>
      </v-row>
    </template>
  </div>
</template>

<script>
import ConstructionPeriodTypesSelect from "@/components/Sites/site-forms/ConstructionPeriodTypesSelect.vue"

export default {
  name: "ConstructionPeriodsViewer",
  components: { ConstructionPeriodTypesSelect },
  props: {
    modelValue: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    constructionPeriods() {
      return this.modelValue
    },
  },
}
</script>

<style scoped></style>
