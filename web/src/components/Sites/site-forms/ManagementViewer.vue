<template>
  <v-card
    class="mb-0"
    tag="section"
    outlined
    tile
  >
    <v-card-title
      class="mb-0 text-h4"
      tag="h2"
      >Management</v-card-title
    >
    <v-card-text>
      <RevisionLogsViewer :value="place.revisionLogs"></RevisionLogsViewer>
      <v-divider class="my-3"></v-divider>
      <ContactsViewer :value="place.contacts"></ContactsViewer>
      <v-divider class="my-3"></v-divider>
      <WebLinksViewer :value="place.webLinks"></WebLinksViewer>
      <v-divider class="my-3"></v-divider>
      <v-row>
        <v-col cols="6">
          <v-card
            class="default mb-0"
            tag="section"
          >
            <v-card-title
              class="mb-0 text-h6"
              tag="h3"
              >Designation Information</v-card-title
            >
            <v-card-text>
              <v-col cols="12">
                <JurisdictionTypeSelect
                  :value="place.jurisdiction"
                  readonly
                  dense
                  outlined
                  background-color="white"
                ></JurisdictionTypeSelect>
                <v-text-field
                  :value="place.recognitionDate"
                  label="Recognition Date"
                  append-icon="mdi-calendar"
                  readonly
                  dense
                  outlined
                  background-color="white"
                ></v-text-field>
                <OwnerConsentTypeSelect
                  :value="place.ownerConsent"
                  readonly
                  dense
                  outlined
                  background-color="white"
                ></OwnerConsentTypeSelect>
                <div class="rounded white px-2 pt-1 pb-2">
                  <v-checkbox
                    :value="place.isPubliclyAccessible"
                    label="Publicly Accessible?"
                    readonly
                    dense
                    outlined
                    hide-details
                    color="primary"
                    background-color="white"
                  ></v-checkbox>
                </div>
              </v-col>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="6">
          <v-text-field
            :value="place.yGBuildingNumber"
            label="YG Building Number"
            readonly
            required
          ></v-text-field>
          <v-text-field
            :value="place.yGReserveNumber"
            label="YG Reserve Number"
            readonly
            required
          ></v-text-field>
          <v-text-field
            :value="place.cIHBNumber"
            label="CIHB Number"
            readonly
            required
          ></v-text-field>
          <v-text-field
            :value="place.fHBRONumber"
            label="FHBRO Number"
            readonly
            required
          ></v-text-field>
        </v-col>
      </v-row>
      <v-row>
        <v-col cols="12">
          <StatuteSelect
            :value="place.statuteId"
            label="Statute - Recognition Authority / Recognition Type / Statute"
            readonly
          ></StatuteSelect>
          <StatuteSelect
            :value="place.statute2Id"
            label="Secondary Statute - Recognition Authority / Recognition Type / Statute"
            readonly
            hide-details
          ></StatuteSelect>
        </v-col>
      </v-row>
    </v-card-text>
    <v-card-actions>
      <v-spacer></v-spacer>
      <v-tooltip left>
        <template #activator="{ on, attrs }">
          <div v-on="on">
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
import { usePlace } from "@/use/use-place"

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
