<template>
  <v-row class="justify-center">
    <v-dialog
      v-model="isOpen"
      persistent
      max-width="500px"
      @click:outside="close"
    >
      <v-card>
        <v-card-title>Edit Asset Type</v-card-title>
        <v-card-text>
          <v-form
            ref="form"
            v-model="valid"
          >
            <v-text-field
              label="Type"
              v-model="type"
              :rules="[(v) => !!v || 'Type is required']"
              variant="outlined"
              density="compact"
            ></v-text-field>
            <v-text-field
              label="Category"
              v-model="category"
              :rules="[(v) => !!v || 'Category is required']"
              variant="outlined"
              density="compact"
            ></v-text-field>
            <v-select
              label="Status"
              v-model="status"
              :items="statuses"
              item-title="text"
              item-value="value"
              variant="outlined"
              density="compact"
            ></v-select>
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
import catalogs from "../../../../controllers/catalogs"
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
    type: "",
    category: "",
    status: true,
    saving: false,
    statuses: [
      { text: "Active", value: true },
      { text: "Inactive", value: false },
    ],
  }),
  watch: {
    item: {
      handler(val) {
        if (val) {
          this.type = val.Type || ""
          this.category = val.Category || ""
          this.status = !!val.Status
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
        await catalogs.putAssetType(this.item.TypeLUpID, {
          data: { Type: this.type, Category: this.category, Status: this.status },
        })
        this.$emit("saved")
        this.close()
      } catch (e) {
        console.error(e)
      } finally {
        this.saving = false
      }
    },
    close() {
      this.$emit("close")
    },
  },
}
</script>
