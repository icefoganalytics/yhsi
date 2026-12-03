<template>
  <div class="px-5 py-3">
    <h3>Revision Logs</h3>
    <template v-if="revisionLogs.length === 0"><span>No revision logs</span></template>
    <template v-else>
      <div
        v-for="(item, i) in revisionLogs"
        :key="`log-${i + 1}`"
      >
        <v-row>
          <v-col cols="6">
            <RevisionLogTypeSelect
              :value="item.revisionLogType"
              readonly
              outlined
              dense
            ></RevisionLogTypeSelect>
            <v-text-field
              :value="item.revisedBy"
              label="Revised By"
              readonly
              required
              outlined
              dense
              hide-details
            ></v-text-field>
          </v-col>
          <v-col cols="6">
            <v-text-field
              :value="item.revisionDate"
              label="Date"
              readonly
              required
              outlined
              dense
            ></v-text-field>
            <v-text-field
              :value="item.details"
              label="Details"
              readonly
              required
              outlined
              dense
              hide-details
            ></v-text-field>
          </v-col>
        </v-row>
        <v-row
          class="my-0"
          v-if="i < revisionLogs.length - 1"
        >
          <v-col cols="12">
            <v-divider class="my-1 black"></v-divider>
          </v-col>
        </v-row>
      </div>
    </template>
  </div>
</template>

<script>
import RevisionLogTypeSelect from "@/components/Sites/site-forms/management/RevisionLogTypeSelect.vue"

export default {
  name: "RevisionsLogViewer",
  components: { RevisionLogTypeSelect },
  props: {
    value: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    revisionLogs() {
      return this.value
    },
  },
}
</script>

<style scoped></style>
