<template>
  <v-card
    tag="section"
    class="default mb-4"
  >
    <v-card-text tag="form">
      <h3>Construction Periods</h3>
      <v-row
        v-for="(constructionPeriod, i) in constructionPeriods"
        :key="i"
      >
        <v-col cols="10">
          <ConstructionPeriodTypesSelect
            v-model="constructionPeriod.type"
            label=""
            density="compact"
            variant="outlined"
            hide-details
            bg-color="white"
          />
        </v-col>
        <v-col cols="2">
          <v-btn
            v-if="isEditing"
            title="Remove"
            color="warning"
            size="x-small"
            icon
            class="my-0"
            @click="removePeriod(i)"
          >
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-col>
      </v-row>
    </v-card-text>
    <v-card-actions>
      <v-btn
        v-if="isEditing"
        class="my-0"
        color="primary"
        @click="addPeriod"
      >
        Add construction period
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import ConstructionPeriodTypesSelect from "@/components/Sites/site-forms/ConstructionPeriodTypesSelect.vue"

export default {
  name: "ConstructionPeriodsEditor",
  components: {
    ConstructionPeriodTypesSelect,
  },
  props: {
    modelValue: {
      type: Array,
      default: () => [],
    },
    placeId: {
      type: [String, Number],
      required: true,
    },
  },
  data: () => ({}),
  computed: {
    constructionPeriods() {
      return this.modelValue
    },
    isEditing() {
      return this.$route.path.includes("/edit")
    },
  },
  watch: {},
  mounted() {},
  methods: {
    addPeriod() {
      this.constructionPeriods.push({ placeId: this.placeId, type: 2 })
    },
    removePeriod(index) {
      this.constructionPeriods.splice(index, 1)
    },
  },
}
</script>

<style scoped></style>
