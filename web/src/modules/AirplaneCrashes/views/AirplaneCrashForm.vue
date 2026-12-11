<template>
  <div>
    <v-breadcrumbs
      :items="[
        { title: 'Home', to: '/', exact: true },
        { title: 'Airplane Crash Sites', to: '/airplane', exact: true },
        { title: isNewCrash ? 'New' : fields.yacsiNumber || '' },
      ]"
    ></v-breadcrumbs>

    <v-row>
      <v-col
        cols="12"
        class="d-flex"
      >
        <h1 v-if="isViewingCrash">
          {{ fields.yacsiNumber }} {{ fields.aircraftType }} ({{ fields.aircraftRegistration }})
        </h1>
        <h1 v-else-if="isEditingCrash">Edit: {{ crashID }}</h1>
        <h1 v-else>New Crash Site</h1>
        <v-spacer></v-spacer>

        <!-- buttons for the view state -->
        <v-btn
          v-if="isViewingCrash && canEdit"
          class="mx-1"
          color="primary"
          @click="editMode"
        >
          <v-icon class="mr-1">mdi-pencil</v-icon>
          Edit
        </v-btn>

        <v-btn
          v-if="isViewingCrash"
          class="mx-1"
          color="info"
          :loading="loadingPdf"
          @click="downloadPdf"
        >
          <v-icon class="mr-1">mdi-printer</v-icon>
          Print
        </v-btn>
        <!-- buttons for the edit state -->
        <v-btn
          color="warning"
          variant="outlined"
          class="mx-1"
          @click="cancelEdit()"
          v-if="isEditingCrash"
        >
          Cancel
        </v-btn>
        <v-btn
          color="primary"
          :disabled="showSave < 1 || yacsiWarning.length == 1 || !formValid"
          v-if="isEditingCrash"
          @click="saveChanges"
        >
          <v-icon class="mr-1">mdi-check</v-icon>
          Save
        </v-btn>
        <!-- buttons for the new state -->
        <v-btn
          color="warning"
          variant="outlined"
          class="mx-1"
          @click="cancelNew"
          v-if="action == 'new'"
        >
          Cancel
        </v-btn>
        <v-btn
          color="primary"
          :disabled="showSave < 1 || yacsiWarning.length == 1"
          v-if="action == 'new'"
          @click="saveChanges"
        >
          <v-icon class="mr-1">mdi-check</v-icon>
          Create Crash Site
        </v-btn>
      </v-col>
    </v-row>
    <!-- General fields -->
    <v-form v-model="formValid">
      <v-row>
        <v-col cols="7">
          <v-row>
            <v-col>
              <!-- YASCI number -->
              <v-text-field
                variant="outlined"
                density="compact"
                label="YASCI number"
                v-model="fields.yacsiNumber"
                :readonly="!isNewCrash"
                :error-messages="yacsiWarning"
                @blur="validateYACSI()"
              ></v-text-field>
            </v-col>
            <v-col>
              <!-- Aircraft Maker -->
              <v-text-field
                variant="outlined"
                density="compact"
                label="Aircraft Make/Model"
                v-model="fields.aircraftType"
                :readonly="isViewingCrash"
              ></v-text-field>
            </v-col>
            <v-col>
              <!-- Aircraft Registration -->
              <v-text-field
                variant="outlined"
                density="compact"
                label="Aircraft Registration"
                v-model="fields.aircraftRegistration"
                :readonly="isViewingCrash"
              ></v-text-field>
            </v-col>
          </v-row>
          <v-row>
            <v-col cols="6">
              <v-row>
                <v-col cols="6">
                  <!-- Crash Date -->
                  <DateField
                    v-model="fields.crashDate"
                    label="Crash Date"
                    :readonly="isViewingCrash"
                    variant="outlined"
                    density="compact"
                  />
                </v-col>
                <v-col cols="6">
                  <v-select
                    variant="outlined"
                    density="compact"
                    v-model="fields.dateDescriptor"
                    :items="dateDescriptorOptions"
                    :readonly="isViewingCrash"
                    label="Date Descriptor"
                  ></v-select>
                </v-col>
              </v-row>
              <v-row>
                <v-col cols="12">
                  <v-text-field
                    variant="outlined"
                    density="compact"
                    v-model="fields.dateNote"
                    label="Date Note"
                    :readonly="isViewingCrash"
                  ></v-text-field>
                </v-col>
              </v-row>
            </v-col>
            <v-col cols="6">
              <v-row>
                <v-col cols="6">
                  <h4>Country of Registration</h4>
                  <v-checkbox
                    label="Canadian"
                    value="Canadian"
                    :false-value="null"
                    class="mt-1 mb-0"
                    hide-details
                    v-model="fields.nation"
                    :readonly="isViewingCrash"
                  ></v-checkbox>
                  <v-checkbox
                    label="American"
                    value="American"
                    :false-value="null"
                    class="my-0"
                    hide-details
                    v-model="fields.nation"
                    :readonly="isViewingCrash"
                  ></v-checkbox>
                  <v-checkbox
                    label="Other"
                    class="my-0"
                    v-model="otherNation"
                    @click="changeNation"
                    :readonly="isViewingCrash"
                  ></v-checkbox>
                  <v-text-field
                    variant="outlined"
                    density="compact"
                    v-if="otherNation"
                    v-model="fields.nation"
                    label="Other"
                    :readonly="isViewingCrash"
                  ></v-text-field>
                </v-col>
                <v-col cols="6">
                  <h4>Registration Type</h4>
                  <v-checkbox
                    label="Civilian"
                    value="Civilian"
                    :false-value="null"
                    class="mt-1 mb-0"
                    hide-details
                    v-model="fields.militaryCivilian"
                    :readonly="isViewingCrash"
                  ></v-checkbox>
                  <v-checkbox
                    label="Military"
                    value="Military"
                    :false-value="null"
                    class="my-0"
                    hide-details
                    v-model="fields.militaryCivilian"
                    :readonly="isViewingCrash"
                  ></v-checkbox>
                </v-col>
              </v-row>
            </v-col>
          </v-row>
          <v-row>
            <v-col cols="12">
              <v-alert
                variant="outlined"
                color="primary"
              >
                <div class="sub-title">Pilot</div>
                <v-row>
                  <v-col>
                    <v-text-field
                      variant="outlined"
                      density="compact"
                      v-model="fields.pilotFirstName"
                      label="First Name"
                      :readonly="isViewingCrash"
                    ></v-text-field>
                  </v-col>
                  <v-col>
                    <v-text-field
                      variant="outlined"
                      density="compact"
                      v-model="fields.pilotLastName"
                      label="Last Name"
                      :readonly="isViewingCrash"
                    ></v-text-field>
                  </v-col>
                  <v-col>
                    <v-text-field
                      variant="outlined"
                      density="compact"
                      v-model="fields.pilotRank"
                      label="Rank"
                      :readonly="isViewingCrash"
                    ></v-text-field>
                  </v-col>
                </v-row>
              </v-alert>
            </v-col>
          </v-row>
        </v-col>
        <v-col cols="5">
          <v-col cols="12">
            <GenericRecordPhotosCard
              v-if="!isNewCrash"
              record="aircrash"
              :recordId="getYACSINumber"
              :showAddPhotoButton="isEditingCrash"
              @newSelectedImage="updateSelectedImage"
            />
            <EmptyPhotosCard v-else />
          </v-col>
        </v-col>
      </v-row>

      <MapLoader
        ref="mapLoaderRef"
        :mode="action"
        :mapType="'planeCrash'"
        v-model:airCrashLocation="crashMapData"
      />

      <v-row>
        <v-col>
          <v-row>
            <v-col>
              <v-select
                variant="outlined"
                density="compact"
                v-model="fields.remainsOnSite"
                :items="remainsOnSiteOptions"
                label="Remains on Site"
                :readonly="isViewingCrash"
                :clearable="!isViewingCrash"
              ></v-select>
              <v-textarea
                variant="outlined"
                density="compact"
                rows="5"
                class="mt-0 pt-0"
                v-model="fields.extentOfRemainsOnSite"
                label="Extent of Remains on Site"
                :readonly="isViewingCrash"
              ></v-textarea>
            </v-col>
            <v-col>
              <v-textarea
                variant="outlined"
                density="compact"
                rows="7"
                v-model="fields.otherLocationsOfRemains"
                label="Other Location of Remains"
                :readonly="isViewingCrash"
              ></v-textarea>
            </v-col>
          </v-row>
        </v-col>
        <v-col>
          <v-row>
            <v-col cols="3">
              <v-text-field
                variant="outlined"
                density="compact"
                v-model="fields.soulsOnBoard"
                label="Souls on Board"
                :readonly="isViewingCrash"
                :rules="numberRules"
              ></v-text-field>
              <v-text-field
                variant="outlined"
                density="compact"
                v-model="fields.injuries"
                label="Injuries"
                :readonly="isViewingCrash"
                :rules="numberRules"
              ></v-text-field>
              <v-text-field
                variant="outlined"
                density="compact"
                v-model="fields.fatalities"
                label="Fatalities"
                :readonly="isViewingCrash"
                :rules="numberRules"
              ></v-text-field>
            </v-col>
            <v-col cols="9">
              <v-textarea
                rows="7"
                variant="outlined"
                density="compact"
                v-model="fields.descriptionOfCrashEvent"
                label="Description of Crash Event"
                :readonly="isViewingCrash"
              ></v-textarea>
            </v-col>
          </v-row>
        </v-col>
      </v-row>
      <!-- Additional information -->
      <v-row>
        <v-col cols="12">
          <v-textarea
            variant="outlined"
            density="compact"
            v-model="fields.comments"
            label="Additional Information"
            :readonly="isViewingCrash"
          ></v-textarea>
        </v-col>
      </v-row>
      <v-row>
        <v-col cols="5">
          <!-- Info Sources -->
          <info-sources :action="action" />
        </v-col>
        <v-col cols="7">
          <v-textarea
            variant="outlined"
            density="compact"
            label="Significance of Aircraft"
            v-model="fields.significanceOfAircraft"
            :readonly="isViewingCrash"
          ></v-textarea>
        </v-col>
      </v-row>
    </v-form>

    <v-overlay :model-value="overlay">
      <v-progress-circular
        indeterminate
        size="64"
      ></v-progress-circular>
    </v-overlay>

    <v-dialog
      v-model="dataDialog"
      max-width="490"
    >
      <v-card>
        <v-card-title class="text-headline-medium"> Double check your field data </v-card-title>
        <v-card-text
          >Make sure your YACSI number has not been entered previously, The YACSI number must be
          unique.</v-card-text
        >
        <v-card-actions>
          <v-btn
            color="green-darken-1"
            variant="text"
            @click="dataDialog = false"
          >
            Ok
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import { AirCrashLocation } from "../models/AircrashModels"
import { useAirCrash } from "../use/use-air-crash"

import MapLoader from "../components/MapLoader.vue"
import InfoSources from "../components/InfoSources.vue"

import airCrashesApi from "@/api/air-crashes-api"
import DateField from "@/components/DateField.vue"
import GenericRecordPhotosCard from "@/components/photos/GenericRecordPhotosCard.vue"
import EmptyPhotosCard from "@/components/photos/EmptyPhotosCard.vue"
import { useSnack } from "@/use-legacy/use-snack"
import { isFormValid } from "@/utils/is-form-valid"

function toNumberOrNull(value) {
  if (value === null || value === undefined || value === "") return null
  return Number(value)
}

// MapLoader sets inYukon to a boolean, which the legacy API stored as "1" or "0" through SQL
// Server's bit-to-varchar conversion; keep that format in the InYukon text column.
function toInYukonText(value) {
  if (value === true) return "1"
  if (value === false) return "0"
  if (value === null || value === undefined || value === "") return null
  return String(value)
}

export default {
  name: "crashForm",
  components: { MapLoader, InfoSources, DateField, GenericRecordPhotosCard, EmptyPhotosCard },
  setup() {
    const { getAircrashByID, setEmptyAircrash, infoSources, policy } = useAirCrash()
    const { notify } = useSnack()
    return {
      getAircrashByID,
      setEmptyAircrash,
      infoSources,
      policy,
      notify,
    }
  },
  props: {
    action: {
      type: String,
      default: "view",
    },
    name: {
      type: String,
      default: "",
    },
    crashID: {
      type: String,
      default: "noCrashID",
    },
  },
  data: () => ({
    overlay: false,
    showSave: 0,
    fields: {},
    dateDescriptorOptions: ["Estimate", "Actual"],
    // RemainsonSite is an integer column; 1 means yes and 0 means no.
    remainsOnSiteOptions: [
      { title: "Yes", value: 1 },
      { title: "No", value: 0 },
    ],
    selectedImage: null,
    // dialog to inform the user if a field has the wrong data
    dataDialog: false,
    yacsiWarning: [],
    numberRules: [
      (v) => {
        return /^[0-9]*$/.test(v ?? "") || "A positive number is required"
      },
    ],
    formValid: true,
    loadingPdf: false,
  }),
  async mounted() {
    this.overlay = true
    try {
      if (this.action === "new") {
        this.fields = this.setEmptyAircrash()
      } else if (["edit", "view"].includes(this.action)) {
        this.fields = await this.getAircrashByID(this.crashID)
      }
    } catch (error) {
      console.error(error)
      this.notify("Failed to load the airplane crash.", { type: "error" })
    } finally {
      this.overlay = false
    }
  },
  methods: {
    updateSelectedImage(val) {
      this.selectedImage = val
    },
    changeNation() {
      this.fields.nation = ""
    },
    async validateYACSI() {
      if (!this.isNewCrash) return

      const yacsiNumber = this.fields.yacsiNumber
      if (!yacsiNumber) {
        this.yacsiWarning = []
        return
      }

      try {
        const { totalCount } = await airCrashesApi.list({ where: { yacsiNumber }, perPage: 1 })
        this.yacsiWarning = totalCount === 0 ? [] : ["The YACSI Number must be unique."]
      } catch (error) {
        console.error(error)
      }
    },

    //Functions dedicated to handle the edit, add, view modes
    async cancelEdit() {
      this.yacsiWarning = []
      this.fields = await this.getAircrashByID(this.crashID)
      this.$router.push(`/airplane/view/${this.crashID}`)
    },
    cancelNew() {
      this.$router.push(`/airplane/`)
    },
    editMode() {
      this.$router.push(`/airplane/edit/${this.crashID}`)
      this.showSave = 0
    },

    buildAttributes() {
      const fields = this.fields
      return {
        crashDate: fields.crashDate || null,
        aircraftType: fields.aircraftType,
        aircraftRegistration: fields.aircraftRegistration,
        nation: fields.nation,
        militaryCivilian: fields.militaryCivilian,
        crashLocation: fields.crashLocation,
        remainsOnSite: toNumberOrNull(fields.remainsOnSite),
        extentOfRemainsOnSite: fields.extentOfRemainsOnSite,
        otherLocationsOfRemains: fields.otherLocationsOfRemains,
        pilot: [fields.pilotLastName, fields.pilotFirstName].join(),
        pilotFirstName: fields.pilotFirstName,
        pilotLastName: fields.pilotLastName,
        pilotRank: fields.pilotRank,
        soulsOnBoard: toNumberOrNull(fields.soulsOnBoard),
        injuries: toNumberOrNull(fields.injuries),
        fatalities: toNumberOrNull(fields.fatalities),
        descriptionOfCrashEvent: fields.descriptionOfCrashEvent,
        comments: fields.comments,
        significanceOfAircraft: fields.significanceOfAircraft,
        inYukon: toInYukonText(fields.inYukon),
        accuracy: fields.accuracy,
        dateDescriptor: fields.dateDescriptor,
        dateNote: fields.dateNote,
        latitude: toNumberOrNull(fields.latitude),
        longitude: toNumberOrNull(fields.longitude),
        infoSources: this.infoSources.map(({ id, source, type }) =>
          id ? { id, source, type } : { source, type }
        ),
      }
    },

    async saveChanges() {
      const valid = await isFormValid(this.$refs.mapLoaderRef)
      if (!valid) return

      this.overlay = true
      const attributes = this.buildAttributes()
      try {
        if (this.isNewCrash) {
          await airCrashesApi.create({ yacsiNumber: this.fields.yacsiNumber, ...attributes })
          this.$router.push(`/airplane/`)
        } else {
          await airCrashesApi.update(this.crashID, attributes)
          this.$router.push({
            name: "airplaneView",
            params: { crashID: this.crashID },
          })
        }
      } catch (error) {
        if (this.isNewCrash && (error?.status ?? error?.response?.status) === 409) {
          this.notify("The Yacsi number already exists.", { type: "warning", timeout: 5000 })
        } else {
          console.error(error)
          this.notify(error?.message || "Failed to save the airplane crash.", { type: "error" })
        }
      } finally {
        this.overlay = false
      }
    },
    async downloadPdf() {
      this.loadingPdf = true
      try {
        const blob = await airCrashesApi.downloadPdf(this.crashID)
        const url = window.URL || window.webkitURL
        const link = url.createObjectURL(blob)
        const a = document.createElement("a")
        a.setAttribute("download", `Aircrash-${this.crashID}.pdf`)
        a.setAttribute("href", link)
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
      } catch (err) {
        console.error("Failed to download PDF", err)
      } finally {
        this.loadingPdf = false
      }
    },
  },
  computed: {
    otherNation() {
      if (!["Canadian", "American"].includes(this.fields.nation)) {
        return true
      }
      return false
    },
    crashMapData: {
      get() {
        return new AirCrashLocation(this.fields)
      },
      set(val) {
        this.fields.latitude = val.latitude
        this.fields.longitude = val.longitude
        this.fields.inYukon = val.inYukon
        this.fields.crashLocation = val.crashLocation
        this.fields.accuracy = val.accuracy
      },
    },
    canEdit() {
      return this.policy?.update === true
    },
    getYACSINumber() {
      return this.crashID
    },
    isNewCrash() {
      return this.action == "new"
    },
    isEditingCrash() {
      return this.action == "edit"
    },
    isViewingCrash() {
      return this.action == "view"
    },
  },
  watch: {
    fields: {
      handler() {
        this.showSave = this.showSave + 1
      },
      deep: true,
    },
  },
}
</script>
