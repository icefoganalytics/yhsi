<template>
  <v-row>
    <v-col cols="12">
      <v-data-table-server
        :items="boats"
        :headers="headers"
        :loading="loading"
        :search="search"
        v-model:items-per-page="options.itemsPerPage"
        :items-length="totalLength"
        @update:options="updateOptions"
        @click:row="handleClick"
        :items-per-page-options="[10, 30, 50, 100]"
        class="clickable-row"
      >
        <template v-slot:item.owners="{ item }">
          <div v-if="item.owners.length > 0">
            {{ getCurrentOwner(item.owners) }}
          </div>
        </template>
      </v-data-table-server>
    </v-col>
  </v-row>
</template>

<script>
import boats from "../../../controllers/boats"
import _ from "lodash"

import { useBoatsUiState } from "@/use-legacy/use-boats-ui-state"

export default {
  name: "boatsGrid",
  setup() {
    const {
      boats: storeBoats,
      boatTableOptions,
      selectedFilters,
      boatSearch: search,
    } = useBoatsUiState()
    return { storeBoats, boatTableOptions, selectedFilters, search }
  },
  data: () => ({
    loading: false,
    boats: [],
    headers: [
      { title: "Name", key: "Name" },
      { title: "Owner", key: "owners", sortable: false },
      { title: "Vessel Type", key: "VesselType" },
      { title: "Construction Date", key: "ConstructionDate" },
      { title: "Service Start Date", key: "ServiceStart" },
      { title: "Service End Date", key: "ServiceEnd" },
      { title: "Current Location Description", key: "CurrentLocation" },
      { title: "Req Number", key: "RegistrationNumber" },
    ],
    //table options
    options: { page: 1, itemsPerPage: 50, sortBy: [] },
    totalLength: 0,
    filterOptions: [
      { name: "Owner", value: "", dataAccess: "Owner" },
      { name: "Construction Date", value: "", dataAccess: "ConstructionDate" },
      { name: "Service Start", value: "", dataAccess: "ServiceStart" },
      { name: "Service End", value: "", dataAccess: "ServiceEnd" },
      { name: "Vessel Type", value: "", dataAccess: "VesselType" },
    ],
  }),
  methods: {
    updateOptions(options) {
      this.options = options
      this.getDataFromApi()
    },
    handleClick(_event, { item }) {
      //Redirects the user to the edit user form

      this.$router.push({
        name: "boatView",
        params: { id: item.Id },
      })
    },
    async getDataFromApi() {
      this.loading = true
      let { page, itemsPerPage, sortBy } = this.options
      const sort = sortBy[0]
      page = page > 0 ? page - 1 : 0
      ////console.log(this.options);
      itemsPerPage = itemsPerPage === undefined ? 10 : itemsPerPage
      let textToMatch = this.search
      const prefilters = {}
      this.filterOptions.map((x) => {
        prefilters[x.dataAccess] = x.value
      })
      // console.log(page,
      //   itemsPerPage,
      //   textToMatch,
      //   sortBy[0] ? sortBy[0] : "Name",
      //   sortDesc[0] ? "desc" : "asc",
      //   prefilters.Owner,
      //   prefilters.ConstructionDate,
      //   prefilters.ServiceStart,
      //   prefilters.ServiceEnd,
      //   prefilters.VesselType);
      let data = await boats.get(
        page,
        itemsPerPage,
        textToMatch,
        sort ? sort.key : "Name",
        sort && sort.order === "desc" ? "desc" : "asc",
        prefilters.Owner,
        prefilters.ConstructionDate,
        prefilters.ServiceStart,
        prefilters.ServiceEnd,
        prefilters.VesselType
      )
      this.boats = _.get(data, "body", [])
      console.log(data)
      this.totalLength = _.get(data, "count", 0)
      this.boats.map((x) => {
        x.ConstructionDate = this.formatDate(x.ConstructionDate)
        x.ServiceStart = this.formatDate(x.ServiceStart)
        x.ServiceEnd = this.formatDate(x.ServiceEnd)
      })
      this.storeBoats = this.boats
      this.boatTableOptions = this.options
      this.loading = false
    },
    formatDate(date) {
      if (!date) return null
      date = date.substr(0, 10)
      const [year, month, day] = date.split("-")
      return `${month}/${day}/${year}`
    },
    getCurrentOwner(owners) {
      if (!owners) return null
      //let owner = owners.filter( x => x.currentowner === true);
      ////console.log(owner);
      return owners[0].OwnerName
    },
  },
  watch: {
    /* eslint-disable */
    selectedFilters: {
      handler(newv) {
        this.filterOptions = newv
        this.getDataFromApi()
      },
      deep: true,
    } /* eslint-enable */,
  },
}
</script>
