<template>
  <v-card
    class="default mb-0"
    tag="section"
  >
    <v-card-title
      class="mb-0 text-h6"
      tag="h3"
      >Themes</v-card-title
    >
    <v-card-text tag="form">
      <template v-if="themes.length === 0"><span>No themes</span></template>
      <template v-else>
        <v-row
          v-for="(theme, i) in themes"
          :key="i"
        >
          <v-col>
            <PlaceThemeSelect
              v-model="theme.placeThemeId"
              readonly
              dense
              hide-details
              outlined
              background-color="white"
            ></PlaceThemeSelect>
          </v-col>
        </v-row>
      </template>
    </v-card-text>
  </v-card>
</template>

<script>
import PlaceThemeSelect from "@/components/Sites/site-forms/themes-and-functions/PlaceThemeSelect.vue"

export default {
  name: "ThemesViewer",
  components: {
    PlaceThemeSelect,
  },
  props: {
    value: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    themes() {
      return this.value
    },
  },
  methods: {},
}
</script>

<style scoped></style>
