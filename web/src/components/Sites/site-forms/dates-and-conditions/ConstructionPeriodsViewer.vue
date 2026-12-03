<template>
  <v-card
    class="default mb-4"
    tag="section"
  >
    <v-card-title
      class="mb-0 text-headline-small"
      tag="h3"
      >Construction Periods</v-card-title
    >
    <v-card-text tag="form">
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
              label=""
              density="compact"
              variant="outlined"
              hide-details
              bg-color="white"
            ></ConstructionPeriodTypesSelect>
          </v-col>
        </v-row>
      </template>
    </v-card-text>
  </v-card>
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
