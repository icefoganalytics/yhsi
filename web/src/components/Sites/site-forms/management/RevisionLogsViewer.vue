<template>
  <v-card
    class="default"
    tag="section"
  >
    <v-card-title
      class="mb-0 text-headline-small"
      tag="h3"
      >Revision Logs</v-card-title
    >
    <v-card-text tag="form">
      <template v-if="revisionLogs.length === 0"><span>No revision logs</span></template>
      <template v-else>
        <div
          v-for="(item, i) in revisionLogs"
          :key="`log-${i + 1}`"
        >
          <v-row>
            <v-col cols="6">
              <RevisionLogTypeSelect
                :model-value="item.revisionLogType"
                readonly
                variant="outlined"
                density="compact"
                bg-color="white"
              ></RevisionLogTypeSelect>
              <v-text-field
                :model-value="item.revisedBy"
                label="Revised By"
                readonly
                required
                variant="outlined"
                density="compact"
                hide-details
                bg-color="white"
              ></v-text-field>
            </v-col>
            <v-col cols="6">
              <v-text-field
                :model-value="item.revisionDate"
                label="Date"
                readonly
                required
                variant="outlined"
                density="compact"
                bg-color="white"
              ></v-text-field>
              <v-text-field
                :model-value="item.details"
                label="Details"
                readonly
                required
                variant="outlined"
                density="compact"
                hide-details
                bg-color="white"
              ></v-text-field>
            </v-col>
          </v-row>
          <v-row
            class="my-0"
            v-if="i < revisionLogs.length - 1"
          >
            <v-col cols="12">
              <v-divider class="my-1 bg-black"></v-divider>
            </v-col>
          </v-row>
        </div>
      </template>
    </v-card-text>
  </v-card>
</template>

<script>
import RevisionLogTypeSelect from "@/components/Sites/site-forms/management/RevisionLogTypeSelect.vue"

export default {
  name: "RevisionLogsViewer",
  components: { RevisionLogTypeSelect },
  props: {
    modelValue: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    revisionLogs() {
      return this.modelValue
    },
  },
}
</script>

<style scoped></style>
