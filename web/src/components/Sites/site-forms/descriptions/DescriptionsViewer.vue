<template>
  <v-card class="default">
    <v-card-title
      class="mb-0 text-h6"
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
                :value="description.type"
                readonly
                dense
                outlined
                background-color="white"
                hide-details
              ></DescriptionTypeSelect>
            </v-col>
          </v-row>
          <v-row>
            <v-col cols="12">
              <v-textarea
                :value="description.descriptionText"
                readonly
                label="Description"
                dense
                outlined
                background-color="white"
                hide-details
              ></v-textarea>
            </v-col>
          </v-row>
          <v-row>
            <v-col cols="12">
              <v-textarea
                :value="description.fR_DescriptionText"
                readonly
                label="Description (French)"
                dense
                outlined
                background-color="white"
                hide-details
              ></v-textarea>
            </v-col>
          </v-row>
          <v-row
            class="mt-0"
            v-if="i < descriptions.length - 1"
          >
            <v-col cols="12">
              <v-divider class="my-1 black"></v-divider>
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
    value: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    descriptions() {
      return this.value
    },
  },
}
</script>

<style scoped></style>
