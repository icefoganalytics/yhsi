<template>
  <v-dialog
    v-model="dialog"
    persistent
    max-width="500px"
    @click:outside="reset"
  >
    <template v-slot:activator="{ props }">
      <v-btn
        v-bind="props"
        color="primary"
        class="my-0"
        style="height: 40px"
      >
        Add Community
      </v-btn>
    </template>
    <v-card>
      <v-card-title>New Community</v-card-title>
      <v-card-text>
        <v-form
          ref="form"
          v-model="valid"
        >
          <v-text-field
            label="Community Name"
            v-model="input"
            :rules="[(v) => !!v || 'Name is required']"
            variant="outlined"
            density="compact"
            autofocus
          ></v-text-field>
          <v-text-field
            label="Community Name (French)"
            v-model="inputFR"
            variant="outlined"
            density="compact"
          ></v-text-field>
        </v-form>
      </v-card-text>
      <v-card-actions class="px-6">
        <v-btn
          variant="outlined"
          color="warning"
          @click="reset"
          >Cancel</v-btn
        >
        <v-spacer></v-spacer>
        <v-btn
          color="success"
          :disabled="!valid"
          :loading="saving"
          @click="save"
        >
          Save
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import catalogs from "../../../../controllers/catalogs"
import { isFormValid } from "@/utils/is-form-valid"

export default {
  emits: ["saved"],
  data: () => ({
    dialog: false,
    valid: false,
    input: null,
    inputFR: null,
    saving: false,
  }),
  methods: {
    async save() {
      if (!(await isFormValid(this.$refs.form))) return
      this.saving = true
      try {
        await catalogs.postCommunity({ community: { Name: this.input, FR_Name: this.inputFR } })
        this.$emit("saved")
        this.reset()
      } catch (e) {
        console.error(e)
      } finally {
        this.saving = false
      }
    },
    reset() {
      this.dialog = false
      this.input = null
      this.inputFR = null
      this.$refs.form && this.$refs.form.reset()
    },
  },
}
</script>
