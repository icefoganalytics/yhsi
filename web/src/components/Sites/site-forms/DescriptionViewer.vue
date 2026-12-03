<template>
  <v-card
    tag="section"
    outlined
    tile
  >
    <v-card-title
      class="mb-0 text-h4"
      tag="h2"
      >Description</v-card-title
    >
    <v-card-text tag="section">
      <DescriptionsViewer :value="place.descriptions"></DescriptionsViewer>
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
          >There are pending site change requests against this site's description information.</span
        >
      </v-tooltip>
    </v-card-actions>
  </v-card>
</template>

<script>
import { mapGetters } from "vuex"

import DescriptionsViewer from "@/components/Sites/site-forms/descriptions/DescriptionsViewer.vue"

export default {
  name: "DescriptionViewer",
  components: { DescriptionsViewer },
  props: {
    placeId: {
      type: [Number, String],
      required: true,
    },
  },
  computed: {
    ...mapGetters({
      place: "places/place",
    }),
  },
}
</script>
