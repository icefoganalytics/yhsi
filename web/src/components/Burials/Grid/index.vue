<template>
  <div>
    <v-breadcrumbs
      :items="[{ title: 'Home', to: '/', exact: true }, { title: 'Burials' }]"
    ></v-breadcrumbs>

    <h1>Burials</h1>

    <div class="mt-2">
      <v-card class="default px-3 py-3">
        <v-card-text>
          <div class="d-flex mb-6">
            <v-text-field
              prepend-inner-icon="mdi-magnify"
              bg-color="white"
              variant="outlined"
              density="compact"
              label="Search"
              v-model="search"
              hide-details
              class="mr-5"
              @keyup.enter="searchChange()"
              v-on:update:model-value="searchChange()"
            />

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
                  :key="i"
                  link
                >
                  <v-text-field
                    clearable
                    v-model="item.value"
                    :label="item.text"
                    @update:model-value="searchChange()"
                  ></v-text-field>
                </v-list-item>
              </v-list>
            </v-menu>

            <v-btn
              color="primary"
              class="my-0 mr-2"
              style="height: 40px"
              @click="addNew"
              v-if="userIsEditor"
            >
              Add Burial
            </v-btn>

            <v-btn
              color="info"
              class="my-0 mr-2"
              style="height: 40px"
              @click="downloadPdf"
              :loading="loadingPdf"
              title="Print"
            >
              <v-icon>mdi-printer</v-icon>
            </v-btn>

            <v-btn
              color="info"
              class="my-0"
              style="height: 40px"
              @click="getBurialExport()"
              title="Export CSV"
            >
              <v-icon>mdi-export</v-icon>
            </v-btn>
          </div>

          <v-data-table-server
            :items="filteredData"
            :headers="headers"
            :loading="loading"
            v-model:page="options.page"
            v-model:items-per-page="options.itemsPerPage"
            :items-length="totalLength"
            @update:options="updateOptions"
            @click:row="handleClick"
            :items-per-page-options="[10, 30, 50, 100]"
            class="clickable-row"
          >
          </v-data-table-server>
        </v-card-text>
      </v-card>
    </div>
  </div>
</template>

<script>
import _ from "lodash"
import downloadCsv from "../../../utils/dataToCsv"
import burials from "../../../controllers/burials"
import { UserRoles } from "../../../authorization"
import { useCurrentUser } from "@/use-legacy/use-current-user"

export default {
  name: "boatsgrid-index",
  components: {},
  setup() {
    const { userInRole } = useCurrentUser()
    return { userInRole }
  },
  data: () => ({
    route: "",
    loading: false,
    burials: [],
    search: "",
    headers: [
      { title: "LastName", key: "LastName" },
      { title: "FirstName", key: "FirstName" },
      { title: "Gender", key: "Gender" },
      { title: "BirthYear", key: "BirthYear" },
      { title: "DeathYear", key: "DeathYear" },
      { title: "Manner", key: "Manner" },
      { title: "Cause", key: "Cause" },
      { title: "Cemetery", key: "Cemetary" },
      { title: "OtherCemetaryDesc", key: "OtherCemetaryDesc" },
      { title: "OriginCity", key: "OriginCity" },
      { title: "OriginState", key: "OriginState" },
      { title: "OriginCountry", key: "OriginCountry" },
      { title: "OtherCountry", key: "OtherCountry" },
    ],
    //table options
    totalLength: 0,
    options: { page: 1, itemsPerPage: 50, sortBy: [] },
    // filter by names, birth and death dates, gender, cause and manner of death, cemetery, other location, country of origin
    filterOptions: [
      { text: "Birth Year", value: "", dataAccess: "BirthYear" },
      { text: "Birth Month", value: "", dataAccess: "BirthMonth" },
      { text: "Birth Day", value: "", dataAccess: "BirthDay" },
      { text: "Death Year", value: "", dataAccess: "DeathYear" },
      { text: "Death Month", value: "", dataAccess: "DeathMonth" },
      { text: "Death Day", value: "", dataAccess: "DeathDay" },
      { text: "Gender", value: "", dataAccess: "Gender" },
      { text: "Cause", value: "", dataAccess: "Cause" },
      { text: "Manner", value: "", dataAccess: "Manner" },
      { text: "Cemetery", value: "", dataAccess: "Cemetary" },
      { text: "Origin Country", value: "", dataAccess: "OriginCountry" },
    ],
    selectedItem: 1,
    items: [
      { text: "Real-Time", icon: "mdi-clock" },
      { text: "Audience", icon: "mdi-account" },
      { text: "Conversions", icon: "mdi-flag" },
    ],
    burialsData: [],
    loadingPdf: false,
  }),
  methods: {
    addNew() {
      this.$router.push(`/burials/new`)
    },
    searchChange: _.debounce(function () {
      // Changing the page emits update:options, which reloads the data.
      if (this.options.page !== 1) this.options.page = 1
      else this.getDataFromApi()
    }, 400),
    updateOptions(options) {
      this.options = options
      this.getDataFromApi()
    },
    handleClick(_event, { item }) {
      this.$router.push({
        name: "BurialsViewForm",
        params: { id: item.BurialID },
      })
    },
    async getDataFromApi() {
      this.loading = true
      let { page, itemsPerPage, sortBy } = this.options
      const sort = sortBy[0]
      page = page > 0 ? page - 1 : 0
      itemsPerPage = itemsPerPage === undefined ? 10 : itemsPerPage
      let textToMatch = this.search
      const prefilters = {}
      this.filterOptions.map((x) => {
        prefilters[x.dataAccess] = x.value
      })
      let data = await burials.get(
        page,
        itemsPerPage,
        textToMatch,
        sort ? sort.key : undefined,
        sort && sort.order === "desc" ? "desc" : "asc",
        prefilters.BirthYear,
        prefilters.BirthMonth,
        prefilters.BirthDay,
        prefilters.DeathYear,
        prefilters.DeathMonth,
        prefilters.DeathDay,
        prefilters.Gender,
        prefilters.Cause,
        prefilters.Manner,
        prefilters.Cemetary,
        prefilters.OriginCountry
      )

      // {"BirthYear":"","BirthMonth":"","BirthDay":"","DeathYear":"","DeathMonth":"","DeathDay":"","Gender":"","Cause":"","Manner":"","Cemetary":"","OriginCountry":""}
      this.burials = data.body
      this.totalLength = data.count
      this.burials.map((x) => {
        x.crashdate = this.formatDate(x.crashdate)
      })
      this.loading = false
    },
    async getBurialExport() {
      this.loadingExport = true

      const sort = this.options.sortBy[0]

      let textToMatch = this.search
      const prefilters = {}
      this.filterOptions.map((x) => {
        prefilters[x.dataAccess] = x.value
      })

      let data = await burials.getExport(
        textToMatch,
        sort ? sort.key : undefined,
        sort && sort.order === "desc" ? "desc" : "asc",
        prefilters.BirthYear,
        prefilters.BirthMonth,
        prefilters.BirthDay,
        prefilters.DeathYear,
        prefilters.DeathMonth,
        prefilters.DeathDay,
        prefilters.Gender,
        prefilters.Cause,
        prefilters.Manner,
        prefilters.Cemetary,
        prefilters.OriginCountry
      )

      downloadCsv(data, "burials")
      this.loadingExport = false
    },
    async downloadPdf() {
      this.loadingPdf = true
      const sort = this.options.sortBy[0]
      const prefilters = {}
      this.filterOptions.map((x) => {
        prefilters[x.dataAccess] = x.value
      })
      let res = await burials.getGridPdf(
        this.search,
        sort ? sort.key : undefined,
        sort && sort.order === "desc" ? "desc" : "asc",
        prefilters.BirthYear,
        prefilters.BirthMonth,
        prefilters.BirthDay,
        prefilters.DeathYear,
        prefilters.DeathMonth,
        prefilters.DeathDay,
        prefilters.Gender,
        prefilters.Cause,
        prefilters.Manner,
        prefilters.Cemetary,
        prefilters.OriginCountry
      )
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
    formatDate(date) {
      if (!date) return null
      date = date.substr(0, 10)
      const [year, month, day] = date.split("-")
      return `${month}/${day}/${year}`
    },
  },
  computed: {
    filteredData() {
      return this.burials
    },
    userIsEditor() {
      return this.userInRole([UserRoles.BURIALS_EDITOR])
    },
  },
}
</script>
