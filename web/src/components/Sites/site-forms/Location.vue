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
      Location
    </v-card-title>
    <v-card-text>
      <v-row>
        <v-col cols="3">
          <CommunitySelect
            v-model="place.communityId"
            density="compact"
            variant="outlined"
            hide-details
          />
        </v-col>
        <v-col cols="3">
          <v-text-field
            v-model="place.otherCommunity"
            density="compact"
            variant="outlined"
            label="Other community"
            hide-details
            :readonly="!isEditing"
          />
        </v-col>
        <v-col cols="6">
          <v-text-field
            v-model="place.otherLocality"
            density="compact"
            variant="outlined"
            label="Other locality"
            hide-details
            :readonly="!isEditing"
          />
        </v-col>
        <v-col cols="6">
          <v-card
            class="default mb-4"
            tag="section"
          >
            <v-card-text>
              <h3>Physical Address</h3>
              <v-textarea
                v-model="place.physicalAddress"
                density="compact"
                variant="outlined"
                label="Address"
                bg-color="white"
                :readonly="!isEditing"
              />

              <v-text-field
                v-model="place.physicalProvince"
                density="compact"
                variant="outlined"
                label="Province"
                bg-color="white"
                :readonly="!isEditing"
              />
              <v-row>
                <v-col cols="6">
                  <v-text-field
                    v-model="place.physicalCountry"
                    density="compact"
                    variant="outlined"
                    label="Country"
                    bg-color="white"
                    hide-details
                    :readonly="!isEditing"
                  />
                </v-col>
                <v-col cols="6">
                  <v-text-field
                    v-model="place.physicalPostalCode"
                    density="compact"
                    variant="outlined"
                    label="Postal code"
                    bg-color="white"
                    hide-details
                    :readonly="!isEditing"
                  />
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="6">
          <v-textarea
            v-model="place.previousAddress"
            density="compact"
            variant="outlined"
            label="Previous address"
            :readonly="!isEditing"
          />
          <v-textarea
            v-model="place.locationContext"
            density="compact"
            variant="outlined"
            label="Context"
            :readonly="!isEditing"
          />
        </v-col>
        <v-col cols="6">
          <CoordinateField
            v-model="place.latitude"
            axis="latitude"
            density="compact"
            variant="outlined"
            :readonly="!isEditing"
            warn-outside-yukon
            :paired-longitude="place.longitude"
          />

          <CoordinateField
            v-model="place.longitude"
            axis="longitude"
            density="compact"
            variant="outlined"
            :readonly="!isEditing"
            warn-outside-yukon
            :paired-latitude="place.latitude"
          />
          <CoordinateDeterminationTypesSelect
            v-model="place.coordinateDetermination"
            density="compact"
            variant="outlined"
            hide-details
          />

          <v-btn
            color="secondary"
            :disabled="!showMapButton"
            @click="showMap"
            :readonly="!isEditing"
          >
            <v-icon class="mr-2"> mdi-map-marker </v-icon>
            Show on Map
          </v-btn>
        </v-col>
        <v-col cols="6">
          <v-row>
            <v-col cols="6">
              <NtsMapSheetSelect
                v-model="place.nTSMapSheet"
                density="compact"
                variant="outlined"
              />
            </v-col>
            <v-col cols="6">
              <v-text-field
                v-model="place.hectareArea"
                density="compact"
                variant="outlined"
                label="Area(m2)"
                :readonly="!isEditing"
              />
            </v-col>
          </v-row>
          <v-text-field
            v-model="place.bordenNumber"
            density="compact"
            variant="outlined"
            label="Borden number"
            :readonly="!isEditing"
          />
          <v-textarea
            v-model="place.locationComment"
            density="compact"
            variant="outlined"
            label="Misc. info"
            :readonly="!isEditing"
          />
        </v-col>
      </v-row>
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
    <map-dialog ref="map" />
  </v-card>
</template>

<script>
import { pick } from "lodash"

import CommunitySelect from "@/components/Sites/site-forms/CommunitySelect.vue"
import CoordinateDeterminationTypesSelect from "@/components/Sites/site-forms/CoordinateDeterminationTypesSelect.vue"
import CoordinateField from "@/components/CoordinateField.vue"
import NtsMapSheetSelect from "@/components/Sites/site-forms/NtsMapSheetSelect.vue"
import { usePlace } from "@/use-legacy/use-place"

export default {
  name: "Location",
  components: {
    CommunitySelect,
    CoordinateDeterminationTypesSelect,
    CoordinateField,
    NtsMapSheetSelect,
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
    showMapButton() {
      if (this.place.latitude && this.place.longitude) {
        return true
      }
      return false
    },
  },
  mounted() {},
  methods: {
    saveChanges() {
      const data = pick(this.place, [
        "bordenNumber",
        "communityId",
        "coordinateDetermination",
        "hectareArea",
        "latitude",
        "locationComment",
        "locationContext",
        "longitude",
        "nTSMapSheet",
        "otherCommunity",
        "otherLocality",
        "physicalAddress",
        "physicalCountry",
        "physicalPostalCode",
        "physicalProvince",
        "previousAddress",
      ])
      return this.savePlace(data)
    },
    showMap() {
      this.$refs.map.show(this.place.latitude, this.place.longitude)
    },
  },
}
</script>
