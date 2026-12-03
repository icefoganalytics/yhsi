<template>
  <div class="px-5 py-3">
    <h3>Secondary Names</h3>
    <template v-if="names.length === 0"><span>No names</span></template>
    <template v-else>
      <v-row
        v-for="(name, i) in names"
        :key="i"
      >
        <v-col>
          <v-text-field
            :model-value="name.description"
            label="Secondary name"
            readonly
          ></v-text-field>
        </v-col>
      </v-row>
    </template>
  </div>
</template>

<script>
export default {
  name: "NamesViewer",
  props: {
    modelValue: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    names() {
      return this.modelValue
    },
  },
}
</script>

<style scoped></style>
