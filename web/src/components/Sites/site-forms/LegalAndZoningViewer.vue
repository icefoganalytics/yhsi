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
      >Legal &amp; Zoning</v-card-title
    >
    <v-card-text tag="section">
      <OwnershipsViewer :model-value="place.ownerships"></OwnershipsViewer>
      <v-divider class="my-3"></v-divider>
      <v-row>
        <v-col cols="6">
          <v-text-field
            :model-value="place.zoning"
            label="Zoning"
            readonly
            density="compact"
            variant="outlined"
            bg-color="white"
            hide-details
          ></v-text-field>
        </v-col>
        <v-col cols="6">
          <v-text-field
            :model-value="place.townSiteMapNumber"
            label="Town site map number"
            readonly
            density="compact"
            variant="outlined"
            bg-color="white"
            hide-details
          ></v-text-field>
        </v-col>
      </v-row>
      <v-row>
        <v-col cols="6">
          <v-text-field
            :model-value="place.siteDistrictNumber"
            label="Site district"
            readonly
            density="compact"
            variant="outlined"
            bg-color="white"
            hide-details
          ></v-text-field>
        </v-col>
        <v-col cols="6">
          <v-text-field
            :model-value="place.groupYHSI"
            label="Group YHSI"
            readonly
            density="compact"
            variant="outlined"
            bg-color="white"
            hide-details
          ></v-text-field>
        </v-col>
      </v-row>
      <v-row>
        <v-col cols="6">
          <v-text-field
            :model-value="place.lAGroup"
            label="Group"
            readonly
            density="compact"
            variant="outlined"
            bg-color="white"
            hide-details
          ></v-text-field>
        </v-col>
        <v-col cols="6">
          <v-text-field
            :model-value="place.lot"
            label="Lot"
            readonly
            density="compact"
            variant="outlined"
            bg-color="white"
            hide-details
          ></v-text-field>
        </v-col>
      </v-row>
      <v-row>
        <v-col cols="6">
          <v-text-field
            :model-value="place.block"
            label="Block"
            readonly
            density="compact"
            variant="outlined"
            bg-color="white"
            hide-details
          ></v-text-field>
        </v-col>
        <v-col cols="6">
          <v-text-field
            :model-value="place.planNumber"
            label="Plan number"
            readonly
            density="compact"
            variant="outlined"
            bg-color="white"
            hide-details
          ></v-text-field>
        </v-col>
      </v-row>
      <v-divider class="my-3"></v-divider>
      <PreviousOwnershipsViewer :model-value="place.previousOwnerships"></PreviousOwnershipsViewer>
    </v-card-text>
    <v-card-actions>
      <v-spacer></v-spacer>
      <v-tooltip location="left">
        <template #activator="{ props }">
          <div v-bind="props">
            <v-btn
              class="my-0"
              color="primary"
              disabled
              >Save</v-btn
            >
          </div> </template
        ><span
          >There are pending site change requests against this site's legal and zoning
          information.</span
        >
      </v-tooltip>
    </v-card-actions>
  </v-card>
</template>

<script>
import OwnershipsViewer from "@/components/Sites/site-forms/legal-and-zoning/OwnershipsViewer.vue"
import PreviousOwnershipsViewer from "@/components/Sites/site-forms/legal-and-zoning/PreviousOwnershipsViewer.vue"
import { usePlace } from "@/use-legacy/use-place"

export default {
  name: "LegalAndZoningViewer",
  components: {
    OwnershipsViewer,
    PreviousOwnershipsViewer,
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
