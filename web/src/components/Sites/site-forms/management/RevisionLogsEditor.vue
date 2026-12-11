<template>
  <v-card
    class="default"
    tag="section"
  >
    <v-card-text tag="form">
      <h3>Revision Logs</h3>
      <div v-if="!revisionLogs.length">No revision logs found.</div>
      <div
        v-for="(item, i) in revisionLogs"
        :key="`log-${i + 1}`"
      >
        <v-row>
          <v-col cols="5">
            <RevisionLogTypeSelect
              v-model="item.revisionLogType"
              variant="outlined"
              density="compact"
              bg-color="white"
            />
            <v-text-field
              :readonly="!isEditing"
              v-model="item.revisedBy"
              label="Revised By"
              required
              variant="outlined"
              density="compact"
              hide-details
              bg-color="white"
            />
          </v-col>
          <v-col cols="5">
            <v-text-field
              :readonly="!isEditing"
              v-model="item.revisionDate"
              label="Date"
              required
              variant="outlined"
              density="compact"
              bg-color="white"
            />
            <v-text-field
              :readonly="!isEditing"
              v-model="item.details"
              label="Details"
              required
              variant="outlined"
              density="compact"
              hide-details
              bg-color="white"
            />
          </v-col>
          <v-col cols="2">
            <v-btn
              class="my-0 float-right"
              color="warning"
              size="x-small"
              icon
              title="Remove"
              @click="removeLog(i)"
            >
              <v-icon>mdi-close</v-icon>
            </v-btn>
          </v-col>
        </v-row>
        <v-row
          class="my-0"
          v-if="i < revisionLogs.length - 1"
        >
          <v-col cols="10">
            <v-divider class="my-1 bg-black"></v-divider>
          </v-col>
        </v-row>
      </div>
    </v-card-text>
    <v-card-actions v-if="isEditing">
      <v-btn
        class="my-0"
        color="primary"
        @click="addLog"
      >
        Add New
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import RevisionLogTypeSelect from "@/components/Sites/site-forms/management/RevisionLogTypeSelect.vue"
import { useCurrentUser } from "@/use-legacy/use-current-user"

export default {
  name: "RevisionLogsEditor",
  components: { RevisionLogTypeSelect },
  props: {
    modelValue: {
      type: Array,
      default: () => [],
    },
    placeId: {
      type: [String, Number],
      required: true,
    },
  },
  setup() {
    const { fullName: currentUserFullName } = useCurrentUser()
    return { currentUserFullName }
  },
  computed: {
    revisionLogs() {
      return this.modelValue
    },
    isEditing() {
      return this.$route.path.includes("/edit")
    },
  },
  methods: {
    addLog() {
      let date = new Date()
      let month = ("0" + (date.getMonth() + 1)).slice(-2)
      let day = ("0" + date.getDate()).slice(-2)

      this.revisionLogs.push({
        placeId: this.placeId,
        revisionLogType: 5,
        revisionDate: `${date.getFullYear()}-${month}-${day}`,
        revisedBy: this.currentUserFullName, // this should be set in the back-end for security reasons.
      })
    },
    removeLog(index) {
      this.revisionLogs.splice(index, 1)
    },
  },
}
</script>

<style scoped></style>
