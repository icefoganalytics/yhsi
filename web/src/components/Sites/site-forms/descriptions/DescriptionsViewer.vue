<template>
  <v-card class="default">
    <v-card-title
      class="mb-0 text-headline-small"
      tag="h3"
      >Descriptions</v-card-title
    >
    <v-card-text tag="form">
      <template v-if="descriptions.length === 0"><span>No descriptions</span></template>
      <template v-else>
        <div
          v-for="(description, i) in descriptions"
          :key="`description-${i + 1}`"
        >
          <v-row>
            <v-col cols="6">
              <DescriptionTypeSelect
                :model-value="description.type"
                readonly
                density="compact"
                variant="outlined"
                bg-color="white"
                hide-details
              ></DescriptionTypeSelect>
            </v-col>
          </v-row>
          <v-row>
            <v-col cols="12">
              <v-textarea
                :model-value="description.descriptionText"
                readonly
                label="Description"
                density="compact"
                variant="outlined"
                bg-color="white"
                hide-details
              ></v-textarea>
            </v-col>
          </v-row>
          <v-row>
            <v-col cols="12">
              <v-textarea
                :model-value="description.fR_DescriptionText"
                readonly
                label="Description (French)"
                density="compact"
                variant="outlined"
                bg-color="white"
                hide-details
              ></v-textarea>
            </v-col>
          </v-row>
          <v-row
            class="mt-0"
            v-if="i < descriptions.length - 1"
          >
            <v-col cols="12">
              <v-divider class="my-1 bg-black"></v-divider>
            </v-col>
          </v-row>
        </div>
      </template>
    </v-card-text>
  </v-card>
</template>

<script>
import DescriptionTypeSelect from "@/components/Sites/site-forms/descriptions/DescriptionTypeSelect.vue"

export default {
  name: "DescriptionsViewer",
  components: { DescriptionTypeSelect },
  props: {
    modelValue: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    descriptions() {
      return this.modelValue
    },
  },
}
</script>

<style scoped></style>
