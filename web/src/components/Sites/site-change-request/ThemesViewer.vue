<template>
  <div class="px-5 py-3">
    <h3>Themes</h3>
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
            density="compact"
            hide-details
            variant="outlined"
            bg-color="white"
          ></PlaceThemeSelect>
        </v-col>
      </v-row>
    </template>
  </div>
</template>

<script>
import PlaceThemeSelect from "@/components/Sites/site-forms/themes-and-functions/PlaceThemeSelect.vue"

export default {
  name: "ThemesViewer",
  components: {
    PlaceThemeSelect,
  },
  props: {
    modelValue: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    themes() {
      return this.modelValue
    },
  },
  methods: {},
}
</script>

<style scoped></style>
