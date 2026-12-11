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
    >
      Summary
    </v-card-title>
    <v-card-text>
      <v-row>
        <v-col cols="6">
          <v-text-field
            v-model="place.yHSIId"
            density="compact"
            variant="outlined"
            label="YHSI ID"
            required
            :append-icon="isSystemAdmin ? '' : 'mdi-lock'"
            :readonly="!isSystemAdmin || !isEditing"
          />

          <RecordStatusTypesSelect
            v-model="place.recordStatus"
            density="compact"
            variant="outlined"
          />

          <v-text-field
            v-model="place.primaryName"
            density="compact"
            variant="outlined"
            label="Primary name"
            required
            :readonly="!isEditing"
          />

          <v-text-field
            v-model="place.fR_PrimaryName"
            density="compact"
            variant="outlined"
            label="Primary name (French)"
            :readonly="!isEditing"
          />

          <DesignationTypesSelect
            v-model="place.designations"
            density="compact"
            variant="outlined"
            clearable
          />

          <v-text-field
            v-model="place.fR_Designations"
            density="compact"
            variant="outlined"
            label="Designations (French)"
            :readonly="!isEditing"
          />

          <CategoryTypesSelect
            v-model="place.category"
            density="compact"
            variant="outlined"
          />

          <SiteCategoryTypesSelect
            v-model="place.siteCategories"
            density="compact"
            variant="outlined"
            clearable
          />

          <RecordTypesSelect
            v-model="place.records"
            density="compact"
            variant="outlined"
            clearable
          />

          <ContributingResourceTypesSelect
            v-model="place.contributingResources"
            density="compact"
            variant="outlined"
            required
          />

          <v-checkbox
            v-model="place.showInRegister"
            density="compact"
            label="Show in Register?"
          />
        </v-col>
        <v-col cols="6">
          <GenericRecordPhotosCard
            record="place"
            :recordId="placeId"
            :showAddPhotoButton="isEditing"
          />

          <v-card class="default my-5">
            <v-card-text>
              <h3>Secondary Names</h3>
              <div v-if="!place.names.length">No secondary names found.</div>
              <v-row
                v-for="(item, i) in place.names"
                :key="i"
              >
                <v-col cols="10">
                  <v-text-field
                    v-model="item.description"
                    density="compact"
                    variant="outlined"
                    bg-color="white"
                    label="Secondary name"
                    hide-details
                    :readonly="!isEditing"
                  />
                </v-col>
                <v-col cols="2">
                  <v-btn
                    color="warning"
                    size="x-small"
                    icon
                    title="Remove"
                    class="my-0 float-right"
                    :readonly="!isEditing"
                    @click="removeName(i)"
                  >
                    <v-icon>mdi-close</v-icon>
                  </v-btn>
                </v-col>
              </v-row>
            </v-card-text>
            <v-card-actions v-if="isEditing">
              <v-btn
                class="my-0"
                color="primary"
                @click="addName"
              >
                Add New Secondary Name
              </v-btn>
            </v-card-actions>
          </v-card>

          <v-card class="default mb-5">
            <v-card-text>
              <h3>Historical Patterns</h3>
              <div v-if="!place.historicalPatterns || !place.historicalPatterns.length">
                No historical patterns found.
              </div>
              <v-row
                v-for="(item, i) of place.historicalPatterns"
                :key="i"
              >
                <v-col cols="10">
                  <HistoricalPatternTypesSelect
                    v-model="item.historicalPatternType"
                    density="compact"
                    variant="outlined"
                    bg-color="white"
                  />
                  <v-text-field
                    v-model="item.comments"
                    density="compact"
                    variant="outlined"
                    bg-color="white"
                    label="Comments"
                    required
                    hide-details
                    :readonly="!isEditing"
                  />
                </v-col>

                <v-col cols="2">
                  <v-btn
                    v-if="isEditing"
                    color="warning"
                    size="x-small"
                    icon
                    title="Remove"
                    class="my-0 float-right"
                    @click="removePattern(i)"
                  >
                    <v-icon>mdi-close</v-icon>
                  </v-btn>
                </v-col>

                <v-col
                  v-if="i < place.historicalPatterns.length - 1"
                  cols="12"
                >
                  <hr />
                </v-col>
              </v-row>
            </v-card-text>
            <v-card-actions v-if="isEditing">
              <v-btn
                class="my-0"
                color="primary"
                @click="addPattern"
                >Add New Historical Pattern</v-btn
              >
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>
    </v-card-text>
    <v-card-actions>
      <v-spacer />
      <v-btn
        v-if="isEditing"
        class="my-0"
        color="primary"
        @click="saveChanges"
      >
        Save
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import { pick } from "lodash"

import CategoryTypesSelect from "@/components/Sites/site-forms/CategoryTypesSelect.vue"
import ContributingResourceTypesSelect from "@/components/Sites/site-forms/ContributingResourceTypesSelect.vue"
import DesignationTypesSelect from "@/components/Sites/site-forms/DesignationTypesSelect.vue"
import HistoricalPatternTypesSelect from "@/components/Sites/site-forms/HistoricalPatternTypesSelect.vue"
import RecordStatusTypesSelect from "@/components/Sites/site-forms/RecordStatusTypesSelect.vue"
import RecordTypesSelect from "@/components/Sites/site-forms/RecordTypesSelect.vue"
import SiteCategoryTypesSelect from "@/components/Sites/site-forms/SiteCategoryTypesSelect.vue"
import GenericRecordPhotosCard from "@/components/photos/GenericRecordPhotosCard.vue"
import { usePlace } from "@/use-legacy/use-place"
import { useUserAdministration } from "@/use-legacy/use-user-administration"

export default {
  name: "Summary",
  components: {
    CategoryTypesSelect,
    ContributingResourceTypesSelect,
    DesignationTypesSelect,
    HistoricalPatternTypesSelect,
    RecordStatusTypesSelect,
    RecordTypesSelect,
    SiteCategoryTypesSelect,
    GenericRecordPhotosCard,
  },
  props: {
    placeId: {
      type: [Number, String],
      required: true,
    },
  },
  setup() {
    const { place, save: savePlace } = usePlace()
    const { isSystemAdmin } = useUserAdministration()
    return { place, savePlace, isSystemAdmin }
  },
  data: () => ({}),
  computed: {
    isEditing() {
      return this.$route.path.includes("/edit")
    },
  },
  mounted() {},
  methods: {
    addName() {
      this.place.names.push({ description: "", placeId: this.placeId })
    },
    removeName(index) {
      this.place.names.splice(index, 1)
    },
    addPattern() {
      this.place.historicalPatterns.push({
        historicalPatternType: 1,
        comments: "",
        placeId: this.placeId,
      })
    },
    removePattern(index) {
      this.place.historicalPatterns.splice(index, 1)
    },
    saveChanges() {
      const data = pick(this.place, [
        "yHSIId",
        "primaryName",
        "fR_PrimaryName",
        "designations",
        "fR_Designations",
        "category",
        "recordStatus",
        "siteCategories",
        "records",
        "showInRegister",
        "names",
        "contributingResources",
        "historicalPatterns",
      ])
      return this.savePlace(data)
    },
  },
}
</script>
