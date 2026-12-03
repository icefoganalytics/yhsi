<template>
  <v-dialog
    v-model="dialog"
    persistent
    max-width="290"
  >
    <template v-slot:activator="{ props }">
      <v-btn
        v-if="!tableMode"
        color="warning"
        variant="text"
        v-bind="props"
        >Delete
      </v-btn>
      <v-btn
        v-else
        color="danger"
        icon
        variant="text"
        v-bind="props"
      >
        <v-icon> mdi-delete </v-icon>
      </v-btn>
    </template>
    <v-card>
      <v-card-title class="text-headline-medium"> Confirmation </v-card-title>
      <v-card-text> Are you sure you want to delete this {{ type }}?</v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="grey-darken-1"
          variant="text"
          @click="dialog = false"
        >
          Cancel
        </v-btn>
        <v-btn
          color="red-darken-1"
          variant="text"
          @click="confirmDelete"
        >
          Delete
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: "deleteDialog",
  props: ["id", "type", "mode"],
  emits: ["deleteItem"],
  data: () => ({
    dialog: false,
  }),
  methods: {
    confirmDelete() {
      this.$emit("deleteItem", this.id)
      this.dialog = false
    },
  },
  computed: {
    tableMode() {
      return this.mode === "table"
    },
  },
}
</script>
