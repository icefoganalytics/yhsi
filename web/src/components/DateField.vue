<template>
  <v-menu
    v-model="menu"
    :close-on-content-click="false"
    :disabled="disabled || readonly"
    transition="scale-transition"
    min-width="auto"
  >
    <template v-slot:activator="{ props: activatorProps }">
      <v-text-field
        :model-value="displayValue"
        :label="label"
        :rules="rules"
        :disabled="disabled"
        :clearable="clearable && !readonly"
        append-icon="mdi-calendar"
        readonly
        v-bind="{ ...$attrs, ...activatorProps }"
        @click:clear="clear"
      />
    </template>
    <v-date-picker
      :model-value="pickerValue"
      :min="toLocalDate(min)"
      :max="toLocalDate(max)"
      :view-mode="viewMode"
      hide-header
      @update:model-value="pick"
      @update:view-mode="viewMode = $event"
    />
  </v-menu>
</template>

<script>
// Values stay ISO date strings (YYYY-MM-DD) in local time; Vuetify's date picker works in Date objects.
function toIsoDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${date.getFullYear()}-${month}-${day}`
}

export default {
  name: "DateField",
  inheritAttrs: false,
  props: {
    modelValue: {
      type: String,
      default: null,
    },
    label: {
      type: String,
      default: undefined,
    },
    rules: {
      type: Array,
      default: () => [],
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    // Shows the value but prevents opening the picker, without greying out the field.
    readonly: {
      type: Boolean,
      default: false,
    },
    clearable: {
      type: Boolean,
      default: false,
    },
    min: {
      type: String,
      default: undefined,
    },
    max: {
      type: String,
      default: undefined,
    },
    // Picker view shown each time the menu opens: "month", "months", or "year".
    initialViewMode: {
      type: String,
      default: "month",
    },
    // Display-only transform of the stored value, e.g. YYYY-MM-DD -> MM/DD/YYYY.
    formatter: {
      type: Function,
      default: undefined,
    },
  },
  emits: ["update:modelValue"],
  data() {
    return {
      menu: false,
      viewMode: this.initialViewMode,
    }
  },
  computed: {
    displayValue() {
      return this.formatter ? this.formatter(this.modelValue) : this.modelValue
    },
    pickerValue() {
      return this.toLocalDate(this.modelValue)
    },
  },
  watch: {
    menu(open) {
      if (open) this.viewMode = this.initialViewMode
    },
  },
  methods: {
    toLocalDate(value) {
      const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? "")
      if (!match) return undefined

      return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    },
    pick(date) {
      if (!date) return

      this.menu = false
      this.$emit("update:modelValue", toIsoDate(date))
    },
    clear() {
      this.$emit("update:modelValue", null)
    },
  },
}
</script>
