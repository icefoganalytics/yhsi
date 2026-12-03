<template>
  <v-menu
    v-model="menu"
    :close-on-content-click="false"
    :disabled="disabled || readonly"
    transition="scale-transition"
    offset-y
    min-width="auto"
    v-bind="menuProps"
  >
    <template v-slot:activator="{ on, attrs }">
      <v-text-field
        :value="displayValue"
        :label="label"
        :rules="rules"
        :disabled="disabled"
        :clearable="clearable && !readonly"
        append-icon="mdi-calendar"
        readonly
        v-bind="fieldAttrs(attrs)"
        v-on="on"
        @click:clear="clear"
      />
    </template>
    <v-date-picker
      :value="modelValue"
      :type="pickerType"
      :min="min"
      :max="max"
      :active-picker.sync="activePicker"
      no-title
      scrollable
      @input="pick"
    />
  </v-menu>
</template>

<script>
export default {
  name: "DateField",
  inheritAttrs: false,
  model: {
    prop: "modelValue",
    event: "update:modelValue",
  },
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
    // v-date-picker `type`: "date" (YYYY-MM-DD) or "month" (YYYY-MM)
    pickerType: {
      type: String,
      default: "date",
    },
    min: {
      type: String,
      default: undefined,
    },
    max: {
      type: String,
      default: undefined,
    },
    // Picker view shown each time the menu opens, e.g. "YEAR" for birthday-style selection.
    initialActivePicker: {
      type: String,
      default: undefined,
    },
    // Display-only transform of the stored value, e.g. YYYY-MM-DD -> MM/DD/YYYY.
    formatter: {
      type: Function,
      default: undefined,
    },
    // Extra v-menu positioning props, e.g. { left: true, nudgeTop: 26 }.
    menuProps: {
      type: Object,
      default: () => ({}),
    },
  },
  emits: ["update:modelValue"],
  data: () => ({
    menu: false,
    activePicker: undefined,
  }),
  computed: {
    displayValue() {
      return this.formatter ? this.formatter(this.modelValue) : this.modelValue
    },
  },
  watch: {
    menu(open) {
      if (open && this.initialActivePicker) {
        setTimeout(() => (this.activePicker = this.initialActivePicker))
      }
    },
  },
  methods: {
    fieldAttrs(activatorAttrs) {
      return { ...this.$attrs, ...activatorAttrs }
    },
    pick(value) {
      this.menu = false
      this.$emit("update:modelValue", value)
    },
    clear() {
      this.$emit("update:modelValue", null)
    },
  },
}
</script>
