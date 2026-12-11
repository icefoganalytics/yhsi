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
              v-if="userIsEditor"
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
            <template v-slot:item.crashLocation="{ item }">
              <div style="width: 200px">
                {{ item.crashLocation }}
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
import airCrashesApi from "@/api/air-crashes-api"
import { UserRoles } from "@/authorization"
import { useCurrentUser } from "@/use-legacy/use-current-user"

const NUMERIC_WHERE_KEYS = ["soulsOnBoard", "injuries", "fatalities"]

export default {
  name: "aircrash-list",
  components: {},
  setup() {
    const { userInRole } = useCurrentUser()
    return { userInRole }
  },
  data: () => ({
    loading: false,
    crashsites: [],
    search: "",
    headers: [
      { title: "YACSI Number", key: "yacsiNumber" },
      { title: "Crash Date", key: "crashDate" },
      { title: "Aircraft Type", key: "aircraftType" },
      { title: "Aircraft Registration", key: "aircraftRegistration" },
      { title: "Country of Registration", key: "nation" },
      { title: "Registration Type", key: "militaryCivilian" },
      { title: "Location Description", key: "crashLocation" },
      { title: "Pilot First Name", key: "pilotFirstName" },
      { title: "Pilot Last Name", key: "pilotLastName" },
      { title: "Souls Onboard", key: "soulsOnBoard" },
      { title: "Injuries", key: "injuries" },
      { title: "Fatalities", key: "fatalities" },
    ],
    //table options
    totalLength: 0,
    options: { itemsPerPage: 50 },
    filterOptions: [
      { name: "Crash Date", value: "", dataAccess: "crashDate" },
      { name: "Maker", value: "", dataAccess: "aircraftType" },
      {
        name: "Aircraft Registration",
        value: "",
        dataAccess: "aircraftRegistration",
      },
      { name: "Country of Registration", value: "", dataAccess: "nation" },
      { name: "Registration Type", value: "", dataAccess: "militaryCivilian" },
      { name: "Pilot", value: "", dataAccess: "pilot" },
      { name: "Souls Onboard", value: "", dataAccess: "soulsOnBoard" },
      { name: "Injuries", value: "", dataAccess: "injuries" },
      { name: "Fatalities", value: "", dataAccess: "fatalities" },
    ],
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
      this.options = { page, itemsPerPage, sortBy }
    },
    handleClick(_event, { item: value }) {
      //Redirects the user to the airplane form component
      this.$router.push({
        name: "airplaneView",
        params: { crashID: value.yacsiNumber },
      })
    },
    buildQuery() {
      const where = {}
      const filters = {}

      const search = this.search?.trim()
      if (search) filters.search = search

      for (const { dataAccess, value } of this.filterOptions) {
        const trimmed = typeof value === "string" ? value.trim() : value
        if (trimmed === null || trimmed === undefined || trimmed === "") continue

        if (NUMERIC_WHERE_KEYS.includes(dataAccess)) {
          where[dataAccess] = Number(trimmed)
        } else {
          filters[dataAccess] = trimmed
        }
      }

      const { sortBy = [] } = this.options
      const order =
        sortBy.length > 0
          ? sortBy.map(({ key, order }) => [key, order === "desc" ? "DESC" : "ASC"])
          : [["yacsiNumber", "ASC"]]

      return { where, filters, order }
    },
    async getDataFromApi() {
      this.loading = true
      let { page, itemsPerPage } = this.options
      page = page > 0 ? page : 1
      itemsPerPage = itemsPerPage === undefined ? 10 : itemsPerPage

      try {
        const { airCrashes, totalCount } = await airCrashesApi.list({
          ...this.buildQuery(),
          page,
          perPage: itemsPerPage,
        })
        this.crashsites = airCrashes.map((x) => ({ ...x, crashDate: this.formatDate(x.crashDate) }))
        this.totalLength = totalCount
      } catch (error) {
        console.error(error)
      } finally {
        this.loading = false
      }
    },
    formatDate(date) {
      if (!date) return null
      date = date.substr(0, 10)
      const [year, month, day] = date.split("-")
      return `${month}/${day}/${year}`
    },
    async exportData() {
      this.loadingExport = true
      try {
        const csv = await airCrashesApi.downloadCsv({ ...this.buildQuery(), perPage: -1 })
        downloadCsv(csv, "aircrashes")
      } catch (error) {
        console.error(error)
      } finally {
        this.loadingExport = false
      }
    },
    async downloadPdf() {
      this.loadingPdf = true
      try {
        const blob = await airCrashesApi.downloadGridPdf({ ...this.buildQuery(), perPage: -1 })
        const url = window.URL || window.webkitURL
        const link = url.createObjectURL(blob)
        const a = document.createElement("a")
        a.setAttribute("download", "Aircrashes.pdf")
        a.setAttribute("href", link)
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
      } catch (error) {
        console.error(error)
      } finally {
        this.loadingPdf = false
      }
    },
  },
  computed: {
    filteredData() {
      return this.crashsites
    },
    userIsEditor() {
      return this.userInRole([UserRoles.AIRPLANE_CRASH_EDITOR])
    },
  },
  watch: {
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
