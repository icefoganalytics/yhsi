<template>
  <v-card
    class="default mb-0"
    tag="section"
  >
    <v-card-title
      class="mb-0 text-h6"
      tag="h3"
      >First Nation Associations</v-card-title
    >
    <v-card-text tag="form">
      <template v-if="firstNationAssociations.length === 0"
        ><span>No first nation associations</span></template
      >
      <template v-else>
        <v-row
          v-for="(firstNationAssociation, i) in firstNationAssociations"
          :key="i"
        >
          <v-col cols="6">
            <FirstNationAssociationTypesSelect
              :value="firstNationAssociation.firstNationAssociationType"
              readonly
              dense
              outlined
              hide-details
              background-color="white"
            ></FirstNationAssociationTypesSelect>
          </v-col>
          <v-col cols="6">
            <FirstNationSelect
              :value="firstNationAssociation.firstNationId"
              readonly
              dense
              outlined
              hide-details
              background-color="white"
            ></FirstNationSelect>
          </v-col>
          <v-col cols="12">
            <v-text-field
              :value="firstNationAssociation.comments"
              label="Comments"
              readonly
              dense
              outlined
              hide-details
              background-color="white"
            ></v-text-field>
          </v-col>
          <v-col
            v-if="i < firstNationAssociations.length - 1"
            cols="12"
          >
            <v-divider class="black"></v-divider>
          </v-col>
        </v-row>
      </template>
    </v-card-text>
  </v-card>
</template>

<script>
import FirstNationAssociationTypesSelect from "@/components/Sites/site-forms/associations/FirstNationAssociationTypesSelect.vue"
import FirstNationSelect from "@/components/Sites/site-forms/associations/FirstNationSelect.vue"

export default {
  name: "FirstNationAssociationsViewer",
  components: { FirstNationAssociationTypesSelect, FirstNationSelect },
  props: {
    value: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    firstNationAssociations() {
      return this.value
    },
  },
}
</script>

<style scoped></style>
