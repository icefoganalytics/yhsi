<template>
  <div class="px-5 py-3">
    <h3>Historical Patterns</h3>
    <template v-if="historicalPatterns.length === 0"><span>No patterns</span></template>
    <template v-else>
      <v-row
        v-for="(historicalPattern, i) in historicalPatterns"
        :key="i"
      >
        <v-col>
          <HistoricalPatternTypesSelect
            :value="historicalPattern.historicalPatternType"
            readonly
          ></HistoricalPatternTypesSelect>
          <v-text-field
            :value="historicalPattern.comments"
            label="Comments"
            readonly
          ></v-text-field>
        </v-col>
        <v-spacer v-if="i < historicalPatterns.length - 1"></v-spacer>
      </v-row>
    </template>
  </div>
</template>

<script>
import HistoricalPatternTypesSelect from "@/components/Sites/site-forms/HistoricalPatternTypesSelect.vue"

export default {
  name: "HistoricalPatternsViewer",
  components: { HistoricalPatternTypesSelect },
  props: {
    value: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    historicalPatterns() {
      return this.value
    },
  },
}
</script>

<style scoped></style>
