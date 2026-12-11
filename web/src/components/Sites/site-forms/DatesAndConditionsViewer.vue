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
      >Dates &amp; Condition</v-card-title
    >
    <v-card-text>
      <DatesViewer :model-value="place.dates"></DatesViewer>
      <ConstructionPeriodsViewer
        :model-value="place.constructionPeriods"
      ></ConstructionPeriodsViewer>
      <v-card
        class="default"
        tag="section"
      >
        <v-card-title
          class="mb-0 text-headline-small"
          tag="h3"
          >Conditions</v-card-title
        >
        <v-card-text>
          <v-row>
            <v-col cols="6">
              <ConditionTypesSelect
                :model-value="place.floorCondition"
                label="Floor condition"
                readonly
                density="compact"
                variant="outlined"
                bg-color="white"
              ></ConditionTypesSelect>
              <ConditionTypesSelect
                :model-value="place.roofCondition"
                label="Roof condition"
                readonly
                density="compact"
                variant="outlined"
                bg-color="white"
              ></ConditionTypesSelect>
              <ConditionTypesSelect
                :model-value="place.wallCondition"
                label="Wall condition"
                readonly
                density="compact"
                variant="outlined"
                bg-color="white"
              ></ConditionTypesSelect>
              <ConditionTypesSelect
                :model-value="place.doorCondition"
                label="Door condition"
                readonly
                density="compact"
                variant="outlined"
                bg-color="white"
              ></ConditionTypesSelect>
            </v-col>
            <v-col cols="6">
              <SiteStatusTypesSelect
                :model-value="place.siteStatus"
                readonly
                density="compact"
                variant="outlined"
                bg-color="white"
              ></SiteStatusTypesSelect>
              <v-text-field
                :model-value="place.buildingSize"
                readonly
                label="Building size"
                density="compact"
                variant="outlined"
                bg-color="white"
              ></v-text-field>
              <v-text-field
                :model-value="place.resourceType"
                readonly
                label="All other resource types"
                density="compact"
                variant="outlined"
                bg-color="white"
              ></v-text-field>
              <v-textarea
                :model-value="place.conditionComment"
                readonly
                label="Condition notes"
                density="compact"
                variant="outlined"
                bg-color="white"
              ></v-textarea>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </v-card-text>
    <v-card-actions>
      <v-spacer></v-spacer>
      <v-tooltip location="left">
        <template #activator="{ props }">
          <div v-bind="props">
            <v-btn
              class="my-0"
              v-if="isEditing"
              color="primary"
              disabled
              >Save</v-btn
            >
          </div> </template
        ><span
          >There are pending site change requests against this site's dates and conditions.</span
        >
      </v-tooltip>
    </v-card-actions>
    <map-dialog ref="map"></map-dialog>
  </v-card>
</template>

<script>
import ConditionTypesSelect from "@/components/Sites/site-forms/ConditionTypesSelect.vue"
import ConstructionPeriodsViewer from "@/components/Sites/site-forms/dates-and-conditions/ConstructionPeriodsViewer.vue"
import DatesViewer from "@/components/Sites/site-forms/dates-and-conditions/DatesViewer.vue"
import SiteStatusTypesSelect from "@/components/Sites/site-forms/SiteStatusTypesSelect.vue"
import { usePlace } from "@/use-legacy/use-place"

export default {
  name: "DatesAndConditionsViewer",
  components: {
    ConditionTypesSelect,
    ConstructionPeriodsViewer,
    DatesViewer,
    SiteStatusTypesSelect,
  },
  props: {
    placeId: {
      type: [Number, String],
      required: true,
    },
  },
  setup() {
    const { place } = usePlace()
    return { place }
  },
}
</script>
