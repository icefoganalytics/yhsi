<template>
  <v-card
    class="mb-0"
    tag="section"
    outlined
    tile
    ><v-card-title
      class="mb-0 text-h4"
      tag="h2"
      >Location</v-card-title
    ><v-card-text
      ><v-row
        ><v-col cols="3"
          ><CommunitySelect
            v-model="place.communityId"
            readonly
            dense
            outlined
            hide-details
          ></CommunitySelect></v-col
        ><v-col cols="3"
          ><v-text-field
            v-model="place.otherCommunity"
            readonly
            dense
            outlined
            label="Other community"
            hide-details
          ></v-text-field></v-col
        ><v-col cols="6"
          ><v-text-field
            v-model="place.otherLocality"
            readonly
            dense
            outlined
            label="Other locality"
            hide-details
          ></v-text-field></v-col
        ><v-col cols="6"
          ><v-card
            class="default mb-4"
            tag="section"
            ><v-card-title
              class="mb-0 text-h6"
              tag="h3"
              >Physical Address</v-card-title
            ><v-card-text
              ><v-textarea
                v-model="place.physicalAddress"
                readonly
                dense
                outlined
                label="Address"
                background-color="white"
              ></v-textarea
              ><v-text-field
                v-model="place.physicalProvince"
                readonly
                dense
                outlined
                label="Province"
                background-color="white"
              ></v-text-field
              ><v-row
                ><v-col cols="6"
                  ><v-text-field
                    v-model="place.physicalCountry"
                    readonly
                    dense
                    outlined
                    label="Country"
                    background-color="white"
                    hide-details
                  ></v-text-field></v-col
                ><v-col cols="6"
                  ><v-text-field
                    v-model="place.physicalPostalCode"
                    readonly
                    dense
                    outlined
                    label="Postal code"
                    background-color="white"
                    hide-details
                  ></v-text-field></v-col></v-row></v-card-text></v-card></v-col
        ><v-col cols="6"
          ><v-textarea
            v-model="place.previousAddress"
            readonly
            dense
            outlined
            label="Previous address"
          ></v-textarea
          ><v-textarea
            v-model="place.locationContext"
            readonly
            dense
            outlined
            label="Context"
          ></v-textarea></v-col
        ><v-col cols="6"
          ><v-text-field
            v-model="place.latitude"
            readonly
            dense
            outlined
            label="Latitude"
          ></v-text-field
          ><v-text-field
            v-model="place.longitude"
            readonly
            dense
            outlined
            label="Longitude"
          ></v-text-field
          ><CoordinateDeterminationTypesSelect
            v-model="place.coordinateDetermination"
            readonly
            dense
            outlined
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
                dense
                outlined
                label="NTS map sheet"
              ></v-text-field></v-col
            ><v-col cols="6"
              ><v-text-field
                v-model="place.hectareArea"
                readonly
                dense
                outlined
                label="Area(m2)"
              ></v-text-field></v-col></v-row
          ><v-text-field
            v-model="place.bordenNumber"
            readonly
            dense
            outlined
            label="Borden number"
          ></v-text-field
          ><v-textarea
            v-model="place.locationComment"
            readonly
            dense
            outlined
            label="Misc. info"
          ></v-textarea></v-col></v-row></v-card-text
    ><v-card-actions
      ><v-spacer></v-spacer
      ><v-tooltip left
        ><template #activator="{ on, attrs }"
          ><div v-on="on">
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
import { usePlace } from "@/use/use-place"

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
