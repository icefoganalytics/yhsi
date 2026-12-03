<template>
  <div>
    <Accordion>
      <template v-slot:title>
        <v-card-title style="display: inline-block"> Historic Sites </v-card-title>
      </template>
      <template v-slot:content>
        <v-form
          v-model="valid"
          ref="historicSiteForm"
        >
          <v-row class="my-1">
            <v-col cols="6">
              <v-select
                v-model="fields.program"
                :items="programOptions"
                item-title="text"
                :rules="generalRules"
                label="Program Type"
                density="compact"
                variant="outlined"
                bg-color="white"
                :readonly="mode == 'view'"
                :class="{ 'read-only-form-item': mode == 'view' }"
              ></v-select>

              <v-select
                v-model="fields.photoProjectId"
                :items="projectOptions"
                :rules="generalRules"
                item-title="name"
                item-value="id"
                label="Project"
                density="compact"
                variant="outlined"
                bg-color="white"
                :readonly="mode == 'view'"
                :class="{ 'read-only-form-item': mode == 'view' }"
              ></v-select>

              <v-text-field
                v-model="fields.creator"
                label="Creator"
                required
                density="compact"
                variant="outlined"
                bg-color="white"
                :readonly="mode == 'view'"
              ></v-text-field>

              <div v-if="itemType == 'photo'">
                <v-text-field
                  v-if="mode == 'view'"
                  v-model="fields.dateCreated"
                  label="Date Uploaded"
                  readonly
                  density="compact"
                  variant="outlined"
                  bg-color="white"
                ></v-text-field>

                <DateField
                  v-if="mode != 'view'"
                  v-model="fields.datePhotoTaken"
                  label="Date Photo Taken"
                  :max="new Date().toISOString().substr(0, 10)"
                  min="1950-01-01"
                  initial-view-mode="year"
                  density="compact"
                  variant="outlined"
                  bg-color="white"
                />

                <v-text-field
                  v-else
                  v-model="fields.datePhotoTaken"
                  label="Date Photo Taken"
                  readonly
                  density="compact"
                  variant="outlined"
                  bg-color="white"
                ></v-text-field>
              </div>
            </v-col>

            <v-col cols="6">
              <v-select
                v-model="fields.mediaStorage"
                label="Office Location"
                :items="storageOptions"
                item-title="text"
                :rules="generalRules"
                density="compact"
                variant="outlined"
                bg-color="white"
                :readonly="mode == 'view'"
                :class="{ 'read-only-form-item': mode == 'view' }"
              ></v-select>

              <v-select
                v-model="fields.originalMediaId"
                :items="origMediaOptions"
                :rules="generalRules"
                item-title="type"
                item-value="id"
                label="Original Media Type"
                density="compact"
                variant="outlined"
                bg-color="white"
                :readonly="mode == 'view'"
                :class="{ 'read-only-form-item': mode == 'view' }"
              ></v-select>

              <v-textarea
                v-model="fields.originalRecord"
                label="Original Media Record"
                rows="3"
                required
                density="compact"
                variant="outlined"
                bg-color="white"
                :readonly="mode == 'view'"
              ></v-textarea>
            </v-col>
          </v-row>
        </v-form>
      </template>
    </Accordion>
  </div>
</template>

<script>
import DateField from "@/components/DateField.vue"
import Accordion from "../Accordion.vue"
import axios from "axios"
import { STATIC_URL } from "../../../urls"

export default {
  name: "historicSites",
  components: { Accordion, DateField },
  props: ["fields", "mode", "itemType"],
  emits: ["historicSiteChange", "siteValidChange"],
  data: () => ({
    valid: false,
    generalRules: [(v) => !!v || "This field is required"],
    date: null,
    programOptions: [],
    projectOptions: [],
    storageOptions: [],
    origMediaOptions: [],
  }),
  created() {
    axios.get(`${STATIC_URL}/photo-program`).then((resp) => {
      this.programOptions = resp.data.data
    })

    axios.get(`${STATIC_URL}/photo-project`).then((resp) => {
      this.projectOptions = resp.data.data
      this.projectOptions = this.projectOptions
        .slice()
        .sort((a, b) =>
          a.name.toLowerCase() > b.name.toLowerCase()
            ? 1
            : b.name.toLowerCase() > a.name.toLowerCase()
              ? -1
              : 0
        )
    })

    axios.get(`${STATIC_URL}/media-storage`).then((resp) => {
      this.storageOptions = resp.data.data
    })

    axios.get(`${STATIC_URL}/original-media`).then((resp) => {
      this.origMediaOptions = resp.data.data
    })
  },
  methods: {
    validate() {
      this.$refs.historicSiteForm.validate()
    },
  },
  watch: {
    fields: {
      handler() {
        this.$emit("historicSiteChange", this.fields)
      },
      deep: true,
    },
    valid: {
      handler() {
        this.$emit("siteValidChange", this.valid)
      },
      immediate: true,
    },
  },
}
</script>
