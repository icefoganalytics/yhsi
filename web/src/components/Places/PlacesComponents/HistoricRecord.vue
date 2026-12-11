<template>
  <div>
    <v-row>
      <v-col
        cols="12"
        class="d-flex"
      >
        <v-text-field
          v-if="mode != 'new'"
          flat
          prepend-icon="mdi-magnify"
          class="mt-4"
          hide-details
          label="Search"
          v-model="search"
          density="compact"
          variant="outlined"
          bg-color="white"
        ></v-text-field>

        <v-spacer></v-spacer>

        <v-btn
          v-if="mode != 'view'"
          color="primary"
          :disabled="disableAddRecord"
          @click="addRecord"
          >Add Historic Record</v-btn
        >
      </v-col>
    </v-row>
    <v-row>
      <v-col cols="12">
        <v-card>
          <v-data-table
            :headers="headers"
            :items="data"
            :search="search"
            :items-per-page-options="[10, 30, 100]"
          >
            <template
              v-slot:body.prepend="{}"
              v-if="addingItem"
            >
              <tr>
                <td>
                  <v-textarea v-model="historicRecordHelper"></v-textarea>
                </td>
                <td>
                  <v-textarea v-model="referenceHelper"></v-textarea>
                </td>
                <td>
                  <v-checkbox
                    density="compact"
                    v-model="restrictedHelper"
                    label=""
                    :true-value="1"
                    :false-value="0"
                  ></v-checkbox>
                </td>
                <td>
                  <v-tooltip location="bottom">
                    <template v-slot:activator="{ props }">
                      <v-btn
                        v-bind="props"
                        :disabled="!historicRecordHelper"
                        icon
                        variant="text"
                        class="text-black"
                        color="success"
                        @click="saveNewRecord()"
                      >
                        <v-icon size="small">mdi-check</v-icon>
                      </v-btn>
                    </template>
                    <span>Save changes</span>
                  </v-tooltip>
                  <v-tooltip location="bottom">
                    <template v-slot:activator="{ props }">
                      <v-btn
                        v-bind="props"
                        icon
                        variant="text"
                        class="text-black"
                        @click="cancelItem()"
                      >
                        <v-icon size="small">mdi-close</v-icon>
                      </v-btn>
                    </template>
                    <span>Cancel</span>
                  </v-tooltip>
                </td>
              </tr>
            </template>
            <template v-slot:item.historyText="{ item, index }">
              <div v-if="editTable == index">
                <v-textarea v-model="historicRecordHelper"></v-textarea>
              </div>
              <div v-else>{{ item.historyText }}</div>
            </template>
            <template v-slot:item.reference="{ item, index }">
              <div v-if="editTable == index">
                <v-textarea v-model="referenceHelper"></v-textarea>
              </div>
              <div v-else>{{ item.reference }}</div>
            </template>
            <template v-slot:item.restricted="{ index, item }">
              <v-checkbox
                v-if="editTable == index"
                density="compact"
                v-model="restrictedHelper"
                :disabled="mode != 'edit' || editTable != index"
                label=""
                :true-value="1"
                :false-value="0"
              ></v-checkbox>
              <v-checkbox
                v-else
                density="compact"
                v-model="item.restricted"
                :disabled="mode != 'edit' || editTable != index"
                label=""
                :true-value="1"
                :false-value="0"
              ></v-checkbox>
            </template>
            <template
              v-if="mode == 'edit'"
              v-slot:item.actions="{ index, item }"
            >
              <v-tooltip
                location="bottom"
                v-if="editTable != index && !addingItem"
              >
                <template v-slot:activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon
                    variant="text"
                    class="text-black"
                    @click="changeEditTable(index, item)"
                  >
                    <v-icon size="small"> mdi-pencil</v-icon>
                  </v-btn>
                </template>
                <span>Edit</span>
              </v-tooltip>
              <v-tooltip
                location="bottom"
                v-if="editTable == index"
              >
                <template v-slot:activator="{ props }">
                  <v-btn
                    v-if="placeId"
                    v-bind="props"
                    :disabled="referenceHelper === '' || historicRecordHelper === ''"
                    icon
                    variant="text"
                    class="text-black"
                    color="success"
                    @click="saveRecord(index)"
                  >
                    <v-icon size="small">mdi-check</v-icon>
                  </v-btn>
                </template>
                <span>Save changes</span>
              </v-tooltip>
              <v-tooltip
                location="bottom"
                v-if="editTable == index"
              >
                <template v-slot:activator="{ props }">
                  <v-btn
                    v-bind="props"
                    icon
                    variant="text"
                    class="text-black"
                    @click="closeEditTable(index)"
                  >
                    <v-icon size="small">mdi-close</v-icon>
                  </v-btn>
                </template>
                <span>Cancel</span>
              </v-tooltip>
            </template>
          </v-data-table>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script>
import { YTPLACEHISTORY_URL } from "../../../urls"
import axios from "axios"
import { useSnack } from "@/use-legacy/use-snack"
export default {
  name: "historicRecord",
  props: ["historicRecords", "mode", "placeId"],
  emits: ["historic-record-change"],
  setup() {
    const { notify } = useSnack()
    return { notify }
  },
  data: () => ({
    search: "",
    headers: [
      { title: "Historic Record", key: "historyText" },
      { title: "Reference", key: "reference" },
      { title: "Restricted", key: "restricted" },
      { title: "", key: "actions", sortable: false },
    ],
    editTable: -1,
    data: [],
    //helper vars for when v-model is not an option (inside the datatable)
    historicRecordHelper: "",
    referenceHelper: "",
    restrictedHelper: "",
    addingItem: false,
  }),
  created() {
    this.data = this.historicRecords
  },
  methods: {
    //functions for editing the table values
    changeEditTable(index, item) {
      this.editTable = index
      this.historicRecordHelper = item.historyText
      this.referenceHelper = item.reference
      this.restrictedHelper = item.restricted
    },
    closeEditTable() {
      this.editTable = -1
      //this.data.shift();
    },
    async saveRecord(index) {
      let body = {
        historyText: this.historicRecordHelper,
        reference: this.referenceHelper,
        restricted: this.restrictedHelper,
        placeId: this.placeId,
      }

      axios
        .put(`${YTPLACEHISTORY_URL}/${this.data[index].id}`, body)
        .then(() => {
          this.notify("Record saved", { type: "success", timeout: 5000 })
          this.data[index].reference = this.referenceHelper
          this.data[index].historyText = this.historicRecordHelper
          this.data[index].restricted = this.restrictedHelper
          this.editTable = -1
        })
        .catch((err) => {
          this.notify(err, { type: "warning", timeout: 5000 })
        })
    },
    addRecord() {
      //this.$emit('addRecord')
      this.historicRecordHelper = null
      this.referenceHelper = null
      this.restrictedHelper = null
      this.addingItem = true
    },
    //for adding a new item
    async saveNewRecord() {
      let body = {
        historyText: this.historicRecordHelper,
        reference: this.referenceHelper,
        restricted: this.restrictedHelper,
        placeId: this.placeId,
      }
      axios
        .post(`${YTPLACEHISTORY_URL}/`, body)
        .then((resp) => {
          this.notify("Record added", { type: "success", timeout: 5000 })
          // Add the placeHistory record that was just created to data
          if (resp.data[0].HistoryText);
          let respData = {}
          respData.historyText = resp.data[0].HistoryText
          respData.reference = resp.data[0].Reference
          respData.restricted = resp.data[0].Restricted
          respData.placeId = resp.data[0].PlaceId
          respData.id = resp.data[0].Id
          this.data.push(respData)
          this.historicRecordHelper = null
          this.referenceHelper = null
          this.restrictedHelper = null
          this.addingItem = false
          this.editTable = -1
        })
        .catch((err) => {
          this.notify(err, { type: "warning", timeout: 5000 })
        })
    },
    cancelItem() {
      this.addingItem = false
    },
  },
  computed: {
    disableAddRecord() {
      if (this.addingItem) {
        return true
      }
      if (this.editTable >= 0) {
        return true
      }
      return false
    },
  },
  watch: {
    data: {
      /* eslint-disable */
      handler() {
        this.$emit("historic-record-change")
      } /* eslint-enable */,
      deep: true,
    },
  },
}
</script>
