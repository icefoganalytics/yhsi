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
      >Summary</v-card-title
    >
    <v-card-text>
      <v-row>
        <v-col cols="6">
          <v-text-field
            v-model="place.yHSIId"
            label="YHSI ID"
            readonly
            density="compact"
            variant="outlined"
            required
            append-icon="mdi-lock"
          ></v-text-field>
          <DesignationTypesSelect
            v-model="place.designations"
            readonly
            density="compact"
            variant="outlined"
          ></DesignationTypesSelect>
          <v-text-field
            v-model="place.fR_Designations"
            label="Designations (French)"
            readonly
            density="compact"
            variant="outlined"
          ></v-text-field>
          <CategoryTypesSelect
            v-model="place.category"
            readonly
            density="compact"
            variant="outlined"
          ></CategoryTypesSelect>
          <SiteCategoryTypesSelect
            v-model="place.siteCategories"
            readonly
            density="compact"
            variant="outlined"
          ></SiteCategoryTypesSelect>
          <RecordTypesSelect
            v-model="place.records"
            readonly
            density="compact"
            variant="outlined"
          ></RecordTypesSelect>
          <ContributingResourceTypesSelect
            v-model="place.contributingResources"
            readonly
            density="compact"
            variant="outlined"
            required
          ></ContributingResourceTypesSelect>
          <v-checkbox
            v-model="place.showInRegister"
            readonly
            density="compact"
            label="Show in Register?"
          ></v-checkbox>
        </v-col>
        <v-col cols="6">
          <v-text-field
            v-model="place.primaryName"
            label="Primary name"
            readonly
            density="compact"
            variant="outlined"
            required
          ></v-text-field>
          <v-text-field
            v-model="place.fR_PrimaryName"
            label="Primary name (French)"
            readonly
            density="compact"
            variant="outlined"
          ></v-text-field>
          <v-card class="default mb-5">
            <v-card-title
              class="mb-0 text-headline-small"
              tag="h3"
              >Secondary Names</v-card-title
            >
            <v-card-text v-if="names.length === 0"><span>No names</span></v-card-text>
            <v-card-text v-else>
              <v-row
                v-for="(item, i) in names"
                :key="i"
              >
                <v-col>
                  <v-text-field
                    v-model="item.description"
                    readonly
                    density="compact"
                    variant="outlined"
                    bg-color="white"
                    label="Secondary name"
                    hide-details
                  ></v-text-field>
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
          <v-card class="default mb-5">
            <v-card-title
              class="mb-0 text-headline-small"
              tag="h3"
              >Historical Patterns</v-card-title
            >
            <v-card-text v-if="historicalPatterns.length === 0"
              ><span>No patterns</span></v-card-text
            >
            <v-card-text v-else>
              <v-row
                v-for="(item, i) of historicalPatterns"
                :key="i"
              >
                <v-col>
                  <HistoricalPatternTypesSelect
                    v-model="item.historicalPatternType"
                    readonly
                    density="compact"
                    variant="outlined"
                    bg-color="white"
                  ></HistoricalPatternTypesSelect>
                  <v-text-field
                    v-model="item.comments"
                    readonly
                    density="compact"
                    variant="outlined"
                    bg-color="white"
                    label="Comments"
                    required
                    hide-details
                  ></v-text-field>
                </v-col>
                <v-col
                  v-if="i < historicalPatterns.length - 1"
                  cols="12"
                >
                  <hr />
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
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
              color="primary"
              disabled
              >Save</v-btn
            >
          </div> </template
        ><span>There are pending site change requests against this site summary.</span>
      </v-tooltip>
    </v-card-actions>
  </v-card>
</template>

<script>
import CategoryTypesSelect from "@/components/Sites/site-forms/CategoryTypesSelect.vue"
import ContributingResourceTypesSelect from "@/components/Sites/site-forms/ContributingResourceTypesSelect.vue"
import DesignationTypesSelect from "@/components/Sites/site-forms/DesignationTypesSelect.vue"
import HistoricalPatternTypesSelect from "@/components/Sites/site-forms/HistoricalPatternTypesSelect.vue"
import RecordTypesSelect from "@/components/Sites/site-forms/RecordTypesSelect.vue"
import SiteCategoryTypesSelect from "@/components/Sites/site-forms/SiteCategoryTypesSelect.vue"
import { usePlace } from "@/use-legacy/use-place"

export default {
  name: "Summary",
  components: {
    CategoryTypesSelect,
    ContributingResourceTypesSelect,
    DesignationTypesSelect,
    HistoricalPatternTypesSelect,
    RecordTypesSelect,
    SiteCategoryTypesSelect,
  },
  props: {
    placeId: {
      type: [Number, String],
      required: true,
    },
  },
  setup() {
    const { place, names, historicalPatterns } = usePlace()
    return { place, names, historicalPatterns }
  },
  data: () => ({}),
}
</script>
