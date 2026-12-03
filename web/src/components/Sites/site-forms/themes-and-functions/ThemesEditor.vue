<template>
  <v-card
    class="default mb-0"
    tag="section"
  >
    <v-card-text tag="form">
      <h3>Themes</h3>
      <div v-if="!themes.length">No themes found.</div>
      <v-row
        v-for="(theme, i) in themes"
        :key="i"
      >
        <v-col cols="10">
          <PlaceThemeSelect
            v-model="theme.placeThemeId"
            density="compact"
            hide-details
            variant="outlined"
            bg-color="white"
          />
        </v-col>
        <v-col cols="2">
          <v-btn
            v-if="isEditing"
            class="my-0 float-right"
            color="warning"
            size="x-small"
            icon
            title="Remove"
            @click="removeTheme(i)"
          >
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-col>
      </v-row>
    </v-card-text>
    <v-card-actions v-if="isEditing">
      <v-btn
        class="my-0"
        color="primary"
        @click="addTheme"
      >
        Add Theme
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import PlaceThemeSelect from "@/components/Sites/site-forms/themes-and-functions/PlaceThemeSelect.vue"

export default {
  name: "ThemesEditor",
  components: {
    PlaceThemeSelect,
  },
  props: {
    modelValue: {
      type: Array,
      default: () => [],
    },
    placeId: {
      type: [String, Number],
      required: true,
    },
  },
  computed: {
    themes() {
      return this.modelValue
    },
    isEditing() {
      return this.$route.path.includes("/edit")
    },
  },
  methods: {
    addTheme() {
      this.themes.push({ placeId: this.placeId, placeThemeId: 1 })
    },
    removeTheme(index) {
      this.themes.splice(index, 1)
    },
  },
}
</script>

<style scoped></style>
