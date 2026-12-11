<template>
  <v-autocomplete
    label="First Nation"
    :items="firstNationsOptions"
    item-value="id"
    item-title="description"
    v-bind="$attrs"
  >
    <template
      v-for="(_, slot) of $slots"
      v-slot:[slot]="scope"
    >
      <slot
        :name="slot"
        v-bind="scope"
      ></slot>
    </template>
  </v-autocomplete>
</template>

<script>
import api from "@/api-legacy/first-nations-api"

export default {
  name: "FirstNationSelect",
  components: {},
  props: {},
  data: () => ({
    firstNationsOptions: [],
    loading: false,
  }),
  computed: {},
  watch: {},
  mounted() {
    this.getFirstNationsOptions()
  },
  methods: {
    getFirstNationsOptions() {
      this.loading = true
      return api
        .getAll()
        .then(({ data }) => {
          this.firstNationsOptions = data
          return data
        })
        .finally(() => {
          this.loading = false
        })
    },
  },
}
</script>

<style scoped></style>
