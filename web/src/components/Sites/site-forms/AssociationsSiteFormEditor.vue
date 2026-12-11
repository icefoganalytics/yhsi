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
      Associations
    </v-card-title>
    <v-card-text>
      <AssociationsEditor
        v-model="place.associations"
        :place-id="placeId"
      />
      <FirstNationAssociationsEditor
        v-model="place.firstNationAssociations"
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

import AssociationsEditor from "@/components/Sites/site-forms/associations/AssociationsEditor.vue"
import FirstNationAssociationsEditor from "@/components/Sites/site-forms/associations/FirstNationAssociationsEditor.vue"
import { usePlace } from "@/use-legacy/use-place"

export default {
  name: "AssociationsSiteFormEditor",
  components: { AssociationsEditor, FirstNationAssociationsEditor },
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
  },
  mounted() {},
  methods: {
    saveChanges() {
      const data = pick(this.place, ["associations", "firstNationAssociations"])

      return this.savePlace(data)
    },
  },
}
</script>
