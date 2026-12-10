<template>
  <div>
    <v-breadcrumbs
      :items="[{ title: 'Home', to: '/', exact: true }, { title: 'Airplane Crash Sites' }]"
    ></v-breadcrumbs>

    <h1>Airplane Crash Sites</h1>

    <div class="mt-2">
      <v-card class="default">
        <v-card-text>
          <div class="d-flex mb-6">
            <v-text-field
              prepend-inner-icon="mdi-magnify"
              bg-color="white"
              variant="outlined"
              density="compact"
              hide-details
              label="Search YACSI number, aircraft type, or registration"
              v-model="search"
              class="mr-5"
              v-on:update:model-value="crashsiteSearchChange()"
            ></v-text-field>

            <v-menu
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
                    @blur="getDataFromApi"
                    v-model="item.value"
                    :label="item.name"
                  ></v-text-field>
                </v-list-item>
              </v-list>
            </v-menu>

            <v-btn
              color="primary"
              class="my-0 mr-2"
              style="height: 40px"
              @click="addNewBoat"
            >
              Add Crash Site
            </v-btn>

            <v-btn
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
              color="info"
              class="my-0"
              style="height: 40px"
              @click="exportData()"
              :loading="loadingExport"
              title="Export"
            >
              <v-icon>mdi-export</v-icon>
            </v-btn>
          </div>

          <v-data-table-server
            :items="filteredData"
            :headers="headers"
            :loading="loading"
            :search="search"
            :items-per-page="options.itemsPerPage"
            :items-length="totalLength"
            @update:options="updateOptions"
            @click:row="handleClick"
            :items-per-page-options="[10, 30, 50, 100]"
            class="clickable-row"
          >
            <template v-slot:item.crashlocation="{ item }">
              <div style="width: 200px">
                {{ item.crashlocation }}
              </div>
            </template>
          </v-data-table-server>
        </v-card-text>
      </v-card>
    </div>
  </div>
</template>

<script>
import downloadCsv from "@/utils/dataToCsv"
import _ from "lodash"
import aircrash from "@/controllers/aircrash"
export default {
  name: "aircrash-list",
  components: {},
  data: () => ({
    route: "",
    loading: false,
    crashsites: [],
    search: "",
    headers: [
      { title: "YACSI Number", key: "yacsinumber" },
      { title: "Crash Date", key: "crashdate" },
      { title: "Aircraft Type", key: "aircrafttype" },
      { title: "Aircraft Registration", key: "aircraftregistration" },
      { title: "Country of Registration", key: "nation" },
      { title: "Registration Type", key: "militarycivilian" },
      { title: "Location Description", key: "crashlocation" },
      { title: "Pilot First Name", key: "pilotfirstname" },
      { title: "Pilot Last Name", key: "pilotlastname" },
      { title: "Souls Onboard", key: "soulsonboard" },
      { title: "Injuries", key: "injuries" },
      { title: "Fatalities", key: "fatalities" },
    ],
    //table options
    page: 1,
    pageCount: 6,
    totalLength: 0,
    options: { itemsPerPage: 50 },
    filterOptions: [
      { name: "Crash Date", value: "", dataAccess: "crashdate" },
      { name: "Maker", value: "", dataAccess: "aircrafttype" },
      {
        name: "Aircraft Registration",
        value: "",
        dataAccess: "aircraftregistration",
      },
      { name: "Country of Registration", value: "", dataAccess: "nation" },
      { name: "Registration Type", value: "", dataAccess: "militarycivilian" },
      { name: "Pilot", value: "", dataAccess: "pilot" },
      { name: "Souls Onboard", value: "", dataAccess: "soulsonboard" },
      { name: "Injuries", value: "", dataAccess: "injuries" },
      { name: "Fatalities", value: "", dataAccess: "fatalities" },
    ],
    selectedItem: 1,
    items: [
      { text: "Real-Time", icon: "mdi-clock" },
      { text: "Audience", icon: "mdi-account" },
      { text: "Conversions", icon: "mdi-flag" },
    ],
    aircrashesData: [],
    loadingPdf: false,
    loadingExport: false,
  }),
  methods: {
    addNewBoat() {
      this.$router.push(`/airplane/new`)
    },
    crashsiteSearchChange: _.debounce(function () {
      this.getDataFromApi()
    }, 400),
    updateOptions({ page, itemsPerPage, sortBy }) {
      this.options = {
        page,
        itemsPerPage,
        sortBy: sortBy.map((s) => s.key),
        sortDesc: sortBy.map((s) => s.order === "desc"),
      }
    },
    handleClick(_event, { item: value }) {
      //Redirects the user to the airplane form component
      this.$router.push({
        name: "airplaneView",
        params: { crashID: value.yacsinumber },
      })
    },
    async getDataFromApi() {
      this.loading = true
      let { page, itemsPerPage, sortBy, sortDesc } = this.options
      page = page > 0 ? page : 1
      itemsPerPage = itemsPerPage === undefined ? 10 : itemsPerPage
      let textToMatch = this.search
      const prefilters = {}
      this.filterOptions.map((x) => {
        prefilters[x.dataAccess] = x.value
      })

      let data = await aircrash.get(
        page,
        itemsPerPage,
        textToMatch,
        sortBy ? sortBy[0] : undefined,
        sortDesc && sortDesc[0] ? "desc" : "asc",
        prefilters.crashdate,
        prefilters.aircrafttype,
        prefilters.aircraftregistration,
        prefilters.nation,
        prefilters.militarycivilian,
        prefilters.crashlocation,
        prefilters.pilot,
        prefilters.soulsonboard,
        prefilters.injuries,
        prefilters.fatalities
      )
      console.log(data.body.length)
      this.crashsites = data.body
      this.totalLength = data.count
      this.crashsites.map((x) => {
        x.crashdate = this.formatDate(x.crashdate)
      })
      this.loading = false
    },
    formatDate(date) {
      if (!date) return null
      date = date.substr(0, 10)
      const [year, month, day] = date.split("-")
      return `${month}/${day}/${year}`
    },
    //if its needed
    getPilot(name, lastname) {
      if (!name || !lastname) return ""

      return `${name}, ${lastname}`
    },
    async exportData() {
      this.loadingExport = true
      let { sortBy = [], sortDesc = [] } = this.options
      let textToMatch = this.search
      const prefilters = {}
      this.filterOptions.map((x) => {
        prefilters[x.dataAccess] = x.value
      })

      let data = await aircrash.getExport(
        textToMatch,
        sortBy[0] ? sortBy[0] : "YACSINumber",
        sortDesc[0] ? "desc" : "asc",
        prefilters.crashdate,
        prefilters.aircrafttype,
        prefilters.aircraftregistration,
        prefilters.nation,
        prefilters.militarycivilian,
        prefilters.crashlocation,
        prefilters.pilot,
        prefilters.soulsonboard,
        prefilters.injuries,
        prefilters.fatalities
      )
      downloadCsv(data, "aircrashes")
      this.loadingExport = false
    },
    async downloadPdf() {
      this.loadingPdf = true
      let { sortBy = [], sortDesc = [] } = this.options
      let textToMatch = this.search
      const prefilters = {}
      this.filterOptions.map((x) => {
        prefilters[x.dataAccess] = x.value
      })

      let res = await aircrash.getGridPdf(
        textToMatch,
        sortBy[0] ? sortBy[0] : "YACSINumber",
        sortDesc[0] ? "desc" : "asc",
        prefilters.crashdate,
        prefilters.aircrafttype,
        prefilters.aircraftregistration,
        prefilters.nation,
        prefilters.militarycivilian,
        prefilters.crashlocation,
        prefilters.pilot,
        prefilters.soulsonboard,
        prefilters.injuries,
        prefilters.fatalities
      )
      let blob = new Blob([res], { type: "application/octetstream" })
      let url = window.URL || window.webkitURL
      let link = url.createObjectURL(blob)
      let a = document.createElement("a")
      a.setAttribute("download", "Aircrashes.pdf")
      a.setAttribute("href", link)
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      this.loadingPdf = false
    },
    filterPilot(data, filter) {
      let { pilotfirstname, pilotlastname } = data
      if (!pilotfirstname && !pilotlastname) return false

      if (pilotfirstname.toLowerCase().includes(filter.toLowerCase())) return true

      if (pilotlastname.toLowerCase().includes(filter.toLowerCase())) return true

      return false
    },
  },
  computed: {
    filteredData() {
      return this.crashsites
    },
  },
  watch: {
    /* eslint-disable */
    options: {
      handler() {
        this.getDataFromApi()
      },
      deep: true,
    },
  },
}
</script>

<style scoped>
#horizontal-list {
  display: flex;
}
.notActive {
  color: rgba(0, 0, 0, 0.54) !important;
}
</style>
