<template>
  <v-card
    class="default mb-4"
    tag="section"
  >
    <v-card-title
      class="mb-0 text-h6"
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
                :value="date.type"
                readonly
                dense
                outlined
                background-color="white"
                hide-details
              ></DateTypesSelect>
            </v-col>
            <v-col cols="6">
              <v-text-field
                :value="date.details"
                label="Details"
                readonly
                dense
                outlined
                hide-details
                background-color="white"
              ></v-text-field>
            </v-col>
          </v-row>
          <v-row>
            <v-col cols="6">
              <v-text-field
                :value="date.fromDate"
                label="From date"
                append-icon="mdi-calendar"
                readonly
                outlined
                dense
                hide-details
                background-color="white"
              ></v-text-field>
            </v-col>
            <v-col cols="6">
              <v-text-field
                :value="date.toDate"
                label="To date"
                append-icon="mdi-calendar"
                readonly
                outlined
                dense
                hide-details
                background-color="white"
              ></v-text-field>
            </v-col>
          </v-row>
          <v-row
            class="my-0"
            v-if="i < dates.length - 1"
          >
            <v-col cols="12">
              <v-divider class="black"></v-divider>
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
    value: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    dates() {
      return this.value
    },
  },
}
</script>

<style scoped></style>
