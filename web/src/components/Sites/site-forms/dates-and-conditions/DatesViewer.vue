<template>
  <v-card
    class="default mb-4"
    tag="section"
  >
    <v-card-title
      class="mb-0 text-headline-small"
      tag="h3"
      >Dates</v-card-title
    >
    <v-card-text tag="form">
      <template v-if="dates.length === 0"><span>No dates</span></template>
      <template v-else>
        <div
          v-for="(date, i) in dates"
          :key="i"
        >
          <v-row>
            <v-col cols="6">
              <DateTypesSelect
                :model-value="date.type"
                readonly
                density="compact"
                variant="outlined"
                bg-color="white"
                hide-details
              ></DateTypesSelect>
            </v-col>
            <v-col cols="6">
              <v-text-field
                :model-value="date.details"
                label="Details"
                readonly
                density="compact"
                variant="outlined"
                hide-details
                bg-color="white"
              ></v-text-field>
            </v-col>
          </v-row>
          <v-row>
            <v-col cols="6">
              <v-text-field
                :model-value="date.fromDate"
                label="From date"
                append-icon="mdi-calendar"
                readonly
                variant="outlined"
                density="compact"
                hide-details
                bg-color="white"
              ></v-text-field>
            </v-col>
            <v-col cols="6">
              <v-text-field
                :model-value="date.toDate"
                label="To date"
                append-icon="mdi-calendar"
                readonly
                variant="outlined"
                density="compact"
                hide-details
                bg-color="white"
              ></v-text-field>
            </v-col>
          </v-row>
          <v-row
            class="my-0"
            v-if="i < dates.length - 1"
          >
            <v-col cols="12">
              <v-divider class="bg-black"></v-divider>
            </v-col>
          </v-row>
        </div>
      </template>
    </v-card-text>
  </v-card>
</template>

<script>
import DateTypesSelect from "@/components/Sites/site-forms/DateTypesSelect.vue"

export default {
  name: "DatesViewer",
  components: { DateTypesSelect },
  props: {
    modelValue: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    dates() {
      return this.modelValue
    },
  },
}
</script>

<style scoped></style>
