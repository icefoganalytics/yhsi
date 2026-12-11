<template>
  <v-card
    tag="section"
    border
    rounded="0"
    class="mb-0"
  >
    <v-card-title
      tag="h2"
      class="mb-0 text-headline-large"
    >
      Management
    </v-card-title>
    <v-card-text>
      <RevisionLogsEditor
        v-model="place.revisionLogs"
        :place-id="placeId"
      />
      <v-divider class="my-3"></v-divider>
      <ContactsEditor
        v-model="place.contacts"
        :place-id="placeId"
      />
      <v-divider class="my-3"></v-divider>
      <WebLinksEditor
        v-model="place.webLinks"
        :place-id="placeId"
      />
      <v-divider class="my-3"></v-divider>
      <v-row>
        <v-col cols="6">
          <v-card
            tag="section"
            class="default mb-0"
          >
            <v-card-text>
              <h3>Designation Information</h3>
              <v-row>
                <v-col cols="12">
                  <JurisdictionTypeSelect
                    v-model="place.jurisdiction"
                    density="compact"
                    variant="outlined"
                    bg-color="white"
                  />
                  <DateField
                    v-model="place.recognitionDate"
                    label="Recognition Date"
                    :readonly="!isEditing"
                    :max="todaysDate"
                    min="1950-01-01"
                    density="compact"
                    variant="outlined"
                    bg-color="white"
                  />
                  <OwnerConsentTypeSelect
                    v-model="place.ownerConsent"
                    density="compact"
                    variant="outlined"
                    bg-color="white"
                  />
                  <div class="rounded py-0">
                    <v-checkbox
                      v-model="place.isPubliclyAccessible"
                      label="Publicly Accessible?"
                      density="compact"
                      hide-details
                      class="my-0 py-0"
                      :readonly="!isEditing"
                    />
                  </div>
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="6">
          <v-text-field
            v-model="place.yGBuildingNumber"
            label="YG Building Number"
            density="compact"
            variant="outlined"
            required
            :readonly="!isEditing"
          />
          <v-text-field
            v-model="place.yGReserveNumber"
            label="YG Reserve Number"
            density="compact"
            variant="outlined"
            required
            :readonly="!isEditing"
          />
          <v-text-field
            v-model="place.cIHBNumber"
            label="CIHB Number"
            density="compact"
            variant="outlined"
            required
            :readonly="!isEditing"
          />
          <v-text-field
            v-model="place.fHBRONumber"
            label="FHBRO Number"
            density="compact"
            variant="outlined"
            required
            :readonly="!isEditing"
          />
        </v-col>
      </v-row>
      <v-row>
        <v-col cols="12">
          <StatuteSelect
            v-model="place.statuteId"
            label="Statute - Recognition Authority / Recognition Type / Statute"
            density="compact"
            variant="outlined"
          />
          <StatuteSelect
            v-model="place.statute2Id"
            label="Secondary Statute - Recognition Authority / Recognition Type / Statute"
            density="compact"
            variant="outlined"
            hide-details
          />
        </v-col>
      </v-row>
    </v-card-text>
    <v-card-actions>
      <v-spacer></v-spacer>
      <v-btn
        v-if="isEditing"
        color="primary"
        @click="saveChanges"
        class="my-0"
      >
        Save
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import { pick } from "lodash"

import DateField from "@/components/DateField.vue"
import ContactsEditor from "@/components/Sites/site-forms/management/ContactsEditor.vue"
import JurisdictionTypeSelect from "@/components/Sites/site-forms/management/JurisdictionTypeSelect.vue"
import OwnerConsentTypeSelect from "@/components/Sites/site-forms/management/OwnerConsentTypeSelect.vue"
import RevisionLogsEditor from "@/components/Sites/site-forms/management/RevisionLogsEditor.vue"
import StatuteSelect from "@/components/Sites/site-forms/management/StatuteSelect.vue"
import WebLinksEditor from "@/components/Sites/site-forms/management/WebLinksEditor.vue"
import { usePlace } from "@/use-legacy/use-place"

export default {
  name: "Management",
  components: {
    ContactsEditor,
    DateField,
    JurisdictionTypeSelect,
    OwnerConsentTypeSelect,
    RevisionLogsEditor,
    StatuteSelect,
    WebLinksEditor,
  },
  props: {
    placeId: {
      type: [Number, String],
      required: true,
    },
  },
  setup() {
    const { place, save: savePlace } = usePlace()
    return { place, savePlace }
  },
  computed: {
    isEditing() {
      return this.$route.path.includes("/edit")
    },
    todaysDate() {
      return new Date().toISOString().substr(0, 10)
    },
  },
  methods: {
    saveChanges() {
      const data = pick(this.place, [
        "cIHBNumber",
        "contacts",
        "fHBRONumber",
        "isPubliclyAccessible",
        "jurisdiction",
        "ownerConsent",
        "recognitionDate",
        "revisionLogs",
        "statute2Id",
        "statuteId",
        "webLinks",
        "yGBuildingNumber",
        "yGReserveNumber",
      ])

      return this.savePlace(data)
    },
  },
}
</script>
