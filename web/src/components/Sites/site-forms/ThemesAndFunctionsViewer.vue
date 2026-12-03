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
      >Themes &amp; Function</v-card-title
    >
    <v-card-text tag="section">
      <v-col cols="12">
        <v-textarea
          v-model="place.yHSThemes"
          label="YHS Themes"
          readonly
          dense
          rows="4"
          outlined
          hide-details
          background-color="white"
        ></v-textarea>
      </v-col>
      <v-col cols="12">
        <ThemesViewer v-model="place.themes"></ThemesViewer>
      </v-col>
      <v-col cols="12">
        <FunctionalUsesViewer
          v-model="place.functionalUses"
          :place-id="placeId"
        ></FunctionalUsesViewer>
      </v-col>
      <v-col cols="6">
        <v-textarea
          v-model="place.currentUseComment"
          label="YHS Current Use"
          readonly
          dense
          outlined
          background-color="white"
          hide-details
        ></v-textarea>
      </v-col>
      <v-col cols="6">
        <v-textarea
          v-model="place.yHSPastUse"
          label="YHS Past Use"
          readonly
          dense
          outlined
          hide-details
          background-color="white"
        ></v-textarea>
      </v-col>
    </v-card-text>
    <v-card-actions>
      <v-spacer></v-spacer>
      <v-tooltip left>
        <template #activator="{ on, attrs }">
          <div v-on="on">
            <v-btn
              class="my-0"
              color="primary"
              disabled
              >Save</v-btn
            >
          </div> </template
        ><span
          >There are pending site change requests against this site's themes and functions.</span
        >
      </v-tooltip>
    </v-card-actions>
  </v-card>
</template>

<script>
import FunctionalUsesViewer from "@/components/Sites/site-forms/themes-and-functions/FunctionalUsesViewer.vue"
import ThemesViewer from "@/components/Sites/site-forms/themes-and-functions/ThemesViewer.vue"
import { usePlace } from "@/use/use-place"

export default {
  name: "ThemesAndFunctions",
  components: { FunctionalUsesViewer, ThemesViewer },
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
