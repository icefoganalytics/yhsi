<template>
  <v-card
    class="mb-0"
    tag="section"
    border
    rounded="0"
  >
    <v-card-title
      class="mb-0 text-headline-large"
      tag="h2"
    >
      Dates &amp; Condition
    </v-card-title>
    <v-card-text>
      <DatesEditor
        v-model="place.dates"
        :place-id="placeId"
      />
      <ConstructionPeriodsEditor
        v-model="place.constructionPeriods"
        :place-id="placeId"
      />
      <v-card
        class="default"
        tag="section"
      >
        <v-card-text>
          <h3>Conditions</h3>
          <v-row>
            <v-col cols="6">
              <ConditionTypesSelect
                v-model="place.floorCondition"
                label="Floor condition"
                density="compact"
                variant="outlined"
                bg-color="white"
              />
              <ConditionTypesSelect
                v-model="place.roofCondition"
                label="Roof condition"
                density="compact"
                variant="outlined"
                bg-color="white"
              />
              <ConditionTypesSelect
                v-model="place.wallCondition"
                label="Wall condition"
                density="compact"
                variant="outlined"
                bg-color="white"
              />
              <ConditionTypesSelect
                v-model="place.doorCondition"
                label="Door condition"
                density="compact"
                variant="outlined"
                bg-color="white"
              />
            </v-col>
            <v-col cols="6">
              <SiteStatusTypesSelect
                v-model="place.siteStatus"
                density="compact"
                variant="outlined"
                bg-color="white"
              />

              <v-text-field
                v-model="place.buildingSize"
                label="Building size"
                density="compact"
                variant="outlined"
                bg-color="white"
                :readonly="!isEditing"
              />

              <v-text-field
                v-model="place.resourceType"
                label="All other resource types"
                density="compact"
                variant="outlined"
                bg-color="white"
                :readonly="!isEditing"
              />

              <v-textarea
                v-model="place.conditionComment"
                label="Condition notes"
                density="compact"
                variant="outlined"
                bg-color="white"
                :readonly="!isEditing"
              />
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </v-card-text>
    <v-card-actions>
      <v-spacer />
      <v-btn
        v-if="isEditing"
        class="my-0"
        color="primary"
        @click="saveChanges"
      >
        Save
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import { pick } from "lodash"

import ConditionTypesSelect from "@/components/Sites/site-forms/ConditionTypesSelect.vue"
import ConstructionPeriodsEditor from "@/components/Sites/site-forms/dates-and-conditions/ConstructionPeriodsEditor.vue"
import DatesEditor from "@/components/Sites/site-forms/dates-and-conditions/DatesEditor.vue"
import SiteStatusTypesSelect from "@/components/Sites/site-forms/SiteStatusTypesSelect.vue"
import { usePlace } from "@/use-legacy/use-place"

export default {
  name: "DatesAndConditions",
  components: {
    ConditionTypesSelect,
    ConstructionPeriodsEditor,
    DatesEditor,
    SiteStatusTypesSelect,
  },
  props: {
    placeId: {
      type: [Number, String],
      required: true,
    },
  },
  setup() {
    const { place, save: savePlace } = usePlace()
    return { place, savePlace }
  },
  data: () => ({}),
  computed: {
    isEditing() {
      return this.$route.path.includes("/edit")
    },
  },
  mounted() {},
  methods: {
    saveChanges() {
      const data = pick(this.place, [
        "buildingSize",
        "conditionComment",
        "constructionPeriods",
        "dates",
        "doorCondition",
        "floorCondition",
        "resourceType",
        "roofCondition",
        "siteStatus",
        "wallCondition",
      ])

      return this.savePlace(data)
    },
  },
}
</script>
