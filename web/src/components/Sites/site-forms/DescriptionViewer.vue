<template>
  <v-card
    tag="section"
    border
    rounded="0"
  >
    <v-card-title
      class="mb-0 text-headline-large"
      tag="h2"
      >Description</v-card-title
    >
    <v-card-text tag="section">
      <DescriptionsViewer :model-value="place.descriptions"></DescriptionsViewer>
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
          >There are pending site change requests against this site's description information.</span
        >
      </v-tooltip>
    </v-card-actions>
  </v-card>
</template>

<script>
import DescriptionsViewer from "@/components/Sites/site-forms/descriptions/DescriptionsViewer.vue"
import { usePlace } from "@/use-legacy/use-place"

export default {
  name: "DescriptionViewer",
  components: { DescriptionsViewer },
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
