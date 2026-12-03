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
            :value="name.description"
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
    value: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    names() {
      return this.value
    },
  },
}
</script>

<style scoped></style>
