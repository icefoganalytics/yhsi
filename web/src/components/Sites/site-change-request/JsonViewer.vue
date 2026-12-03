<template>
  <pre>{{ modelValue }}</pre>
</template>

<script>
export default {
  name: "JsonViewer",
  props: {
    modelValue: {
      type: [Object, Array, Number, String],
      default: () => undefined,
    },
  },
}
</script>

<style scoped></style>
