<template>
  <div>
    <v-breadcrumbs
      :items="[
        { text: 'Home', to: '/', exact: true },
        { text: 'Sites', to: '/sites', exact: true },
        { text: 'Change Requests', to: '/sites-change-requests', exact: true },
        { text: placeEdit.primaryName || 'Review' },
      ]"
    ></v-breadcrumbs
    ><v-card :loading="loading"></v-card
    ><v-card-title tag="h2"
      >Site Change Request from<v-progress-circular
        class="ml-1"
        v-if="loading"
        indeterminate
        size="20"
        width="2"
      ></v-progress-circular
      ><span
        class="ml-1"
        v-else
        >{{ placeEdit["editorEmail"] }}</span
      ><v-spacer></v-spacer
      ><v-checkbox
        v-model="hideUnchanged"
        label="Hide unchanged fields?"
        dense
        hide-details
        @change="updateQueryParams('hideUnchanged', $event)"
      ></v-checkbox></v-card-title
    ><v-card-text
      ><v-data-table
        class="mb-5"
        :headers="headers"
        :items="hideUnchanged ? changedFieldTypes : fieldTypes"
        :items-per-page="fieldTypes.length"
        :loading="loading"
        disable-sort
        hide-default-footer
        ><template #item.original="{ item }"
          ><component
            :is="item.type"
            :value="originalPlace[item.key]"
            readonly
            v-bind="item.fieldAttrs"
          ></component></template
        ><template #item.new="{ item }"
          ><component
            :is="item.type"
            :value="placeEdit[item.key]"
            readonly
            v-bind="item.fieldAttrs"
          ></component></template
        ><template #item.actions="{ item }"
          ><template v-if="hasChanges(item.key)"
            ><div class="d-flex">
              <v-btn
                color="success"
                title="Accept"
                icon
                :input-value="acceptedChanges[item.key]"
                @click="acceptChange(item.key)"
                ><v-icon>mdi-check</v-icon></v-btn
              ><v-btn
                class="ml-4"
                color="warning"
                title="Reject"
                icon
                :input-value="rejectedChanges[item.key]"
                @click="rejectChange(item.key)"
                ><v-icon>mdi-close</v-icon></v-btn
              >
            </div></template
          ></template
        ></v-data-table
      ><v-row
        ><v-spacer></v-spacer
        ><v-col cols="2"
          ><v-btn
            class="my-0"
            color="success"
            small
            @click="acceptAll"
            ><v-icon>mdi-check</v-icon>All</v-btn
          ><v-btn
            class="ml-4 my-0"
            color="warning"
            small
            @click="rejectAll"
            ><v-icon>mdi-close</v-icon>All</v-btn
          ></v-col
        ></v-row
      ></v-card-text
    ><v-card-actions
      ><v-tooltip
        right
        :disabled="!hasUnconfirmedChanges"
        ><template #activator="{ on, attrs }"
          ><div v-on="on">
            <v-btn
              class="my-0"
              color="primary"
              :disabled="hasUnconfirmedChanges"
              v-bind="attrs"
              v-on="on"
              @click="save"
              >Save</v-btn
            >
          </div></template
        ><span>You may only save once all changes are confirmed or rejected.</span></v-tooltip
      ></v-card-actions
    >
  </div>
</template>

<script>
import { cloneDeep, isEqual } from "lodash"

import AssociationsViewer from "@/components/Sites/site-change-request/AssociationsViewer.vue"
import CategoryTypesSelect from "@/components/Sites/site-forms/CategoryTypesSelect.vue"
import CommunitySelect from "@/components/Sites/site-forms/CommunitySelect.vue"
import ConditionTypesSelect from "@/components/Sites/site-forms/ConditionTypesSelect.vue"
import ConstructionPeriodsViewer from "@/components/Sites/site-change-request/ConstructionPeriodsViewer.vue"
import ContactsViewer from "@/components/Sites/site-change-request/ContactsViewer.vue"
import ContributingResourceTypesSelect from "@/components/Sites/site-forms/ContributingResourceTypesSelect.vue"
import CoordinateDeterminationTypesSelect from "@/components/Sites/site-forms/CoordinateDeterminationTypesSelect.vue"
import CoordinateField from "@/components/CoordinateField.vue"
import DatesViewer from "@/components/Sites/site-change-request/DatesViewer.vue"
import DescriptionsViewer from "@/components/Sites/site-change-request/DescriptionsViewer.vue"
import DesignationTypesSelect from "@/components/Sites/site-forms/DesignationTypesSelect.vue"
import FirstNationAssociationsViewer from "@/components/Sites/site-change-request/FirstNationAssociationsViewer.vue"
import FunctionalUsesViewer from "@/components/Sites/site-change-request/FunctionalUsesViewer.vue"
import HistoricalPatternsViewer from "@/components/Sites/site-change-request/HistoricalPatternsViewer.vue"
import JsonViewer from "@/components/Sites/site-change-request/JsonViewer.vue"
import JurisdictionTypeSelect from "@/components/Sites/site-forms/management/JurisdictionTypeSelect.vue"
import NamesViewer from "@/components/Sites/site-change-request/NamesViewer.vue"
import OwnerConsentTypeSelect from "@/components/Sites/site-forms/management/OwnerConsentTypeSelect.vue"
import OwnershipsViewer from "@/components/Sites/site-change-request/OwnershipsViewer.vue"
import PreviousOwnershipsViewer from "@/components/Sites/site-change-request/PreviousOwnershipsViewer.vue"
import RecordTypesSelect from "@/components/Sites/site-forms/RecordTypesSelect.vue"
import RevisionLogsViewer from "@/components/Sites/site-change-request/RevisionLogsViewer.vue"
import SiteCategoryTypesSelect from "@/components/Sites/site-forms/SiteCategoryTypesSelect.vue"
import RecordStatusTypesSelect from "@/components/Sites/site-forms/RecordStatusTypesSelect.vue"
import SiteStatusTypesSelect from "@/components/Sites/site-forms/SiteStatusTypesSelect.vue"
import StatuteSelect from "@/components/Sites/site-forms/management/StatuteSelect.vue"
import ThemesViewer from "@/components/Sites/site-change-request/ThemesViewer.vue"
import WebLinksViewer from "@/components/Sites/site-change-request/WebLinksViewer.vue"
import { usePlace } from "@/use/use-place"
import { usePlaceEdit } from "@/use/use-place-edit"

const FIELD_TYPES = Object.freeze([
  // Summary Form Fields
  {
    key: "yHSIId",
    type: "v-text-field",
    fieldAttrs: {
      label: "YHSI ID",
    },
  },
  {
    key: "designations",
    type: DesignationTypesSelect,
  },
  {
    key: "category",
    type: CategoryTypesSelect,
  },
  {
    key: "siteCategories",
    type: SiteCategoryTypesSelect,
  },
  {
    key: "records",
    type: RecordTypesSelect,
  },
  {
    key: "contributingResources",
    type: ContributingResourceTypesSelect,
  },
  {
    key: "showInRegister",
    type: "v-checkbox",
    fieldAttrs: {
      label: "Show in Register?",
    },
  },
  {
    key: "primaryName",
    type: "v-text-field",
    fieldAttrs: {
      label: "Primary name",
    },
  },
  {
    key: "names",
    type: NamesViewer,
  },
  {
    key: "historicalPatterns",
    type: HistoricalPatternsViewer,
  },
  // Location Form Fields
  {
    key: "communityId",
    type: CommunitySelect,
  },
  {
    key: "otherCommunity",
    type: "v-text-field",
    fieldAttrs: {
      label: "Other community",
    },
  },
  {
    key: "otherLocality",
    type: "v-text-field",
    fieldAttrs: {
      label: "Other locality",
    },
  },
  {
    key: "physicalAddress",
    type: "v-text-field",
    fieldAttrs: {
      label: "Address",
    },
  },
  {
    key: "physicalProvince",
    type: "v-text-field",
    fieldAttrs: {
      label: "Province",
    },
  },
  {
    key: "physicalCountry",
    type: "v-text-field",
    fieldAttrs: {
      label: "Country",
    },
  },
  {
    key: "physicalPostalCode",
    type: "v-text-field",
    fieldAttrs: {
      label: "Postal code",
    },
  },
  {
    key: "previousAddress",
    type: "v-text-field",
    fieldAttrs: {
      label: "Previous address",
    },
  },
  {
    key: "locationContext",
    type: "v-text-field",
    fieldAttrs: {
      label: "Context",
    },
  },
  {
    key: "latitude",
    type: CoordinateField,
    fieldAttrs: {
      axis: "latitude",
    },
  },
  {
    key: "longitude",
    type: CoordinateField,
    fieldAttrs: {
      axis: "longitude",
    },
  },
  {
    key: "coordinateDetermination",
    type: CoordinateDeterminationTypesSelect,
  },
  {
    key: "nTSMapSheet",
    type: "v-text-field",
    fieldAttrs: {
      label: "NTS map sheet",
    },
  },
  {
    key: "bordenNumber",
    type: "v-text-field",
    fieldAttrs: {
      label: "Borden number",
    },
  },
  {
    key: "locationComment",
    type: "v-text-field",
    fieldAttrs: {
      label: "Misc. info",
    },
  },
  // Dates & Condition form fields
  {
    key: "dates",
    type: DatesViewer,
  },
  {
    key: "constructionPeriods",
    type: ConstructionPeriodsViewer,
  },
  {
    key: "floorCondition",
    type: ConditionTypesSelect,
  },
  {
    key: "roofCondition",
    type: ConditionTypesSelect,
  },
  {
    key: "wallCondition",
    type: ConditionTypesSelect,
  },
  {
    key: "doorCondition",
    type: ConditionTypesSelect,
  },
  {
    key: "siteStatus",
    type: SiteStatusTypesSelect,
  },
  {
    key: "recordStatus",
    type: RecordStatusTypesSelect,
  },
  {
    key: "buildingSize",
    type: "v-text-field",
    fieldAttrs: {
      label: "Building size",
    },
  },
  {
    key: "resourceType",
    type: "v-text-field",
    fieldAttrs: {
      label: "All other resource types",
    },
  },
  {
    key: "conditionComment",
    type: "v-text-field",
    fieldAttrs: {
      label: "Condition notes",
    },
  },
  // Themes & Function form fields
  {
    key: "yHSThemes",
    type: "v-textarea",
    fieldAttrs: {
      label: "YHS Themes",
    },
  },
  {
    key: "themes",
    type: ThemesViewer,
  },
  {
    key: "functionalUses",
    type: FunctionalUsesViewer,
  },
  {
    key: "currentUseComment",
    type: "v-textarea",
    fieldAttrs: {
      label: "YHS Current Use",
    },
  },
  {
    key: "yHSPastUse",
    type: "v-textarea",
    fieldAttrs: {
      label: "YHS Past Use",
    },
  },
  // Associations form fields
  {
    key: "associations",
    type: AssociationsViewer,
  },
  {
    key: "firstNationAssociations",
    type: FirstNationAssociationsViewer,
  },
  // Legal & Zoning form fields
  {
    key: "ownerships",
    type: OwnershipsViewer,
  },
  {
    key: "zoning",
    type: "v-text-field",
    fieldAttrs: {
      label: "Zoning",
    },
  },
  {
    key: "townSiteMapNumber",
    type: "v-text-field",
    fieldAttrs: {
      label: "Town site map number",
    },
  },
  {
    key: "siteDistrictNumber",
    type: "v-text-field",
    fieldAttrs: {
      label: "Site district",
    },
  },
  {
    key: "groupYHSI",
    type: "v-text-field",
    fieldAttrs: {
      label: "Group YHSI",
    },
  },
  {
    key: "lAGroup",
    type: "v-text-field",
    fieldAttrs: {
      label: "Group",
    },
  },
  {
    key: "lot",
    type: "v-text-field",
    fieldAttrs: {
      label: "Lot",
    },
  },
  {
    key: "block",
    type: "v-text-field",
    fieldAttrs: {
      label: "Block",
    },
  },
  {
    key: "planNumber",
    type: "v-text-field",
    fieldAttrs: {
      label: "Plan number",
    },
  },
  {
    key: "previousOwnerships",
    type: PreviousOwnershipsViewer,
  },
  // Management form fields
  {
    key: "revisionLogs",
    type: RevisionLogsViewer,
  },
  {
    key: "contacts",
    type: ContactsViewer,
  },
  {
    key: "webLinks",
    type: WebLinksViewer,
  },
  {
    key: "jurisdiction",
    type: JurisdictionTypeSelect,
  },
  {
    key: "recognitionDate",
    type: "v-text-field",
    fieldAttrs: { label: "Recognition Date" },
  },
  {
    key: "ownerConsent",
    type: OwnerConsentTypeSelect,
  },
  {
    key: "isPubliclyAccessible",
    type: "v-checkbox",
    fieldAttrs: { label: "Publicly Accessible?" },
  },
  {
    key: "yGBuildingNumber",
    type: "v-text-field",
    fieldAttrs: { label: "YG Building Number" },
  },
  {
    key: "yGReserveNumber",
    type: "v-text-field",
    fieldAttrs: { label: "YG Reserve Number" },
  },
  {
    key: "cIHBNumber",
    type: "v-text-field",
    fieldAttrs: { label: "CIHB Number" },
  },
  {
    key: "fHBRONumber",
    type: "v-text-field",
    fieldAttrs: { label: "FHBRO Number" },
  },
  {
    key: "statuteId",
    type: StatuteSelect,
    fieldAttrs: {
      label: "Statute - Recognition Authority / Recognition Type / Statute",
    },
  },
  {
    key: "statute2Id",
    type: StatuteSelect,
    fieldAttrs: {
      label: "Secondary Statute - Recognition Authority / Recognition Type / Statute",
    },
  },
  // Description form fields
  {
    key: "descriptions",
    type: DescriptionsViewer,
  },
])

export default {
  name: "SiteChangeRequest",
  components: {
    AssociationsViewer,
    CategoryTypesSelect,
    CommunitySelect,
    ConditionTypesSelect,
    ConstructionPeriodsViewer,
    ContactsViewer,
    ContributingResourceTypesSelect,
    CoordinateDeterminationTypesSelect,
    DatesViewer,
    DescriptionsViewer,
    DesignationTypesSelect,
    FirstNationAssociationsViewer,
    FunctionalUsesViewer,
    HistoricalPatternsViewer,
    JsonViewer,
    JurisdictionTypeSelect,
    NamesViewer,
    OwnerConsentTypeSelect,
    OwnershipsViewer,
    PreviousOwnershipsViewer,
    RecordTypesSelect,
    RevisionLogsViewer,
    SiteCategoryTypesSelect,
    SiteStatusTypesSelect,
    StatuteSelect,
    ThemesViewer,
    WebLinksViewer,
  },
  setup() {
    const {
      place,
      loading: placeLoading,
      initialize: initializePlace,
      save: savePlace,
    } = usePlace()
    const {
      placeEdit,
      loading: placeEditLoading,
      initialize: initializePlaceEdit,
      delete: deletePlaceEdit,
    } = usePlaceEdit()
    return {
      place,
      placeLoading,
      initializePlace,
      savePlace,
      placeEdit,
      placeEditLoading,
      initializePlaceEdit,
      deletePlaceEdit,
    }
  },
  props: {
    placeEditId: {
      type: [Number, String],
      required: true,
    },
  },
  data: () => ({
    internalLoading: false,
    originalPlace: {},
    hideUnchanged: true,
    acceptedChanges: {},
    rejectedChanges: {},
  }),
  computed: {
    acceptedAndRejectedChanges() {
      return { ...this.acceptedChanges, ...this.rejectedChanges }
    },
    changedFieldTypeKeys() {
      return this.changedFieldTypes.map(({ key }) => key)
    },
    changedFieldTypes() {
      return this.fieldTypes.filter(
        ({ key }) => !isEqual(this.placeEdit[key], this.originalPlace[key])
      )
    },
    hasUnconfirmedChanges() {
      return !this.changedFieldTypeKeys.every(
        (key) => this.acceptedChanges[key] || this.rejectedChanges[key]
      )
    },
    headers() {
      return [
        { text: "Original", value: "original" },
        { text: "New", value: "new" },
        { text: "Actions", value: "actions" },
      ]
    },
    fieldTypes() {
      return FIELD_TYPES
    },
    loading() {
      return this.internalLoading || this.placeLoading || this.placeEditLoading
    },
  },
  watch: {},
  mounted() {
    this.hideUnchanged = JSON.parse(this.$route.query.hideUnchanged || "true")

    this.initializePlaceEdit(this.placeEditId).then((placeEdit) => {
      return this.initializePlace(placeEdit.placeId).then((place) => {
        this.originalPlace = cloneDeep(place)
      })
    })
  },
  methods: {
    acceptAll() {
      this.fieldTypes.forEach(({ key }) => {
        this.acceptChange(key)
      })
    },
    acceptChange(key) {
      this.place[key] = this.placeEdit[key]
      this.$delete(this.rejectedChanges, key)
      this.$set(this.acceptedChanges, key, true)
    },
    hasChanges(key) {
      return this.changedFieldTypeKeys.includes(key)
    },
    rejectAll() {
      this.fieldTypes.forEach(({ key }) => {
        this.rejectChange(key)
      })
    },
    rejectChange(key) {
      this.place[key] = this.originalPlace[key]
      this.$delete(this.acceptedChanges, key)
      this.$set(this.rejectedChanges, key, true)
    },
    save() {
      this.internalLoading = true
      return this.savePlace(this.place)
        .then(() => {
          return this.deletePlaceEdit(this.placeEditId)
        })
        .then(() => {
          this.$router.push("/sites-change-requests")
        })
        .finally(() => {
          this.internalLoading = false
        })
    },
    updateQueryParams(key, value) {
      this.$router.push({
        path: `/sites-change-requests/${this.placeEditId}`,
        query: {
          ...this.$route.query,
          [key]: value,
        },
      })
    },
  },
}
</script>

<style scoped></style>
