<template>
  <v-card
    class="mb-0"
    tag="section"
    border
    rounded="0"
    ><v-card-title
      class="mb-0 text-headline-large"
      tag="h2"
      >Location</v-card-title
    ><v-card-text
      ><v-row
        ><v-col cols="3"
          ><CommunitySelect
            v-model="place.communityId"
            readonly
            density="compact"
            variant="outlined"
            hide-details
          ></CommunitySelect></v-col
        ><v-col cols="3"
          ><v-text-field
            v-model="place.otherCommunity"
            readonly
            density="compact"
            variant="outlined"
            label="Other community"
            hide-details
          ></v-text-field></v-col
        ><v-col cols="6"
          ><v-text-field
            v-model="place.otherLocality"
            readonly
            density="compact"
            variant="outlined"
            label="Other locality"
            hide-details
          ></v-text-field></v-col
        ><v-col cols="6"
          ><v-card
            class="default mb-4"
            tag="section"
            ><v-card-title
              class="mb-0 text-headline-small"
              tag="h3"
              >Physical Address</v-card-title
            ><v-card-text
              ><v-textarea
                v-model="place.physicalAddress"
                readonly
                density="compact"
                variant="outlined"
                label="Address"
                bg-color="white"
              ></v-textarea
              ><v-text-field
                v-model="place.physicalProvince"
                readonly
                density="compact"
                variant="outlined"
                label="Province"
                bg-color="white"
              ></v-text-field
              ><v-row
                ><v-col cols="6"
                  ><v-text-field
                    v-model="place.physicalCountry"
                    readonly
                    density="compact"
                    variant="outlined"
                    label="Country"
                    bg-color="white"
                    hide-details
                  ></v-text-field></v-col
                ><v-col cols="6"
                  ><v-text-field
                    v-model="place.physicalPostalCode"
                    readonly
                    density="compact"
                    variant="outlined"
                    label="Postal code"
                    bg-color="white"
                    hide-details
                  ></v-text-field></v-col></v-row></v-card-text></v-card></v-col
        ><v-col cols="6"
          ><v-textarea
            v-model="place.previousAddress"
            readonly
            density="compact"
            variant="outlined"
            label="Previous address"
          ></v-textarea
          ><v-textarea
            v-model="place.locationContext"
            readonly
            density="compact"
            variant="outlined"
            label="Context"
          ></v-textarea></v-col
        ><v-col cols="6"
          ><v-text-field
            v-model="place.latitude"
            readonly
            density="compact"
            variant="outlined"
            label="Latitude"
          ></v-text-field
          ><v-text-field
            v-model="place.longitude"
            readonly
            density="compact"
            variant="outlined"
            label="Longitude"
          ></v-text-field
          ><CoordinateDeterminationTypesSelect
            v-model="place.coordinateDetermination"
            readonly
            density="compact"
            variant="outlined"
            hide-details
          ></CoordinateDeterminationTypesSelect
          ><v-btn
            color="secondary"
            :disabled="!showMapButton"
            @click="showMap"
            ><v-icon class="mr-2">mdi-map-marker</v-icon>Show on Map</v-btn
          ></v-col
        ><v-col cols="6"
          ><v-row
            ><v-col cols="6"
              ><v-text-field
                v-model="place.nTSMapSheet"
                readonly
                density="compact"
                variant="outlined"
                label="NTS map sheet"
              ></v-text-field></v-col
            ><v-col cols="6"
              ><v-text-field
                v-model="place.hectareArea"
                readonly
                density="compact"
                variant="outlined"
                label="Area(m2)"
              ></v-text-field></v-col></v-row
          ><v-text-field
            v-model="place.bordenNumber"
            readonly
            density="compact"
            variant="outlined"
            label="Borden number"
          ></v-text-field
          ><v-textarea
            v-model="place.locationComment"
            readonly
            density="compact"
            variant="outlined"
            label="Misc. info"
          ></v-textarea></v-col></v-row></v-card-text
    ><v-card-actions
      ><v-spacer></v-spacer
      ><v-tooltip location="left"
        ><template #activator="{ props }"
          ><div v-bind="props">
            <v-btn
              class="my-0"
              color="primary"
              disabled
              >Save</v-btn
            >
          </div></template
        ><span>There are pending site change requests against this site location.</span></v-tooltip
      ></v-card-actions
    ><map-dialog ref="map"></map-dialog
  ></v-card>
</template>

<script>
import CommunitySelect from "@/components/Sites/site-forms/CommunitySelect.vue"
import CoordinateDeterminationTypesSelect from "@/components/Sites/site-forms/CoordinateDeterminationTypesSelect.vue"
import { usePlace } from "@/use-legacy/use-place"

export default {
  name: "Location",
  components: { CommunitySelect, CoordinateDeterminationTypesSelect },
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
  data: () => ({}),
  computed: {
    showMapButton() {
      if (this.place.latitude && this.place.longitude) {
        return true
      }
      return false
    },
  },
  mounted() {},
  methods: {
    showMap() {
      this.$refs.map.show(this.place.latitude, this.place.longitude)
    },
  },
}
</script>
