<template>
  <v-card
    class="default mb-5"
    tag="section"
  >
    <v-card-title
      class="mb-0 text-headline-small"
      tag="h3"
      >Associations</v-card-title
    >
    <v-card-text tag="form">
      <template v-if="associations.length === 0"><span>No associations</span></template>
      <template v-else>
        <v-row
          v-for="(association, i) in associations"
          :key="i"
        >
          <v-col cols="6">
            <AssociationTypesSelect
              :model-value="association.type"
              readonly
              density="compact"
              variant="outlined"
              hide-details
              bg-color="white"
            ></AssociationTypesSelect>
          </v-col>
          <v-col cols="6">
            <v-text-field
              :model-value="association.description"
              label="Association name"
              readonly
              density="compact"
              variant="outlined"
              hide-details
              bg-color="white"
              required
            ></v-text-field>
          </v-col>
        </v-row>
      </template>
    </v-card-text>
  </v-card>
</template>

<script>
import AssociationTypesSelect from "@/components/Sites/site-forms/associations/AssociationTypesSelect.vue"

export default {
  name: "AssociationsViewer",
  components: {
    AssociationTypesSelect,
  },
  props: {
    modelValue: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    associations() {
      return this.modelValue
    },
  },
}
</script>

<style scoped></style>
