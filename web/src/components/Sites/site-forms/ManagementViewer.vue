<template>
  <v-card
    class="mb-0"
    tag="section"
    border
    rounded="0"
  >
    <v-card-title
      class="mb-0 text-headline-large"
      tag="h2"
      >Management</v-card-title
    >
    <v-card-text>
      <RevisionLogsViewer :model-value="place.revisionLogs"></RevisionLogsViewer>
      <v-divider class="my-3"></v-divider>
      <ContactsViewer :model-value="place.contacts"></ContactsViewer>
      <v-divider class="my-3"></v-divider>
      <WebLinksViewer :model-value="place.webLinks"></WebLinksViewer>
      <v-divider class="my-3"></v-divider>
      <v-row>
        <v-col cols="6">
          <v-card
            class="default mb-0"
            tag="section"
          >
            <v-card-title
              class="mb-0 text-headline-small"
              tag="h3"
              >Designation Information</v-card-title
            >
            <v-card-text>
              <v-col cols="12">
                <JurisdictionTypeSelect
                  :model-value="place.jurisdiction"
                  readonly
                  density="compact"
                  variant="outlined"
                  bg-color="white"
                ></JurisdictionTypeSelect>
                <v-text-field
                  :model-value="place.recognitionDate"
                  label="Recognition Date"
                  append-icon="mdi-calendar"
                  readonly
                  density="compact"
                  variant="outlined"
                  bg-color="white"
                ></v-text-field>
                <OwnerConsentTypeSelect
                  :model-value="place.ownerConsent"
                  readonly
                  density="compact"
                  variant="outlined"
                  bg-color="white"
                ></OwnerConsentTypeSelect>
                <div class="rounded bg-white px-2 pt-1 pb-2">
                  <v-checkbox
                    :model-value="place.isPubliclyAccessible"
                    label="Publicly Accessible?"
                    readonly
                    density="compact"
                    hide-details
                    color="primary"
                  ></v-checkbox>
                </div>
              </v-col>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="6">
          <v-text-field
            :model-value="place.yGBuildingNumber"
            label="YG Building Number"
            readonly
            required
          ></v-text-field>
          <v-text-field
            :model-value="place.yGReserveNumber"
            label="YG Reserve Number"
            readonly
            required
          ></v-text-field>
          <v-text-field
            :model-value="place.cIHBNumber"
            label="CIHB Number"
            readonly
            required
          ></v-text-field>
          <v-text-field
            :model-value="place.fHBRONumber"
            label="FHBRO Number"
            readonly
            required
          ></v-text-field>
        </v-col>
      </v-row>
      <v-row>
        <v-col cols="12">
          <StatuteSelect
            :model-value="place.statuteId"
            label="Statute - Recognition Authority / Recognition Type / Statute"
            readonly
          ></StatuteSelect>
          <StatuteSelect
            :model-value="place.statute2Id"
            label="Secondary Statute - Recognition Authority / Recognition Type / Statute"
            readonly
            hide-details
          ></StatuteSelect>
        </v-col>
      </v-row>
    </v-card-text>
    <v-card-actions>
      <v-spacer></v-spacer>
      <v-tooltip location="left">
        <template #activator="{ props }">
          <div v-bind="props">
            <v-btn
              class="my-0"
              v-if="isEditing"
              color="primary"
              disabled
              >Save</v-btn
            >
          </div> </template
        ><span
          >There are pending site change requests against this site's management information.</span
        >
      </v-tooltip>
    </v-card-actions>
  </v-card>
</template>

<script>
import ContactsViewer from "@/components/Sites/site-forms/management/ContactsViewer.vue"
import JurisdictionTypeSelect from "@/components/Sites/site-forms/management/JurisdictionTypeSelect.vue"
import OwnerConsentTypeSelect from "@/components/Sites/site-forms/management/OwnerConsentTypeSelect.vue"
import RevisionLogsViewer from "@/components/Sites/site-forms/management/RevisionLogsViewer.vue"
import StatuteSelect from "@/components/Sites/site-forms/management/StatuteSelect.vue"
import WebLinksViewer from "@/components/Sites/site-forms/management/WebLinksViewer.vue"
import { usePlace } from "@/use-legacy/use-place"

export default {
  name: "ManagementViewer",
  components: {
    ContactsViewer,
    JurisdictionTypeSelect,
    OwnerConsentTypeSelect,
    RevisionLogsViewer,
    StatuteSelect,
    WebLinksViewer,
  },
  props: {
    placeId: {
      type: [Number, String],
      required: true,
    },
  },
  setup() {
    const { place } = usePlace()
    return { place }
  },
  computed: {
    todaysDate() {
      return new Date().toISOString().substr(0, 10)
    },
  },
}
</script>
