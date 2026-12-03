<template>
  <v-card class="default">
    <v-card-title
      class="mb-0 text-headline-small"
      tag="h3"
      >Web Links</v-card-title
    >
    <v-card-text tag="form">
      <template v-if="webLinks.length === 0"><span>No web links</span></template>
      <template v-else>
        <div
          v-for="(item, i) in webLinks"
          :key="`web-link-${i + 1}`"
        >
          <v-row class="mb-2">
            <v-col cols="6">
              <WebLinkTypeSelect
                :model-value="item.type"
                readonly
                density="compact"
                variant="outlined"
                hide-details
                bg-color="white"
              ></WebLinkTypeSelect>
            </v-col>
            <v-col cols="6">
              <v-text-field
                :model-value="item.address"
                label="Web Address"
                readonly
                required
                density="compact"
                variant="outlined"
                hide-details
                bg-color="white"
              ></v-text-field>
            </v-col>
          </v-row>
        </div>
      </template>
    </v-card-text>
  </v-card>
</template>

<script>
import WebLinkTypeSelect from "@/components/Sites/site-forms/management/WebLinkTypeSelect.vue"

export default {
  name: "WebLinksViewer",
  components: {
    WebLinkTypeSelect,
  },
  props: {
    modelValue: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    webLinks() {
      return this.modelValue
    },
  },
}
</script>

<style scoped></style>
