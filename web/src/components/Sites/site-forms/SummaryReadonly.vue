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
      >Summary</v-card-title
    >
    <v-card-text>
      <v-row>
        <v-col cols="6">
          <v-text-field
            v-model="place.yHSIId"
            label="YHSI ID"
            readonly
            dense
            outlined
            required
            append-icon="mdi-lock"
          ></v-text-field>
          <DesignationTypesSelect
            v-model="place.designations"
            readonly
            dense
            outlined
          ></DesignationTypesSelect>
          <v-text-field
            v-model="place.fR_Designations"
            label="Designations (French)"
            readonly
            dense
            outlined
          ></v-text-field>
          <CategoryTypesSelect
            v-model="place.category"
            readonly
            dense
            outlined
          ></CategoryTypesSelect>
          <SiteCategoryTypesSelect
            v-model="place.siteCategories"
            readonly
            dense
            outlined
          ></SiteCategoryTypesSelect>
          <RecordTypesSelect
            v-model="place.records"
            readonly
            dense
            outlined
          ></RecordTypesSelect>
          <ContributingResourceTypesSelect
            v-model="place.contributingResources"
            readonly
            dense
            outlined
            required
          ></ContributingResourceTypesSelect>
          <v-checkbox
            v-model="place.showInRegister"
            readonly
            dense
            outlined
            label="Show in Register?"
          ></v-checkbox>
        </v-col>
        <v-col cols="6">
          <v-text-field
            v-model="place.primaryName"
            label="Primary name"
            readonly
            dense
            outlined
            required
          ></v-text-field>
          <v-text-field
            v-model="place.fR_PrimaryName"
            label="Primary name (French)"
            readonly
            dense
            outlined
          ></v-text-field>
          <v-card class="default mb-5">
            <v-card-title
              class="mb-0 text-h6"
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
                    dense
                    outlined
                    background-color="white"
                    label="Secondary name"
                    hide-details
                  ></v-text-field>
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
          <v-card class="default mb-5">
            <v-card-title
              class="mb-0 text-h6"
              tag="h3"
              >Historical Patterns</v-card-title
            >
            <v-card-text v-if="historicalPatterns.length === 0"
              ><span>No patterns</span></v-card-text
            >
            <v-card-text v-else>
              <v-row
                class="row"
                v-for="(item, i) of historicalPatterns"
                :key="i"
              >
                <v-col>
                  <HistoricalPatternTypesSelect
                    v-model="item.historicalPatternType"
                    readonly
                    dense
                    outlined
                    background-color="white"
                  ></HistoricalPatternTypesSelect>
                  <v-text-field
                    v-model="item.comments"
                    readonly
                    dense
                    outlined
                    background-color="white"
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
      <v-tooltip left>
        <template #activator="{ on, attrs }">
          <div v-on="on">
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
import { mapGetters } from "vuex"

import CategoryTypesSelect from "@/components/Sites/site-forms/CategoryTypesSelect.vue"
import ContributingResourceTypesSelect from "@/components/Sites/site-forms/ContributingResourceTypesSelect.vue"
import DesignationTypesSelect from "@/components/Sites/site-forms/DesignationTypesSelect.vue"
import HistoricalPatternTypesSelect from "@/components/Sites/site-forms/HistoricalPatternTypesSelect.vue"
import RecordTypesSelect from "@/components/Sites/site-forms/RecordTypesSelect.vue"
import SiteCategoryTypesSelect from "@/components/Sites/site-forms/SiteCategoryTypesSelect.vue"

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
  data: () => ({}),
  computed: {
    ...mapGetters("places", {
      place: "place",
      names: "names",
      historicalPatterns: "historicalPatterns",
    }),
  },
}
</script>
