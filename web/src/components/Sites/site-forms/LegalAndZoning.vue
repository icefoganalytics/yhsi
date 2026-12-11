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
      Legal &amp; Zoning
    </v-card-title>
    <v-card-text tag="section">
      <OwnershipsEditor
        v-model="place.ownerships"
        :place-id="placeId"
      />
      <v-divider class="my-3" />
      <v-row>
        <v-col cols="6">
          <v-text-field
            v-model="place.zoning"
            label="Zoning"
            density="compact"
            variant="outlined"
            bg-color="white"
            hide-details
            :readonly="!isEditing"
          />
        </v-col>
        <v-col cols="6">
          <v-text-field
            v-model="place.townSiteMapNumber"
            label="Town site map number"
            density="compact"
            variant="outlined"
            bg-color="white"
            hide-details
            :readonly="!isEditing"
          />
        </v-col>
      </v-row>
      <v-row>
        <v-col cols="6">
          <v-text-field
            v-model="place.siteDistrictNumber"
            label="Site district"
            density="compact"
            variant="outlined"
            bg-color="white"
            hide-details
            :readonly="!isEditing"
          />
        </v-col>
        <v-col cols="6">
          <v-text-field
            v-model="place.groupYHSI"
            label="Group YHSI"
            density="compact"
            variant="outlined"
            bg-color="white"
            hide-details
            :readonly="!isEditing"
          />
        </v-col>
      </v-row>
      <v-row>
        <v-col cols="6">
          <v-text-field
            v-model="place.lAGroup"
            label="Group"
            density="compact"
            variant="outlined"
            bg-color="white"
            hide-details
            :readonly="!isEditing"
          />
        </v-col>
        <v-col cols="6">
          <v-text-field
            v-model="place.lot"
            label="Lot"
            density="compact"
            variant="outlined"
            bg-color="white"
            hide-details
            :readonly="!isEditing"
          />
        </v-col>
      </v-row>
      <v-row>
        <v-col cols="6">
          <v-text-field
            v-model="place.block"
            label="Block"
            density="compact"
            variant="outlined"
            bg-color="white"
            hide-details
            :readonly="!isEditing"
          />
        </v-col>

        <v-col cols="6">
          <v-text-field
            v-model="place.planNumber"
            label="Plan number"
            density="compact"
            variant="outlined"
            bg-color="white"
            hide-details
            :readonly="!isEditing"
          />
        </v-col>
      </v-row>

      <v-divider class="my-3" />

      <PreviousOwnershipsEditor
        v-model="place.previousOwnerships"
        :place-id="placeId"
      />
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

import OwnershipsEditor from "@/components/Sites/site-forms/legal-and-zoning/OwnershipsEditor.vue"
import PreviousOwnershipsEditor from "@/components/Sites/site-forms/legal-and-zoning/PreviousOwnershipsEditor.vue"
import { usePlace } from "@/use-legacy/use-place"

export default {
  name: "LegalAndZoning",
  components: {
    OwnershipsEditor,
    PreviousOwnershipsEditor,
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
  computed: {
    isEditing() {
      return this.$route.path.includes("/edit")
    },
  },
  methods: {
    saveChanges() {
      const data = pick(this.place, [
        "block",
        "groupYHSI",
        "lAGroup",
        "lot",
        "planNumber",
        "siteDistrictNumber",
        "townSiteMapNumber",
        "zoning",
        "ownerships",
        "previousOwnerships",
      ])

      return this.savePlace(data)
    },
  },
}
</script>
