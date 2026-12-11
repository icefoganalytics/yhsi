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
      >Associations</v-card-title
    >
    <v-card-text>
      <AssociationsViewer :model-value="place.associations"></AssociationsViewer>
      <FirstNationAssociationsViewer
        :model-value="place.firstNationAssociations"
      ></FirstNationAssociationsViewer>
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
        ><span>There are pending site change requests against this site's associations.</span>
      </v-tooltip>
    </v-card-actions>
  </v-card>
</template>

<script>
import AssociationsViewer from "@/components/Sites/site-forms/associations/AssociationsViewer.vue"
import FirstNationAssociationsViewer from "@/components/Sites/site-forms/associations/FirstNationAssociationsViewer.vue"
import { usePlace } from "@/use-legacy/use-place"

export default {
  name: "AssociationsSiteFormViewer",
  components: { AssociationsViewer, FirstNationAssociationsViewer },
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
  computed: {
    isEditing() {
      return this.$route.path.includes("/edit")
    },
  },
}
</script>
