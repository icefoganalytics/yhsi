<template>
  <v-dialog
    v-model="dialog"
    persistent
    max-width="600px"
    @click:outside="reset()"
  >
    <v-card>
      <v-card-title>
        <span class="text-h7">What would you like to name this photo batch?</span>
      </v-card-title>
      <v-card-text>
        <v-form
          ref="itemForm"
          v-model="valid"
        >
          <v-text-field
            variant="outlined"
            density="compact"
            placeholder="Enter a name"
            v-model="photoBatchAttributes.name"
            :rules="generalRules"
          ></v-text-field>
        </v-form>
      </v-card-text>
      <v-card-actions>
        <v-btn
          color="warning"
          variant="outlined"
          @click="closeDialog"
        >
          Cancel
        </v-btn>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          :disabled="!valid"
          @click="onSave"
        >
          Save
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import axios from "axios"

import { useCurrentUser } from "@/use-legacy/use-current-user"
import { usePhotosUiState } from "@/use-legacy/use-photos-ui-state"
import { useSnack } from "@/use-legacy/use-snack"
import { isFormValid } from "@/utils/is-form-valid"

import { PHOTO_BATCH_URL } from "../../../urls"

export default {
  emits: ["created"],
  setup() {
    const { currentUserId, checkAuthentication } = useCurrentUser()
    const { batchId } = usePhotosUiState()
    const { notify } = useSnack()
    return { currentUserId, checkAuthentication, batchId, notify }
  },
  data: () => ({
    dialog: false,
    photoBatchAttributes: {
      name: null,
    },
    valid: false,
    generalRules: [(v) => !!v || "This field is required"],
  }),
  mounted() {
    this.checkAuthentication()
  },
  methods: {
    openDialog() {
      this.dialog = true
    },
    closeDialog() {
      this.dialog = false
      this.reset()
      this.resetValidation()
    },
    async onSave() {
      if (!(await isFormValid(this.$refs.itemForm))) return

      let body = { name: this.photoBatchAttributes.name, userId: this.currentUserId }
      console.log("Creating photo batch")
      console.log({ body })
      axios
        .post(`${PHOTO_BATCH_URL}`, body)
        .then((resp) => {
          this.batchId = resp.data.data[0].id
          this.notify("Batch added", { type: "success", timeout: 5000 })
          this.$emit("created", resp.data.data[0].id)
        })
        .catch((err) => {
          const data = (err && err.response && err.response.data) || {}
          const firstError =
            Array.isArray(data.errors) && data.errors.length > 0 ? data.errors[0] : null
          const msg =
            (firstError && firstError.msg) ||
            data.message ||
            (err && err.message) ||
            "Failed to create batch"
          this.notify(msg, { type: "warning", timeout: 5000 })
        })
    },
    reset() {
      this.photoBatchAttributes.name = null
      this.dialog = false
      this.$refs.itemForm.reset()
    },
    resetValidation() {
      this.$refs.itemForm.resetValidation()
    },
  },
}
</script>
