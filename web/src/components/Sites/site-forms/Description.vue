<template>
  <v-card
    tag="section"
    border
    rounded="0"
  >
    <v-card-title
      class="mb-0 text-headline-large"
      tag="h2"
    >
      Description
    </v-card-title>
    <v-card-text tag="section">
      <DescriptionsEditor
        v-model="place.descriptions"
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

import DescriptionsEditor from "@/components/Sites/site-forms/descriptions/DescriptionsEditor.vue"
import { usePlace } from "@/use-legacy/use-place"

export default {
  name: "Description",
  components: { DescriptionsEditor },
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
      const data = pick(this.place, "descriptions")

      return this.savePlace(data)
    },
  },
}
</script>
