<template>
  <v-dialog
    v-model="dialog"
    persistent
    max-width="600px"
    @click:outside="reset"
  >
    <template v-slot:activator="{ props }">
      <v-btn
        v-bind="props"
        color="primary"
        class="my-0"
        style="height: 40px"
      >
        Add Photo Owner
      </v-btn>
    </template>
    <v-card>
      <v-card-title>New Photo Owner</v-card-title>
      <v-card-text>
        <v-form
          ref="form"
          v-model="valid"
        >
          <v-text-field
            label="Name"
            v-model="name"
            :rules="[(v) => !!v || 'Name is required']"
            variant="outlined"
            density="compact"
            autofocus
            :error-messages="nameError"
            @update:model-value="nameError = null"
          ></v-text-field>
          <v-text-field
            label="Contact Person"
            v-model="contactPerson"
            variant="outlined"
            density="compact"
          ></v-text-field>
          <v-text-field
            label="Email"
            v-model="email"
            variant="outlined"
            density="compact"
          ></v-text-field>
          <v-text-field
            label="Phone"
            v-model="telephone"
            variant="outlined"
            density="compact"
          ></v-text-field>
          <v-text-field
            label="Address"
            v-model="address"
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
import catalogs from "../../../../api-legacy/catalogs"
import { isFormValid } from "@/utils/is-form-valid"

export default {
  emits: ["saved"],
  data: () => ({
    dialog: false,
    valid: false,
    name: "",
    contactPerson: "",
    email: "",
    telephone: "",
    address: "",
    saving: false,
    nameError: null,
  }),
  methods: {
    async save() {
      if (!(await isFormValid(this.$refs.form))) return
      this.saving = true
      try {
        await catalogs.postPhotoOwner({
          name: this.name,
          contactPerson: this.contactPerson,
          email: this.email,
          telephone: this.telephone,
          address: this.address,
        })
        this.$emit("saved")
        this.reset()
      } catch (e) {
        console.error(e)
        this.nameError = e?.response?.data?.errors?.[0]?.msg || "Failed to save photo owner"
      } finally {
        this.saving = false
      }
    },
    reset() {
      this.dialog = false
      this.name = ""
      this.contactPerson = ""
      this.email = ""
      this.telephone = ""
      this.address = ""
      this.nameError = null
      this.$refs.form && this.$refs.form.reset()
    },
  },
}
</script>
