<template>
  <v-card
    class="mb-0"
    tag="section"
    outlined
    tile
  >
    <v-card-title
      class="mb-0 text-h4"
      tag="h2"
      >Dates &amp; Condition</v-card-title
    >
    <v-card-text>
      <DatesViewer :value="place.dates"></DatesViewer>
      <ConstructionPeriodsViewer :value="place.constructionPeriods"></ConstructionPeriodsViewer>
      <v-card
        class="default"
        tag="section"
      >
        <v-card-title
          class="mb-0 text-h6"
          tag="h3"
          >Conditions</v-card-title
        >
        <v-card-text>
          <v-row>
            <v-col cols="6">
              <ConditionTypesSelect
                :value="place.floorCondition"
                label="Floor condition"
                readonly
                dense
                outlined
                background-color="white"
              ></ConditionTypesSelect>
              <ConditionTypesSelect
                :value="place.roofCondition"
                label="Roof condition"
                readonly
                dense
                outlined
                background-color="white"
              ></ConditionTypesSelect>
              <ConditionTypesSelect
                :value="place.wallCondition"
                label="Wall condition"
                readonly
                dense
                outlined
                background-color="white"
              ></ConditionTypesSelect>
              <ConditionTypesSelect
                :value="place.doorCondition"
                label="Door condition"
                readonly
                dense
                outlined
                background-color="white"
              ></ConditionTypesSelect>
            </v-col>
            <v-col cols="6">
              <SiteStatusTypesSelect
                :value="place.siteStatus"
                readonly
                dense
                outlined
                background-color="white"
              ></SiteStatusTypesSelect>
              <v-text-field
                :value="place.buildingSize"
                readonly
                label="Building size"
                dense
                outlined
                background-color="white"
              ></v-text-field>
              <v-text-field
                :value="place.resourceType"
                readonly
                label="All other resource types"
                dense
                outlined
                background-color="white"
              ></v-text-field>
              <v-textarea
                :value="place.conditionComment"
                readonly
                label="Condition notes"
                dense
                outlined
                background-color="white"
              ></v-textarea>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </v-card-text>
    <v-card-actions>
      <v-spacer></v-spacer>
      <v-tooltip left>
        <template #activator="{ on, attrs }">
          <div v-on="on">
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
import { usePlace } from "@/use/use-place"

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
