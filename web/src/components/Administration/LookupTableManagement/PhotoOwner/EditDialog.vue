<template>
  <v-row class="justify-center">
    <v-dialog
      v-model="isOpen"
      persistent
      max-width="600px"
      @click:outside="close"
    >
      <v-card>
        <v-card-title>Edit Photo Owner</v-card-title>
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
            @click="close"
            variant="outlined"
            color="warning"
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
  </v-row>
</template>

<script>
import catalogs from "../../../../api-legacy/catalogs"
import { isFormValid } from "@/utils/is-form-valid"

export default {
  props: ["dialog", "item"],
  emits: ["update:dialog", "saved", "close"],
  computed: {
    isOpen: {
      get() {
        return this.dialog
      },
      set(value) {
        this.$emit("update:dialog", value)
      },
    },
  },
  data: () => ({
    valid: false,
    name: "",
    contactPerson: "",
    email: "",
    telephone: "",
    address: "",
    saving: false,
    nameError: null,
  }),
  watch: {
    item: {
      handler(val) {
        if (val) {
          this.name = val.Name || ""
          this.contactPerson = val.ContactPerson || ""
          this.email = val.Email || ""
          this.telephone = val.Telephone || ""
          this.address = val.Address || ""
          this.nameError = null
        }
      },
      immediate: true,
    },
  },
  methods: {
    async save() {
      if (!(await isFormValid(this.$refs.form))) return
      this.saving = true
      try {
        await catalogs.putPhotoOwner(this.item.Id, {
          name: this.name,
          contactPerson: this.contactPerson,
          email: this.email,
          telephone: this.telephone,
          address: this.address,
        })
        this.$emit("saved")
        this.close()
      } catch (e) {
        console.error(e)
        this.nameError = e?.response?.data?.errors?.[0]?.msg || "Failed to save photo owner"
      } finally {
        this.saving = false
      }
    },
    close() {
      this.nameError = null
      this.$emit("close")
    },
  },
}
</script>
