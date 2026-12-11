<template>
  <div>
    <v-dialog
      v-if="mode == 'new'"
      v-model="dialog"
      persistent
      max-width="600px"
    >
      <template v-slot:activator="{ props }">
        <v-btn
          color="primary"
          v-bind="props"
          variant="outlined"
          class="ml-auto mr-1"
          @click="openNewDialog"
        >
          ADD INSPECTION
        </v-btn>
      </template>
      <v-card>
        <v-card-title>
          <span class="text-headline-medium">New Inspection</span>
        </v-card-title>
        <v-card-text>
          <v-container>
            <v-form
              v-model="valid"
              ref="inspectionDialog"
            >
              <v-row>
                <v-col cols="12">
                  <v-autocomplete
                    v-if="typeGrid"
                    variant="outlined"
                    density="compact"
                    clearable
                    @click="searchSites"
                    :items="siteList"
                    v-model:search="siteSearch"
                    :loading="loadingSites"
                    name="Site"
                    item-title="SiteName"
                    item-value="SiteID"
                    label="Site"
                    v-model="fields.SiteID"
                    :rules="rules"
                  ></v-autocomplete>
                  <label v-else>
                    <h3>{{ Site.SiteName }}</h3>
                  </label>
                </v-col>
                <v-col cols="6">
                  <v-text-field
                    variant="outlined"
                    density="compact"
                    v-model="fields.InspectedBy"
                    label="Inspected By"
                    :rules="rules"
                  ></v-text-field>
                </v-col>
                <v-col cols="6">
                  <DateField
                    v-model="fields.InspectionDate"
                    label="Inspection Date"
                    :rules="rules"
                    variant="outlined"
                    density="compact"
                  />
                </v-col>
                <v-col cols="12">
                  <v-textarea
                    variant="outlined"
                    density="compact"
                    v-model="fields.Description"
                    label="Description"
                    :rules="rules"
                  ></v-textarea>
                </v-col>
              </v-row>
              <DocumentHandler :default="true" />
            </v-form>
          </v-container>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn
            color="grey-darken-1"
            variant="text"
            @click="dialog = false"
          >
            Close
          </v-btn>
          <v-btn
            color="blue-darken-1"
            variant="text"
            @click="saveNew()"
          >
            Save
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- view/edit dialog -->
    <v-dialog
      v-if="mode == 'edit'"
      v-model="editDialog"
      persistent
      max-width="700px"
    >
      <template #activator="{ props: dialogProps }">
        <v-tooltip location="bottom">
          <template #activator="{ props: tooltipProps }">
            <v-btn
              v-bind="{ ...dialogProps, ...tooltipProps }"
              icon
              variant="text"
              class="text-grey-darken-2"
              @click="openEditDialog()"
            >
              <v-icon size="small">mdi-eye</v-icon>
            </v-btn>
          </template>
          <span>View</span>
        </v-tooltip>
      </template>

      <v-card>
        <v-card-title>
          <v-col
            class="d-flex flex-row"
            cols="12"
          >
            <span class="text-headline-medium mt-3">{{ textMode }} Inspection</span>
            <v-spacer></v-spacer>
            <DeleteDialog
              :type="'Inspection'"
              :id="editFields.InspectID"
              @deleteItem="deleteItem"
            />
            <v-btn
              color="success"
              variant="text"
              @click="editMode"
              >Edit</v-btn
            >
          </v-col>
        </v-card-title>
        <v-card-text>
          <v-container>
            <v-form
              v-model="form2"
              ref="inspectionEditDialog"
            >
              <v-row>
                <v-col cols="6">
                  <v-text-field
                    :readonly="!internalEditMode"
                    variant="outlined"
                    density="compact"
                    v-model="editFields.InspectedBy"
                    label="Inspected By"
                    :rules="rules"
                  ></v-text-field>
                </v-col>
                <v-col cols="6">
                  <DateField
                    v-model="editFields.InspectionDate"
                    label="Inspection Date"
                    :rules="rules"
                    :disabled="!internalEditMode"
                    variant="outlined"
                    density="compact"
                  />
                </v-col>
                <v-col cols="12">
                  <v-textarea
                    :readonly="!internalEditMode"
                    variant="outlined"
                    density="compact"
                    v-model="editFields.Description"
                    label="Description"
                    :rules="rules"
                  ></v-textarea>
                </v-col>
              </v-row>
              <v-divider></v-divider>
              <v-row>
                <v-col cols="12">
                  <v-row>
                    <v-col
                      cols="12"
                      class="d-flex flex-row"
                    >
                      <v-spacer></v-spacer>
                      <ActionDialog
                        :mode="'new'"
                        :type="'inspection'"
                        :Site="{
                          SiteName: Site.SiteName,
                          SiteID: Site.SiteID,
                        }"
                        :Inspection="editFields"
                        class="ml-auto mr-1"
                        @newAction="newAction"
                      />
                    </v-col>
                  </v-row>
                  <v-row>
                    <v-col cols="12">
                      <v-data-table
                        :headers="actionHeaders"
                        :items="actions"
                        :items-per-page="5"
                        class="elevation-0"
                      ></v-data-table>
                    </v-col>
                  </v-row>
                </v-col>
              </v-row>
              <v-divider></v-divider>
              <DocumentHandler
                :doclist="docs"
                @newDocumment="newDocumment"
                :objID="{
                  key: 'InspectID',
                  doctype: 'inspections',
                  value: dataToEdit.item.InspectID,
                }"
                :displayDelete="internalEditMode"
                @deletedItem="deletedDoc"
              />
            </v-form>
          </v-container>
        </v-card-text>
        <v-card-actions>
          <v-btn
            color="grey-darken-1"
            variant="text"
            @click="closeDialog()"
          >
            Close{{ cancelActive }}
          </v-btn>
          <v-spacer></v-spacer>
          <v-btn
            color="blue-darken-1"
            variant="text"
            @click="saveEdit()"
            :disabled="!form2"
            :loading="loading"
          >
            Save
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import DateField from "@/components/DateField.vue"
import DeleteDialog from "./DeleteDialog.vue"
import { useCurrentUser } from "@/use-legacy/use-current-user"
import ActionDialog from "./ActionDialog.vue"
import interpretiveSites from "../../../controllers/interpretive-sites"
import DocumentHandler from "./DocumentHandler.vue"
export default {
  props: ["mode", "Site", "dataToEdit"],
  emits: ["deletedInspection", "newInspection", "editInspection"],
  components: { DateField, DocumentHandler, ActionDialog, DeleteDialog },
  setup() {
    const { fullName: username } = useCurrentUser()
    return { username }
  },
  data: () => ({
    dialog: false,
    loading: false,
    fields: {},
    editFields: {},
    valid: false,
    internalEditMode: false,
    rules: [(value) => !!value || "Required."],
    //editDialog
    editDialog: false,
    form2: false,
    actionHeaders: [
      { title: "Action Required", key: "ActionDesc" },
      { title: "To be Completed by", key: "CompletedBy" },
      { title: "Priority", key: "Priority" },
      { title: "Completed date", key: "ActionCompleteDate" },
      { title: "Completion Notes", key: "CompletionDesc" },
    ],
    siteList: [],
    documments: [],
    siteSearch: "",
    actions: [],
    loadingSites: false,
    fieldsHistory: null,
  }),
  methods: {
    openNewDialog() {
      this.fields.InspectionDate = this.currentDate()
      this.fields.InspectedBy = this.username
    },
    async deleteItem(id) {
      await interpretiveSites.removeInspection(id)
      this.$emit("deletedInspection", this.dataToEdit.index)
      this.editDialog = false
    },
    currentDate() {
      return new Date().toISOString().split("T")[0]
    },
    newAction(data) {
      this.actions.push(data)
    },
    async deletedDoc() {
      await this.getDocs()
    },
    async newDocumment() {
      await this.getDocs()
    },
    closeDialog() {
      if (this.internalEditMode) {
        this.internalEditMode = false
        this.editFields = { ...this.fieldsHistory }
      }
      this.editDialog = false
    },
    editMode() {
      this.fieldsHistory = { ...this.editFields }
      this.internalEditMode = true
    },
    async searchSites() {
      this.loadingSites = true
      let list = await interpretiveSites.get(
        0,
        5,
        "SiteName",
        "asc",
        this.siteSearch,
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        ""
      )
      this.siteList = list.body
      this.loadingSites = false
    },
    async saveNew() {
      this.loading = true
      let { InspectionDate, InspectedBy, Description } = this.fields
      // this.$emit('newInspection', {
      // 	InspectionDate,
      // 	InspectedBy,
      // 	Description,
      // 	new: true,
      // });
      if (!this.typeGrid) {
        let res = await interpretiveSites.postInspection({
          item: {
            SiteID: this.Site.SiteID,
            InspectionDate,
            InspectedBy,
            Description,
          },
        })
        this.$emit("newInspection", res)
      }

      this.$refs.inspectionDialog.reset()
      this.loading = false
      this.dialog = false
    },
    async saveEdit() {
      this.loading = true
      let { InspectionDate, InspectedBy, Description } = this.editFields
      let data = {
        InspectionDate,
        InspectedBy,
        Description,
      }
      let res = await interpretiveSites.putInspection(this.dataToEdit.InspectID, { item: data })
      this.$emit("editInspection", res, this.dataToEdit.index)
      this.$refs.inspectionEditDialog.reset()
      this.loading = false
      this.editDialog = false
    },
    async openEditDialog() {
      this.editFields = { ...this.dataToEdit.item }
      if (this.editFields.InspectionDate) {
        this.editFields.InspectionDate = this.editFields.InspectionDate.split("T")[0]
      }

      await this.getDocs()
      await this.getActions()
      this.editDialog = true
    },
    async getActions() {
      let res = await interpretiveSites.getActionsByInspectID(this.dataToEdit.item.InspectID)
      this.actions = [...res]
    },
    async getDocs() {
      let res = await interpretiveSites.getDocumentsGeneral(
        "inspections",
        this.dataToEdit.item.InspectID
      )
      this.documments = [...res.data]
    },
  },
  computed: {
    docs() {
      return this.documments ? this.documments : []
    },
    typeGrid() {
      return this.type === "grid"
    },
    typeSiteView() {
      return this.type === "siteview"
    },
    textMode() {
      return this.internalEditMode ? "Edit" : "View"
    },
    cancelActive() {
      return this.internalEditMode ? "/Cancel" : ""
    },
  },
}
</script>
