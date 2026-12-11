<template>
  <div>
    <v-breadcrumbs
      :items="[{ title: 'Home', to: '/', exact: true }, { title: 'Boats' }]"
    ></v-breadcrumbs>

    <h1>Boats</h1>

    <div class="mt-2">
      <v-card class="default">
        <v-tabs v-model="active_tab">
          <v-tab
            key="1"
            :to="{ path: '/boats/' }"
            :class="`${isActive($route.path)}`"
          >
            <v-icon class="mr-1">mdi-ferry</v-icon>
            Boats
          </v-tab>
          <v-tab
            key="2"
            :to="{ path: '/boats/owner' }"
          >
            <v-icon class="mr-1">mdi-account-tie</v-icon>
            Owner
          </v-tab>
        </v-tabs>
        <v-divider></v-divider>
        <v-card-text>
          <div class="d-flex mb-6">
            <v-text-field
              v-if="$route.path.includes('owner')"
              prepend-inner-icon="mdi-magnify"
              bg-color="white"
              variant="outlined"
              density="compact"
              label="Search"
              v-model="searchOwner"
              hide-details
              class="mr-5"
              @keyup.enter="ownerSearchChange()"
              v-on:update:model-value="ownerSearchChange()"
            />

            <v-text-field
              v-else
              prepend-inner-icon="mdi-magnify"
              bg-color="white"
              variant="outlined"
              density="compact"
              label="Search"
              v-model="searchBoat"
              hide-details
              class="mr-5"
              @keyup.enter="boatSearchChange()"
              v-on:update:model-value="boatSearchChange()"
            />

            <v-menu
              v-if="!$route.path.includes('owner')"
              transition="slide-y-transition"
              location="bottom"
              :close-on-content-click="false"
            >
              <template v-slot:activator="{ props }">
                <v-btn
                  color="transparent"
                  class="text-black my-0 mr-2"
                  style="height: 40px"
                  v-bind="props"
                >
                  <v-icon class="text-black mr-1">mdi-filter</v-icon>
                  Filter
                  <v-icon class="text-black">mdi-chevron-right</v-icon>
                </v-btn>
              </template>
              <v-list>
                <v-list-item
                  v-for="(item, i) in filterOptions"
                  :key="`filter-list-opt-${i}`"
                  link
                >
                  <v-text-field
                    clearable
                    @blur="filterChange"
                    v-model="item.value"
                    :label="item.name"
                  ></v-text-field>
                </v-list-item>
              </v-list>
            </v-menu>

            <v-btn
              v-if="userIsEditor && $route.path.includes('owner')"
              color="primary"
              class="my-0 mr-2"
              style="height: 40px"
              @click="addNewOwner"
            >
              Add Owner
            </v-btn>
            <v-btn
              v-if="userIsEditor && !$route.path.includes('owner')"
              color="primary"
              class="my-0 mr-2"
              style="height: 40px"
              @click="addNewBoat"
            >
              Add Boat
            </v-btn>

            <v-btn
              v-if="$route.path.includes('owner')"
              color="info"
              class="my-0 mr-2"
              style="height: 40px"
              @click="downloadPdfOwners()"
              :loading="loadingPdf"
              title="Print"
            >
              <v-icon>mdi-printer</v-icon>
            </v-btn>
            <v-btn
              v-else
              color="info"
              class="my-0 mr-2"
              style="height: 40px"
              @click="downloadPdf()"
              :loading="loadingPdf"
              title="Print"
            >
              <v-icon>mdi-printer</v-icon>
            </v-btn>

            <v-btn
              v-if="$route.path.includes('owner')"
              color="info"
              class="my-0"
              style="height: 40px"
              @click="getOwnerExport()"
              :loading="loadingExport"
              title="Export CSV"
            >
              <v-icon>mdi-export</v-icon>
            </v-btn>
            <v-btn
              v-else
              color="info"
              class="my-0"
              style="height: 40px"
              @click="getBoatExport()"
              :loading="loadingExport"
              title="Export CSV"
            >
              <v-icon>mdi-export</v-icon>
            </v-btn>
          </div>

          <router-view id="rv-boats" />
        </v-card-text>
      </v-card>
    </div>
  </div>
</template>

<script>
import downloadCsv from "../../../utils/dataToCsv"
import downloadPdf from "../../../utils/dataToPdf"
import _ from "lodash"
import boats from "../../../controllers/boats"
import owners from "../../../controllers/owners"
import { UserRoles } from "../../../authorization"
import { useBoatsUiState } from "@/use-legacy/use-boats-ui-state"
import { useCurrentUser } from "@/use-legacy/use-current-user"

//import jsPDF from "jspdf";
export default {
  name: "boatsgrid-index",
  components: {},
  setup() {
    const { ownerSearch, boatSearch, selectedFilters, boatTableOptions, ownerTableOptions } =
      useBoatsUiState()
    const { userInRole } = useCurrentUser()
    return {
      ownerSearch,
      boatSearch,
      selectedFilters,
      boatTableOptions,
      ownerTableOptions,
      userInRole,
    }
  },
  data: () => ({
    route: "",
    active_tab: "",
    searchOwner: "",
    searchBoat: "",
    filterOptions: [
      { name: "Owner", value: "", dataAccess: "Owner" },
      { name: "Construction Date", value: "", dataAccess: "ConstructionDate" },
      { name: "Service Start", value: "", dataAccess: "ServiceStart" },
      { name: "Service End", value: "", dataAccess: "ServiceEnd" },
      { name: "Vessel Type", value: "", dataAccess: "VesselType" },
    ],
    selectedItem: 1,
    items: [
      { text: "Real-Time", icon: "mdi-clock" },
      { text: "Audience", icon: "mdi-account" },
      { text: "Conversions", icon: "mdi-flag" },
    ],
    boatsData: [],
    ownersData: [],
    loadingPdf: false,
    loadingExport: false,
    boatHeaders: [
      { text: "Name", dataAccess: "Name" },
      { text: "Owner", dataAccess: "owners", sortable: false },
      { text: "Vessel Type", dataAccess: "VesselType" },
      { text: "Construction Date", dataAccess: "ConstructionDate" },
      { text: "Service Start Date", dataAccess: "ServiceStart" },
      { text: "Service End Date", dataAccess: "ServiceEnd" },
      { text: "Current Location Description", dataAccess: "CurrentLocation" },
      { text: "Req Number", dataAccess: "RegistrationNumber" },
    ],
  }),
  async mounted() {
    if (this.$route.path.includes("owner")) {
      //shows the buttons for owner
      this.route = "owner"
    } else {
      //shows the buttons for boats
      this.route = "boats"
    }
    // await this.getBoatExport();
    // await this.getOwnerExport();
  },
  methods: {
    addNewBoat() {
      this.$router.push(`/boats/new`)
    },
    addNewOwner() {
      this.$router.push(`/boats/owner/new`)
    },
    ownerSearchChange: _.debounce(function () {
      this.ownerSearch = this.searchOwner
      //this.getOwnerExport();
    }, 400),
    boatSearchChange: _.debounce(function () {
      this.boatSearch = this.searchBoat
      //this.getBoatExport();
    }, 400),
    filterChange() {
      this.selectedFilters = this.filterOptions
      //this.getBoatExport();
    },
    isActive(route) {
      //this function helps to show certain classes depending on the route
      return route.includes("owner") ? "notActive" : ""
    },
    async getOwnerExport() {
      this.loadingExport = true
      const sort = this.ownerTableOptions.sortBy[0]
      let data = await owners.getExport(
        this.searchOwner,
        sort ? sort.key : "OwnerName",
        sort && sort.order === "desc" ? "desc" : "asc"
      )
      downloadCsv(data, "owners")
      this.loadingExport = false
    },
    async getBoatExport() {
      this.loadingExport = true
      let textToMatch = this.searchBoat
      const prefilters = {}
      const sort = this.boatTableOptions.sortBy[0]
      this.filterOptions.map((x) => {
        prefilters[x.dataAccess] = x.value
      })
      let data = await boats.getExport(
        textToMatch,
        sort ? sort.key : "Name",
        sort && sort.order === "desc" ? "desc" : "asc",
        prefilters.Owner,
        prefilters.ConstructionDate,
        prefilters.ServiceStart,
        prefilters.ServiceEnd,
        prefilters.VesselType
      )

      downloadCsv(data, "boats")
      this.loadingExport = false
    },
    async downloadPdf() {
      this.loadingPdf = true
      const sort = this.boatTableOptions.sortBy[0]

      let res = await boats.getGridPdf(
        this.searchBoat,
        sort ? sort.key : "Name",
        sort && sort.order === "desc" ? "desc" : "asc"
      )
      downloadPdf(res, "Boats")
      this.loadingPdf = false
    },
    async downloadPdfOwners() {
      this.loadingPdf = true
      const sort = this.ownerTableOptions.sortBy[0]
      let res = await owners.getGridPdf(
        this.searchOwner,
        sort ? sort.key : "OwnerName",
        sort && sort.order === "desc" ? "desc" : "asc"
      )
      downloadPdf(res, "Owners")
      this.loadingPdf = false
    },
  },
  computed: {
    userIsEditor() {
      return this.userInRole([UserRoles.BOATS_EDITOR])
    },
  },
  watch: {},
}
</script>
