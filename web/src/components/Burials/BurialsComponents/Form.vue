<template>
  <v-sheet>
    <v-breadcrumbs
      :items="breadcrumbItems"
      divider=">"
      class="px-0"
    ></v-breadcrumbs>
    <v-row>
      <v-col
        cols="12"
        class="d-flex"
      >
        <div class="d-flex mb-2">
          <h1 class="mt-auto mb-auto">{{ fields.FirstName }} {{ fields.LastName }}</h1>
        </div>
        <v-spacer></v-spacer>
        <!-- buttons for the view state -->
        <v-btn
          color="primary"
          class="mx-1"
          @click="editMode"
          v-if="isView && userIsEditor"
        >
          <v-icon class="mr-1">mdi-pencil</v-icon>
          Edit
        </v-btn>
        <v-btn
          color="info"
          class="mx-1"
          @click="downloadPdf"
          :loading="loadingPdf"
        >
          <v-icon class="mr-1">mdi-printer</v-icon>
          Print
        </v-btn>
        <!-- buttons for the edit state -->
        <v-btn
          variant="outlined"
          color="warning"
          class="mx-1"
          @click="cancelEdit"
          v-if="isEdit"
        >
          <v-icon>mdi-close</v-icon>
          Cancel
        </v-btn>
        <v-btn
          color="success"
          :disabled="showSave < 1"
          v-if="!isView"
          @click="saveChanges"
        >
          <v-icon class="mr-1">mdi-check</v-icon>
          Save
        </v-btn>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12">
        <v-expansion-panels
          v-model="panel"
          multiple
        >
          <v-expansion-panel>
            <v-expansion-panel-title>
              <h2>Information</h2>
            </v-expansion-panel-title>
            <v-expansion-panel-text>
              <v-row>
                <v-col cols="8">
                  <v-row>
                    <v-col cols="6">
                      <h4>Name</h4>
                      <v-text-field
                        name="FirstName"
                        label="First Name"
                        variant="outlined"
                        density="compact"
                        v-model="fields.FirstName"
                        :readonly="isView"
                      ></v-text-field>
                      <v-text-field
                        name="LastName"
                        label="Last Name"
                        variant="outlined"
                        density="compact"
                        v-model="fields.LastName"
                        :readonly="isView"
                      ></v-text-field>
                    </v-col>
                    <v-col cols="6">
                      <h4>Origin</h4>

                      <v-autocomplete
                        v-model="fields.OriginCountry"
                        :items="getCountries"
                        variant="outlined"
                        density="compact"
                        :readonly="isView"
                        item-title="label"
                        item-value="label"
                        label="Origin Country"
                      >
                        <template v-slot:selection="data">
                          <v-img
                            :src="`https://flagcdn.com/w20/${data.item.code.toLowerCase()}.png`"
                            :lazy-src="`https://flagcdn.com/w20/${data.item.code.toLowerCase()}.png`"
                            class="mr-2"
                            width="20"
                          ></v-img>
                          {{ data.item.label }}
                        </template>
                        <template v-slot:item="{ props, item }">
                          <v-list-item
                            v-bind="props"
                            :title="item.label"
                          >
                            <template #prepend>
                              <v-img
                                :src="`https://flagcdn.com/w20/${item.code.toLowerCase()}.png`"
                                :lazy-src="`https://flagcdn.com/w20/${item.code.toLowerCase()}.png`"
                                class="mr-2"
                                width="20"
                              ></v-img>
                            </template>
                          </v-list-item>
                        </template>
                      </v-autocomplete>

                      <v-text-field
                        name="Province"
                        variant="outlined"
                        density="compact"
                        label="Province/State of Origin"
                        v-model="fields.OriginState"
                        :readonly="isView"
                      ></v-text-field>
                      <v-text-field
                        name="City"
                        variant="outlined"
                        density="compact"
                        label="City of Origin"
                        :readonly="isView"
                        v-model="fields.OriginCity"
                      ></v-text-field>
                    </v-col>
                  </v-row>
                  <v-row>
                    <v-col cols="6">
                      <h4>Birth / Death</h4>
                      <v-row>
                        <v-col cols="4">
                          <v-text-field
                            variant="outlined"
                            density="compact"
                            name="Birth Day"
                            label="Birth Day"
                            v-model="fields.BirthDay"
                            :readonly="isView"
                          ></v-text-field>
                        </v-col>
                        <v-col cols="4">
                          <v-text-field
                            variant="outlined"
                            density="compact"
                            name="Birth Month"
                            label="Birth Month"
                            v-model="fields.BirthMonth"
                            :readonly="isView"
                          ></v-text-field>
                        </v-col>
                        <v-col cols="4">
                          <v-text-field
                            variant="outlined"
                            density="compact"
                            name="Birth Year"
                            label="Birth Year"
                            v-model="fields.BirthYear"
                            :readonly="isView"
                          ></v-text-field>
                        </v-col>
                      </v-row>
                      <v-row>
                        <v-col cols="4">
                          <v-text-field
                            variant="outlined"
                            density="compact"
                            name="Death Day"
                            label="Death Day"
                            v-model="fields.DeathDay"
                            :readonly="isView"
                          ></v-text-field>
                        </v-col>
                        <v-col cols="4">
                          <v-text-field
                            variant="outlined"
                            density="compact"
                            name="Death Month"
                            label="Death Month"
                            v-model="fields.DeathMonth"
                            :readonly="isView"
                          ></v-text-field>
                        </v-col>
                        <v-col cols="4">
                          <v-text-field
                            variant="outlined"
                            density="compact"
                            name="Death Year"
                            label="Death Year"
                            v-model="fields.DeathYear"
                            :readonly="isView"
                          ></v-text-field>
                        </v-col>
                      </v-row>
                    </v-col>
                    <v-col cols="6">
                      <h4>Age</h4>
                      <v-text-field
                        name="Age"
                        variant="outlined"
                        density="compact"
                        label="Age"
                        v-model="fields.Age"
                        :readonly="isView"
                      ></v-text-field>
                    </v-col>
                    <v-col cols="4"></v-col>
                  </v-row>
                </v-col>
                <v-col cols="4">
                  <GenericRecordPhotosCard
                    v-if="infoLoaded && !isNew"
                    record="burial"
                    :recordId="currentBurialID"
                    :showAddPhotoButton="isEdit"
                  />
                  <EmptyPhotosCard v-else />
                </v-col>
              </v-row>
            </v-expansion-panel-text>
          </v-expansion-panel>
          <v-expansion-panel>
            <v-expansion-panel-title>
              <h2>History</h2>
            </v-expansion-panel-title>
            <v-expansion-panel-text>
              <v-row>
                <v-col cols="3">
                  <v-row>
                    <v-col
                      cols="12"
                      class="d-flex flex-row align-center"
                    >
                      <h4 class="mt-5 mb-5">Religion</h4>
                    </v-col>
                  </v-row>

                  <v-select
                    :items="religions"
                    v-model="fields.Religion"
                    variant="outlined"
                    density="compact"
                    return-object
                    item-value="ReligionLUpID"
                    item-title="Religion"
                    label="Religion"
                    :readonly="isView"
                  ></v-select>
                </v-col>
                <v-col cols="3">
                  <v-row>
                    <v-col
                      cols="12"
                      class="d-flex flex-row align-center"
                    >
                      <h4 class="mt-5 mb-5">Occupations</h4>
                      <OccupationDialog
                        class="ml-auto mr-1"
                        v-if="!isView"
                        :mode="'new'"
                        :data="filteredOccupations"
                        @newOccupation="newOccupation"
                      />
                    </v-col>
                  </v-row>
                  <v-row>
                    <v-col cols="12">
                      <v-card v-if="fields.Occupations">
                        <v-list class="pa-0">
                          <template
                            v-for="(item, index) in fields.Occupations"
                            :key="`nl-${index}`"
                          >
                            <v-list-item v-if="!item.deleted">
                              <v-list-item-title>{{ item.Occupation }}</v-list-item-title>

                              <template #append>
                                <div class="d-flex flex-row">
                                  <OccupationDialog
                                    v-if="!isView"
                                    :mode="'edit'"
                                    :data="filteredOccupations"
                                    @editOccupation="editOccupation"
                                    :occupationToEdit="{
                                      index,
                                      Occupation: item,
                                    }"
                                  />
                                  <v-tooltip
                                    location="bottom"
                                    v-if="!isView"
                                  >
                                    <template v-slot:activator="{ props }">
                                      <v-btn
                                        v-bind="props"
                                        icon
                                        variant="text"
                                        class="text-grey-darken-2"
                                        @click="deleteOccupation(index)"
                                      >
                                        <v-icon size="small">mdi-trash-can</v-icon>
                                      </v-btn>
                                    </template>
                                    <span>Delete</span>
                                  </v-tooltip>
                                </div>
                              </template>
                            </v-list-item>
                            <v-divider></v-divider>
                          </template>
                        </v-list>
                      </v-card>
                    </v-col>
                  </v-row>
                </v-col>
                <v-col cols="6">
                  <v-row>
                    <v-col
                      cols="12"
                      class="d-flex flex-row align-center"
                    >
                      <h4 class="mt-5 mb-5">Memberships</h4>
                      <MembershipDialog
                        class="ml-auto mr-1"
                        v-if="!isView"
                        :mode="'new'"
                        :data="filteredMemberships"
                        @newMembership="newMembership"
                      />
                    </v-col>
                  </v-row>
                  <v-data-table
                    :headers="membershipHeaders"
                    :items="fields.Memberships"
                    :items-per-page="5"
                    class="elevation-0"
                  >
                    <template v-slot:item="{ item, index }">
                      <tr v-if="item.deleted != true">
                        <td class="parent-row">{{ item.Membership }}</td>
                        <td class="child-row">{{ item.Chapter }}</td>
                        <td class="child-row">{{ item.Notes }}</td>
                        <td class="child-row">
                          <div class="d-flex flex-row">
                            <MembershipDialog
                              v-if="!isView"
                              :mode="'edit'"
                              :data="filteredMemberships.concat(item)"
                              @editMembership="editMembership"
                              :membershipToEdit="{ index, Membership: item }"
                            />
                            <v-tooltip
                              location="bottom"
                              v-if="!isView"
                            >
                              <template v-slot:activator="{ props }">
                                <v-btn
                                  v-bind="props"
                                  icon
                                  variant="text"
                                  class="text-grey-darken-2"
                                  @click="deleteMembership(index)"
                                >
                                  <v-icon size="small">mdi-trash-can</v-icon>
                                </v-btn>
                              </template>
                              <span>Delete</span>
                            </v-tooltip>
                          </div>
                        </td>
                      </tr>
                    </template>
                  </v-data-table>
                </v-col>
              </v-row>
              <v-row>
                <v-col cols="6">
                  <h4 class="mt-5 mb-5">Person Notes</h4>
                  <v-textarea
                    label="Notes"
                    name="Notes"
                    v-model="fields.PersonNotes"
                    variant="outlined"
                    density="compact"
                    :readonly="isView"
                  ></v-textarea>
                </v-col>
                <v-col cols="6">
                  <h4 class="mt-5 mb-5">Gender</h4>
                  <v-radio-group
                    v-model="fields.Gender"
                    inline
                    :readonly="isView"
                  >
                    <v-radio
                      label="Male"
                      value="Male"
                    ></v-radio>
                    <v-radio
                      label="Female"
                      value="Female"
                    ></v-radio>
                    <v-radio
                      label="Other"
                      value="Other"
                    ></v-radio>
                  </v-radio-group>
                </v-col>
              </v-row>
            </v-expansion-panel-text>
          </v-expansion-panel>
          <v-expansion-panel>
            <v-expansion-panel-title>
              <h2>Death</h2>
            </v-expansion-panel-title>
            <v-expansion-panel-text>
              <v-row>
                <v-col cols="3">
                  <v-row>
                    <v-col
                      cols="12"
                      class="d-flex flex-row align-center"
                    >
                      <h4 class="mt-5 mb-5">Circumstance of Death</h4>
                    </v-col>
                  </v-row>
                  <v-select
                    :items="['Natural', 'Accidental', 'Murder', 'Unknown']"
                    v-model="fields.Manner"
                    variant="outlined"
                    density="compact"
                    label="Manner"
                    :readonly="isView"
                  ></v-select>

                  <v-select
                    :items="causes"
                    v-model="fields.Cause"
                    variant="outlined"
                    density="compact"
                    return-object
                    item-title="Cause"
                    label="Cause"
                    :readonly="isView"
                  ></v-select>
                </v-col>
                <v-col cols="3">
                  <v-row>
                    <v-col
                      cols="12"
                      class="d-flex flex-row align-center"
                    >
                      <h4 class="mt-5 mb-5">Funeral and Obituaries</h4>
                    </v-col>
                  </v-row>

                  <v-text-field
                    variant="outlined"
                    density="compact"
                    name="FunneralPaidBy"
                    v-model="fields.FuneralPaidBy"
                    label="Funneral paid by"
                    :readonly="isView"
                  ></v-text-field>

                  <v-row>
                    <v-col
                      cols="12"
                      class="d-flex flex-row align-center"
                    >
                      <h4 class="mt-5 mb-5">Sources</h4>
                      <SourceDialog
                        class="ml-auto mr-1"
                        @newSource="newSource"
                        :mode="'new'"
                      />
                    </v-col>
                  </v-row>

                  <v-row>
                    <v-col cols="12">
                      <v-card v-if="fields.Sources">
                        <v-list class="pa-0">
                          <template
                            v-for="(item, index) in fields.Sources"
                            :key="`nl-${index}`"
                          >
                            <v-list-item v-if="item.deleted == undefined">
                              <v-list-item-title>{{ item.Source }}</v-list-item-title>

                              <template #append>
                                <div class="d-flex flex-row">
                                  <SourceDialog
                                    v-if="!isView"
                                    :mode="'edit'"
                                    @editSource="editSource"
                                    :sourceToEdit="{ index, Source: item }"
                                  />
                                  <v-tooltip
                                    location="bottom"
                                    v-if="!isView"
                                  >
                                    <template v-slot:activator="{ props }">
                                      <v-btn
                                        v-bind="props"
                                        icon
                                        variant="text"
                                        class="text-grey-darken-2"
                                        @click="deleteSource(index)"
                                      >
                                        <v-icon size="small">mdi-trash-can</v-icon>
                                      </v-btn>
                                    </template>
                                    <span>Delete</span>
                                  </v-tooltip>
                                </div>
                              </template>
                            </v-list-item>
                            <v-divider></v-divider>
                          </template>
                        </v-list>
                      </v-card>
                    </v-col>
                  </v-row>
                </v-col>
                <v-col cols="6">
                  <v-row>
                    <v-col
                      cols="12"
                      class="d-flex flex-row align-center"
                    >
                      <h4 class="mt-5 mb-5">Next of Kin</h4>
                      <KinDialog
                        class="ml-auto mr-1"
                        v-if="!isView"
                        :mode="'new'"
                        :data="relationships"
                        :BurialID="currentBurialID"
                        @newKinship="newKinship"
                      />
                    </v-col>
                  </v-row>
                  <v-data-table
                    :headers="kinshipHeaders"
                    :items="fields.Kinships"
                    :items-per-page="5"
                    class="elevation-0"
                  >
                    <template v-slot:item="{ item, index }">
                      <tr v-if="item.deleted != true">
                        <td class="parent-row">{{ item.Name }}</td>
                        <td class="child-row">{{ item.Location }}</td>
                        <td class="child-row">{{ item.Quantity }}</td>
                        <td class="child-row">{{ item.Relationship }}</td>
                        <td class="child-row">
                          <div class="d-flex flex-row">
                            <KinDialog
                              v-if="!isView"
                              :mode="'edit'"
                              :data="relationships"
                              @editKinship="editKinship"
                              :kinToEdit="{ index, Kinship: item }"
                            />
                            <v-tooltip
                              location="bottom"
                              v-if="!isView"
                            >
                              <template v-slot:activator="{ props }">
                                <v-btn
                                  v-bind="props"
                                  icon
                                  variant="text"
                                  class="text-grey-darken-2"
                                  @click="deleteKinship(index)"
                                >
                                  <v-icon size="small">mdi-trash-can</v-icon>
                                </v-btn>
                              </template>
                              <span>Delete</span>
                            </v-tooltip>
                          </div>
                        </td>
                      </tr>
                    </template>
                  </v-data-table>
                </v-col>
              </v-row>
            </v-expansion-panel-text>
          </v-expansion-panel>
          <v-expansion-panel>
            <v-expansion-panel-title>
              <h2>Burial</h2>
            </v-expansion-panel-title>
            <v-expansion-panel-text>
              <v-row>
                <v-col cols="4">
                  <v-row>
                    <v-col
                      cols="6"
                      class="d-flex flex-row align-center"
                    >
                      <h4 class="mt-5 mb-5">Buried in Yukon?</h4>
                    </v-col>
                    <v-col cols="6">
                      <v-radio-group
                        v-model="fields.BuriedInYukon"
                        inline
                        :readonly="isView"
                      >
                        <v-radio
                          label="Yes"
                          value="y"
                        ></v-radio>
                        <v-radio
                          label="No"
                          value="n"
                        ></v-radio>
                      </v-radio-group>
                    </v-col>
                  </v-row>

                  <v-text-field
                    name="DestinationBodyShipped"
                    label="if No, Destination body shipped"
                    v-model="fields.DestinationShipped"
                    variant="outlined"
                    density="compact"
                    :readonly="isView"
                  ></v-text-field>
                  <v-text-field
                    name="YukonBurialLocation"
                    v-model="fields.BurialLocation"
                    label="Yukon Burial Location"
                    variant="outlined"
                    density="compact"
                    :readonly="isView"
                  ></v-text-field>
                  <v-text-field
                    name="Other"
                    label="if Other, Please specify"
                    v-model="fields.Other"
                    variant="outlined"
                    density="compact"
                    :readonly="isView"
                  ></v-text-field>
                  <v-text-field
                    name="PlotDescription"
                    label="Plot description"
                    v-model="fields.PlotDescription"
                    variant="outlined"
                    density="compact"
                    :readonly="isView"
                  ></v-text-field>
                </v-col>
                <v-col cols="8">
                  <v-row>
                    <v-col
                      cols="12"
                      class="d-flex flex-row align-center"
                    >
                      <h4 class="mt-5 mb-5">Site Visit</h4>
                      <SiteVisitDialog
                        class="ml-auto mr-1"
                        v-if="!isView"
                        :mode="'new'"
                        @newSiteVisit="newSiteVisit"
                      />
                    </v-col>
                  </v-row>
                  <v-data-table
                    :headers="siteVisitHeaders"
                    :items="fields.SiteVisits"
                    :items-per-page="5"
                    class="elevation-0"
                  >
                    <template v-slot:item="{ item, index }">
                      <tr v-if="item.deleted != true">
                        <td class="parent-row">{{ item.Inscription }}</td>
                        <td class="child-row">{{ item.MarkerDescription }}</td>
                        <td class="child-row">{{ item.Condition }}</td>
                        <td class="child-row">{{ item.RecordedBy }}</td>
                        <td class="child-row">{{ item.VisitYear }}</td>
                        <td class="child-row">
                          <div class="d-flex flex-row">
                            <SiteVisitDialog
                              v-if="!isView"
                              :mode="'edit'"
                              @editSiteVisit="editSiteVisit"
                              :visitToEdit="{ index, SiteVisit: item }"
                            />
                            <v-tooltip
                              location="bottom"
                              v-if="!isView"
                            >
                              <template v-slot:activator="{ props }">
                                <v-btn
                                  v-bind="props"
                                  icon
                                  variant="text"
                                  class="text-grey-darken-2"
                                  @click="deleteSiteVisit(index)"
                                >
                                  <v-icon size="small">mdi-trash-can</v-icon>
                                </v-btn>
                              </template>
                              <span>Delete</span>
                            </v-tooltip>
                          </div>
                        </td>
                      </tr>
                    </template>
                  </v-data-table>
                </v-col>
              </v-row>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>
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
  </v-sheet>
</template>

<script>
import GenericRecordPhotosCard from "@/components/photos/GenericRecordPhotosCard.vue"
import EmptyPhotosCard from "@/components/photos/EmptyPhotosCard.vue"

import burials from "../../../controllers/burials"
import catalogs from "../../../controllers/catalogs"
import MembershipDialog from "./Dialogs/MembershipDialog.vue"
import OccupationDialog from "./Dialogs/OccupationDialog.vue"
import SourceDialog from "./Dialogs/SourceDialog.vue"
import KinDialog from "./Dialogs/KinDialog.vue"
import SiteVisitDialog from "./Dialogs/SiteVisitDialog.vue"
import countries from "../../../misc/countries"
import { UserRoles } from "../../../authorization"
import { useCurrentUser } from "@/use/use-current-user"

export default {
  name: "BurialComponent",
  components: {
    MembershipDialog,
    OccupationDialog,
    SiteVisitDialog,
    KinDialog,
    SourceDialog,
    GenericRecordPhotosCard,
    EmptyPhotosCard,
  },
  setup() {
    const { userInRole } = useCurrentUser()
    return { userInRole }
  },
  data: () => ({
    username: "username",
    panel: [0, 1, 2, 3],
    overlay: false,
    items: null,
    selectedItem: null,
    mode: null,
    /* VALIDATION*/
    dataAccessValidation: false,
    rules: [(value) => !!value || "Required."],
    /* FIELDS*/
    fields: {},
    fieldsHistory: null,
    menu: false,
    menu2: false,
    showSave: 0,
    membershipHeaders: [
      { title: "Membership", key: "Membership" },
      { title: "Chapter", key: "Chapter" },
      { title: "Membership Notes", key: "Notes" },
      { title: "Actions", key: "actions", sortable: false },
    ],
    siteVisitHeaders: [
      { title: "Inscription", key: "Inscription" },
      { title: "Marker description", key: "MarkerDescription" },
      { title: "Condition", key: "Condition" },
      { title: "Recorded by", key: "RecordedBy" },
      { title: "Visit year", key: "VisitYear" },
      { title: "Actions", key: "actions", sortable: false },
    ],
    kinshipHeaders: [
      { title: "Name", key: "Name" },
      { title: "Location", key: "Location" },
      { title: "Quantity", key: "Quantity" },
      { title: "Relationship", key: "Relationship" },
      { title: "Actions", key: "actions", sortable: false },
    ],
    causes: [],
    cemetaries: [],
    religions: [],
    occupations: [],
    memberships: [],
    relationships: [],
    //photos
    selectedImage: null,
    loadingPhotos: false,
    infoLoaded: false,
    loadingPdf: false,
  }),
  mounted() {
    if (this.checkPath("edit")) {
      this.mode = "edit"
      //after this, the fields get filled with the info obtained from the api
      this.getDataFromApi()
    } else if (this.checkPath("view")) {
      this.mode = "view"
      //after this, the fields get filled with the info obtained from the api
      this.getDataFromApi()
    } else {
      this.mode = "new"
      this.noData()
    }
    //console.log(countries);
  },
  methods: {
    /*this function checks if the current path contains a specific word, this can be done with a simple includes but 
    //it causes confusion when a boat or owner has 'new' in its name, leading the component to think it should use the 'new' mode,
    this problem is solved by using this funtion.*/
    checkPath(word) {
      let path = this.$route.path.split("/")
      // //console.log(path);
      if (path[3] == word) {
        return true
      }
      return false
    },
    resetValidation() {
      this.$refs.sForm.reset()
    },
    noData() {
      ;((this.fields = {
        //information section
        FirstName: "",
        LastName: "",
        OriginCountry: "",
        OriginState: "",
        OriginCity: "",
        BirthDate: "",
        DeathDate: "",
        Age: "",
        //history section
        Religion: "",
        Occupations: [],
        Memberships: [],
        Gender: "",
        Notes: "",
        //Death
        Manner: "",
        Cause: "",
        FuneralPaidBy: "",
        Sources: [],
        Kinships: [],
        //Burial
        BuriedInYukon: "",
        BodyShipped: "",
        BurialLocation: "",
        Other: "",
        PlotDescription: "",
        CemetaryID: "",
        Cemetary: "",
        SiteVisits: [],
      }),
        (this.infoLoaded = true))
    },
    async getDataFromApi() {
      this.overlay = true
      const [fields, cemetaries, causes, religions, occupations, memberships, relationships] =
        await Promise.all([
          burials.getById(this.$route.params.id),
          catalogs.getCemetaries(),
          catalogs.getCauses(),
          catalogs.getReligions(),
          catalogs.getOccupations(),
          catalogs.getMemberships(),
          catalogs.getRelationships(),
        ])
      this.cemetaries = cemetaries
      this.causes = causes
      this.religions = religions
      this.occupations = occupations
      this.memberships = memberships
      this.relationships = relationships
      this.fields = fields
      //console.log(this.fields)
      this.infoLoaded = true
      this.overlay = false
    },
    viewMode() {
      this.mode = "view"
      this.$router.push({ name: "BurialsViewForm", params: { id: this.$route.params.id } })
    },
    editMode() {
      this.fieldsHistory = { ...this.fields }
      this.mode = "edit"
      this.$router.push({ name: "BurialsEditForm", params: { id: this.$route.params.id } })
      this.showSave = 0
    },
    cancelEdit() {
      if (this.fieldsHistory) {
        this.fields = { ...this.fieldsHistory }
      }
      this.mode = "view"
      //this.resetListVariables();
      this.$router.push({ name: "BurialsViewForm", params: { id: this.$route.params.id } })
    },
    selectedImageChanged(val) {
      this.selectedImage = val
    },
    loadingPhotosChange(val) {
      this.loadingPhotos = val
    },
    async saveChanges() {
      this.overlay = true
      //console.log(this.fields);
      let {
        Age,
        BirthDateNotes,
        BirthDay,
        BirthMonth,
        BirthYear,
        Memberships,
        SiteVisits,
        Kinships,
        DeathDateNotes,
        DeathDay,
        DeathMonth,
        DeathYear,
        DestinationShipped,
        FirstName,
        FuneralPaidBy,
        Gender,
        GenderOther,
        LastName,
        Manner,
        Occupations,
        Sources,
        OriginCity,
        OriginCountry,
        OriginState,
        OtherCemetaryDesc,
        OtherCountry,
        PersonNotes,
        PlotDescription,
        ShippedIndicator,
        Cause,
        Cemetary,
        Religion,
      } = this.fields
      //BurialID
      const burial = {
        Age,
        BirthDateNotes,
        BirthDay,
        BirthMonth,
        BirthYear,
        DeathDateNotes,
        DeathDay,
        DeathMonth,
        DeathYear,
        DestinationShipped,
        FirstName,
        FuneralPaidBy,
        Gender,
        GenderOther,
        LastName,
        Manner,
        OriginCity,
        OriginCountry,
        OriginState,
        OtherCemetaryDesc,
        OtherCountry,
        PersonNotes,
        PlotDescription,
        ShippedIndicator,
        //Ids directly on the burial table
        CauseID: Cause && Cause.CauseLUpID ? Cause.CauseLUpID : null,
        CemetaryID: Cemetary && Cemetary.CemetaryLUpID ? Cemetary.CemetaryLUpID : null,
        ReligionID: Religion && Religion.ReligionLUpID ? Religion.ReligionLUpID : null,
      }
      ////console.log(data);
      const data = {
        burial,
        Memberships,
        SiteVisits,
        Kinships,
        Sources,
        Occupations,
      }
      //console.log(JSON.stringify(data));

      if (this.isNew) {
        await burials.post(data)
      } else {
        await burials.put(this.$route.params.id, data)
      }
      this.overlay = false
      this.$router.push({ name: "BurialsGrid" })
      this.$router.go()
    },
    newOccupation(val) {
      this.fields.Occupations.push(val)
    },
    deleteOccupation(index) {
      if (index > -1) {
        let val = this.fields.Occupations[index]
        val.deleted = true
        this.fields.Occupations[index] = val
      }
    },
    editOccupation(val, index) {
      ////console.log(val, index);
      if (this.isNew) {
        delete val.edit
        val.new = true
      }
      this.fields.Occupations[index] = val
    },
    newKinship(val) {
      this.fields.Kinships.push(val)
    },
    editKinship(val, index) {
      ////console.log(val, index);
      if (this.isNew) {
        delete val.edit
        val.new = true
      }
      this.fields.Kinships[index] = val
    },
    deleteKinship(index) {
      if (index > -1) {
        let val = this.fields.Kinships[index]
        val.deleted = true
        this.fields.Kinships[index] = val
      }
    },
    newMembership(val) {
      ////console.log(val);
      this.fields.Memberships.push(val)
    },
    editMembership(val, index) {
      // //console.log(val, index);
      if (this.isNew) {
        delete val.edited
        val.new = true
      }
      this.fields.Memberships[index] = val
    },
    deleteMembership(index) {
      //console.log(index);
      if (index > -1) {
        let val = this.fields.Memberships[index]
        val.deleted = true
        this.fields.Memberships[index] = val
      }
    },
    newSiteVisit(val) {
      this.fields.SiteVisits.push(val)
    },
    editSiteVisit(val, index) {
      ////console.log(val, index);
      if (this.isNew) {
        delete val.edit
        val.new = true
      }
      this.fields.SiteVisits[index] = val
    },
    deleteSiteVisit(index) {
      if (index > -1) {
        let val = this.fields.SiteVisits[index]
        val.deleted = true
        this.fields.SiteVisits[index] = val
      }
    },
    newSource(val) {
      this.fields.Sources.push(val)
    },
    editSource(val, index) {
      ////console.log(val, index);
      if (this.isNew) {
        delete val.edit
        val.new = true
      }
      this.fields.Sources[index] = val
    },
    deleteSource(index) {
      if (index > -1) {
        let val = this.fields.Sources[index]
        val.deleted = true
        this.fields.Sources[index] = val
      }
    },
    save(date) {
      this.$refs.menu.save(date)
    },
    formatDate(date) {
      if (!date) return null
      //date = date.substr(0, 10);
      const [year, month, day] = date.split("-")
      return `${month}/${day}/${year}`
    },
    async downloadPdf() {
      this.loadingPdf = true
      let res = await burials.getPdf(parseInt(this.$route.params.id))
      let blob = new Blob([res], { type: "application/octetstream" })
      let url = window.URL || window.webkitURL
      let link = url.createObjectURL(blob)
      let a = document.createElement("a")
      a.setAttribute("download", "Burials.pdf")
      a.setAttribute("href", link)
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      this.loadingPdf = false
    },
  },
  computed: {
    userIsEditor() {
      return this.userInRole([UserRoles.BURIALS_EDITOR])
    },
    isEditable() {
      return this.mode == "edit" ? true : false
    },
    param() {
      return this.$route.params.id
    },
    serviceEnd() {
      return this.formatDate(this.fields.ServiceEnd)
    },
    availableDataAccess() {
      return this.dataAccessOptions.filter((x) => !this.sites.some((item) => item.dataAccess === x))
    },
    filteredOccupations() {
      return this.occupations.filter((x) => !this.fields.Occupations.some((item) => item === x))
    },
    filteredMemberships() {
      return this.memberships.filter(
        (x) => !this.fields.Memberships.some((item) => item.MembershipLUpID === x.MembershipLUpID)
      )
    },
    isView() {
      return this.mode == "view"
    },
    isEdit() {
      return this.mode == "edit"
    },
    isNew() {
      return this.mode == "new"
    },
    breadcrumbItems() {
      const items = [
        { title: "Home", to: "/", exact: true },
        { title: "Burials", to: "/burials", exact: true },
      ]
      if (this.isEdit) {
        items.push({
          title: `${this.fields.FirstName || ""} ${this.fields.LastName || ""}`.trim() || "Burial",
          to: { name: "BurialsViewForm", params: { id: this.$route.params.id } },
          exact: true,
        })
        items.push({ title: "Edit", disabled: true })
      } else {
        items.push({
          title: `${this.fields.FirstName || ""} ${this.fields.LastName || ""}`.trim() || "Burial",
          disabled: true,
        })
      }
      return items
    },
    currentBurialID() {
      if (this.mode == "new") return false

      return this.$route.params.id
    },
    getCountries() {
      return countries
    },
  },
  watch: {
    fields: {
      handler() {
        this.showSave = this.showSave + 1
      },
      deep: true,
    },
  },
}
</script>

<style scoped>
.list-menu {
  padding: 0px 8px 0px 0px;
}
.card-text {
  color: #000; /* Fallback for older browsers */
  color: rgba(0, 0, 0, 0.5);
}
</style>
