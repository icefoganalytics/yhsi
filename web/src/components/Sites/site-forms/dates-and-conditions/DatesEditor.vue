<template>
  <v-card
    tag="section"
    class="default mb-4"
  >
    <v-card-text tag="form">
      <h3>Dates</h3>
      <div v-if="!dates.length">No dates found.</div>
      <div
        v-for="(date, i) in dates"
        :key="i"
      >
        <v-row>
          <v-col cols="5">
            <DateTypesSelect
              v-model="date.type"
              dense
              outlined
              background-color="white"
              hide-details
            />
          </v-col>
          <v-col cols="5">
            <v-text-field
              v-model="date.details"
              :readonly="!isEditing"
              label="Details"
              dense
              outlined
              background-color="white"
              hide-details
            />
          </v-col>
          <v-col cols="2">
            <v-btn
              v-if="isEditing"
              color="warning"
              x-small
              fab
              class="my-0"
              @click="removeDate(i)"
            >
              <v-icon>mdi-close</v-icon>
            </v-btn>
          </v-col>
        </v-row>
        <v-row>
          <v-col cols="5">
            <DateField
              v-model="date.fromDate"
              label="From date"
              :menu-props="{ left: true, nudgeTop: 26 }"
              outlined
              dense
              hide-details
              background-color="white"
            />
          </v-col>
          <v-col col="5">
            <DateField
              v-model="date.toDate"
              label="To date"
              :menu-props="{ left: true, nudgeTop: 26 }"
              outlined
              dense
              hide-details
              background-color="white"
            />
          </v-col>
          <v-col cols="2" />
        </v-row>
        <v-row
          v-if="i < dates.length - 1"
          class="my-0"
        >
          <v-col cols="10">
            <v-divider class="black" />
          </v-col>
        </v-row>
      </div>
    </v-card-text>
    <v-card-actions v-if="isEditing">
      <v-btn
        class="my-0"
        color="primary"
        @click="addDate"
      >
        Add date
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import DateField from "@/components/DateField.vue"
import DateTypesSelect from "@/components/Sites/site-forms/DateTypesSelect.vue"

export default {
  name: "DatesEditor",
  components: {
    DateField,
    DateTypesSelect,
  },
  props: {
    value: {
      type: Array,
      default: () => [],
    },
    placeId: {
      type: [String, Number],
      required: true,
    },
  },
  computed: {
    dates() {
      return this.value
    },
    isEditing() {
      return this.$route.path.includes("/edit")
    },
  },
  watch: {},
  methods: {
    addDate() {
      this.dates.push({
        placeId: this.placeId,
        type: 1,
        fromDate: "1900-01-01",
        toDate: "1901-01-01",
      })
    },
    removeDate(index) {
      this.dates.splice(index, 1)
    },
  },
}
</script>

<style scoped></style>
