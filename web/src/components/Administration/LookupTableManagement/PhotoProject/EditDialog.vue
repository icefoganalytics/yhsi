<template>
  <v-row class="justify-center">
    <v-dialog
      v-model="isOpen"
      persistent
      max-width="600px"
      @click:outside="close"
    >
      <v-card>
        <v-card-title>Edit Photo Project</v-card-title>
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
            ></v-text-field>
            <v-text-field
              label="Permit"
              v-model="permit"
              variant="outlined"
              density="compact"
            ></v-text-field>
            <v-select
              label="Section"
              v-model="section"
              :items="sectionOptions"
              item-value="value"
              item-title="text"
              variant="outlined"
              density="compact"
            ></v-select>
            <v-text-field
              label="Year"
              v-model="year"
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
import catalogs from "../../../../controllers/catalogs"
import { STATIC_URL } from "../../../../urls"
import axios from "axios"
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
    permit: "",
    section: null,
    year: "",
    saving: false,
    sectionOptions: [],
  }),
  created() {
    axios.get(`${STATIC_URL}/photo-project-section`).then((resp) => {
      this.sectionOptions = resp.data.data
    })
  },
  watch: {
    item: {
      handler(val) {
        if (val) {
          this.name = val.Name || ""
          this.permit = val.Permit || ""
          this.section = val.Section || null
          this.year = val.Year || ""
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
        await catalogs.putPhotoProject(this.item.Id, {
          name: this.name,
          permit: this.permit,
          section: this.section,
          year: this.year,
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
