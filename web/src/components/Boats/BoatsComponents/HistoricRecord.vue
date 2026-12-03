<template>
  <div>
    <v-row>
      <v-col
        cols="12"
        class="d-flex"
      >
        <v-text-field
          variant="outlined"
          density="compact"
          prepend-icon="mdi-magnify"
          class="mx-4"
          hide-details
          label="Search"
          v-model="search"
          v-if="mode != 'new'"
        ></v-text-field>

        <v-spacer></v-spacer>

        <v-btn
          class="text-black"
          v-if="mode != 'view'"
          :disabled="addingItem"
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
            v-model:items-per-page="itemsPerPage"
            :items-per-page-options="[10, 20, 30, 100]"
          >
            <template #top="{ itemsLength }">
              <h2 class="mx-4 mt-2">
                {{ Math.min(itemsLength, itemsPerPage) }} results out of {{ itemsLength }}
              </h2>
              <v-divider inset></v-divider>
            </template>
            <template
              v-slot:body.prepend
              v-if="addingItem"
            >
              <tr>
                <td>
                  <v-textarea
                    variant="outlined"
                    density="compact"
                    class="mt-3"
                    v-model="historicRecordHelper"
                  ></v-textarea>
                </td>
                <td>
                  <v-textarea
                    variant="outlined"
                    density="compact"
                    class="mt-3"
                    v-model="referenceHelper"
                  ></v-textarea>
                </td>
                <td>
                  <v-tooltip location="top">
                    <template v-slot:activator="{ props }">
                      <v-btn
                        v-if="boatID"
                        v-bind="props"
                        :disabled="!referenceHelper && !historicRecordHelper"
                        icon
                        variant="text"
                        class="text-black"
                        color="success"
                        @click="newBoatItem()"
                      >
                        <v-icon size="small">mdi-check</v-icon>
                      </v-btn>
                      <v-btn
                        v-else
                        v-bind="props"
                        :disabled="!referenceHelper && !historicRecordHelper"
                        icon
                        variant="text"
                        class="text-black"
                        color="success"
                        @click="newOwnerItem()"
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
            <template v-slot:item.HistoryText="{ item, index }">
              <div v-if="editTable == index">
                <v-textarea
                  variant="outlined"
                  density="compact"
                  class="mt-3"
                  v-model="historicRecordHelper"
                ></v-textarea>
              </div>
              <div v-else>{{ item.HistoryText }}</div>
            </template>
            <template v-slot:item.Reference="{ item, index }">
              <div v-if="editTable == index">
                <v-textarea
                  variant="outlined"
                  density="compact"
                  class="mt-3"
                  v-model="referenceHelper"
                ></v-textarea>
              </div>
              <div v-else>{{ item.Reference }}</div>
            </template>
            <template v-slot:item.actions="{ index, item }">
              <v-tooltip
                location="bottom"
                v-if="editTable == index"
              >
                <template v-slot:activator="{ props }">
                  <v-btn
                    v-if="boatID"
                    v-bind="props"
                    :disabled="referenceHelper === '' || historicRecordHelper === ''"
                    icon
                    variant="text"
                    class="text-black"
                    color="success"
                    @click="saveTableToBoat(index)"
                  >
                    <v-icon size="small">mdi-check</v-icon>
                  </v-btn>
                  <v-btn
                    v-else
                    v-bind="props"
                    :disabled="referenceHelper === '' || historicRecordHelper === ''"
                    icon
                    variant="text"
                    class="text-black"
                    color="success"
                    @click="saveTableToOwner(index)"
                  >
                    <v-icon size="small">mdi-check</v-icon>
                  </v-btn>
                </template>
                <span>Save changes</span>
              </v-tooltip>
              <v-tooltip
                location="bottom"
                v-if="editTable != index && mode != 'view'"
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
    <v-overlay
      :model-value="overlay"
      class="align-center justify-center"
    >
      <v-progress-circular
        indeterminate
        size="64"
      ></v-progress-circular>
    </v-overlay>
  </div>
</template>

<script>
import histories from "../../../controllers/histories"
export default {
  name: "historicRecord",
  props: ["historicRecords", "mode", "boatID", "ownerID"],
  emits: ["historicRecordChange"],
  data: () => ({
    search: "",
    headers: [
      { title: "Historic Record", key: "HistoryText" },
      { title: "Reference", key: "Reference" },
      { title: "Actions", key: "actions", sortable: false },
    ],
    editTable: -1,
    data: [],
    //helper vars for when v-model is not an option (inside the datatable)
    historicRecordHelper: "",
    referenceHelper: "",
    overlay: false,
    addingItem: false,
    itemsPerPage: 50,
  }),
  mounted() {
    this.data = this.historicRecords
  },
  methods: {
    //functions for editing the table values
    changeEditTable(index, item) {
      this.editTable = index
      this.historicRecordHelper = item.HistoryText
      this.referenceHelper = item.Reference
    },
    closeEditTable() {
      this.editTable = -1
      //this.data.shift();
    },
    async saveTableToBoat(index) {
      this.overlay = true
      let data = {
        history: {
          HistoryText: this.historicRecordHelper,
          Reference: this.referenceHelper,
          UID: this.boatID,
        },
      }
      let resp = await histories.put(this.data[index].id, data)
      if (resp.message == "success") {
        this.data[index].Reference = this.referenceHelper
        this.data[index].HistoryText = this.historicRecordHelper
      }
      this.overlay = false

      this.editTable = -1
    },
    async saveTableToOwner(index) {
      this.overlay = true
      let data = {
        history: {
          HistoryText: this.historicRecordHelper,
          Reference: this.referenceHelper,
          OwnerId: this.ownerID,
        },
      }
      ////console.log(this.data[index].id);
      let resp = await histories.putOwner(this.data[index].Id, data)
      if (resp.message == "success") {
        this.data[index].Reference = this.referenceHelper
        this.data[index].HistoryText = this.historicRecordHelper
      }
      this.overlay = false

      this.editTable = -1
    },
    addRecord() {
      //this.$emit('addRecord')
      this.historicRecordHelper = null
      this.referenceHelper = null
      this.addingItem = true
    },
    //for adding a new item
    async newBoatItem() {
      this.overlay = true
      let data = {
        history: {
          HistoryText: this.historicRecordHelper,
          Reference: this.referenceHelper,
          UID: this.boatID,
        },
      }
      let resp = await histories.post(data)

      if (resp[0].HistoryText);
      this.data.unshift(resp[0])
      this.overlay = false
      this.historicRecordHelper = null
      this.referenceHelper = null
      this.addingItem = false
    },
    async newOwnerItem() {
      this.overlay = true
      let data = {
        history: {
          HistoryText: this.historicRecordHelper,
          Reference: this.referenceHelper,
          OwnerId: this.ownerID,
        },
      }
      let resp = await histories.postOwner(data)
      ////console.log(resp);
      if (resp[0].HistoryText);
      this.data.unshift(resp[0])
      this.overlay = false
      this.historicRecordHelper = null
      this.referenceHelper = null
      this.addingItem = false
    },
    cancelItem() {
      this.addingItem = false
    },
  },
  watch: {
    data: {
      handler(val) {
        if (val != undefined) {
          this.$emit("historicRecordChange", val)
        }
      },
      deep: true,
    },
  },
}
</script>
