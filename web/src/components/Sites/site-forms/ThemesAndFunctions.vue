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
      Themes &amp; Function
    </v-card-title>
    <v-card-text tag="section">
      <v-row>
        <v-col cols="12">
          <v-textarea
            v-model="place.yHSThemes"
            label="YHS Themes"
            density="compact"
            rows="4"
            variant="outlined"
            hide-details
            bg-color="white"
            :readonly="!isEditing"
          />
        </v-col>

        <v-col cols="12">
          <ThemesEditor
            v-model="place.themes"
            :place-id="placeId"
          />
        </v-col>

        <v-col cols="12">
          <FunctionalUsesEditor
            v-model="place.functionalUses"
            :place-id="placeId"
          />
        </v-col>
        <v-col cols="6">
          <v-textarea
            v-model="place.currentUseComment"
            label="YHS Current Use"
            density="compact"
            variant="outlined"
            bg-color="white"
            hide-details
            :readonly="!isEditing"
          />
        </v-col>
        <v-col cols="6">
          <v-textarea
            v-model="place.yHSPastUse"
            label="YHS Past Use"
            density="compact"
            variant="outlined"
            hide-details
            bg-color="white"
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
  </v-card>
</template>

<script>
import { pick } from "lodash"

import FunctionalUsesEditor from "@/components/Sites/site-forms/themes-and-functions/FunctionalUsesEditor.vue"
import ThemesEditor from "@/components/Sites/site-forms/themes-and-functions/ThemesEditor.vue"
import { usePlace } from "@/use-legacy/use-place"

export default {
  name: "ThemesAndFunctions",
  components: { FunctionalUsesEditor, ThemesEditor },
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
        "themes",
        "functionalUses",
        "currentUseComment",
        "yHSPastUse",
        "yHSThemes",
      ])

      return this.savePlace(data)
    },
  },
}
</script>
