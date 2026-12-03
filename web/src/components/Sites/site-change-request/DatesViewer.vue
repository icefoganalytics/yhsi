<template>
  <div class="px-5 py-3">
    <h3>Dates</h3>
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
            ></DateTypesSelect>
          </v-col>
          <v-col cols="6">
            <v-text-field
              :model-value="date.details"
              label="Details"
              readonly
            ></v-text-field>
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="6">
            <v-text-field
              v-model="date.fromDate"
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
              v-model="date.toDate"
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
  </div>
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
