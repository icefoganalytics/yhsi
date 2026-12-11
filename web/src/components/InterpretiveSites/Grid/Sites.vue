<template>
  <v-data-table-server
    :items="list"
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
  </v-data-table-server>
</template>

<script>
import interpretiveSites from "../../../controllers/interpretive-sites"
import { useInterpretiveSitesUiState } from "@/use-legacy/use-interpretive-sites-ui-state"

export default {
  name: "intSitesGrid",
  setup() {
    const {
      siteTableOptions,
      siteSearch: search,
      selectedSiteFilters: selectedFilters,
    } = useInterpretiveSitesUiState()
    return { siteTableOptions, search, selectedFilters }
  },
  data: () => ({
    loading: false,
    list: [],
    headers: [
      { title: "SiteName", key: "SiteName" },
      { title: "Location Description", key: "LocationDesc" },
      { title: "RouteName", key: "RouteName" },
      { title: "KMNum", key: "KMNum" },
      { title: "MapSheet", key: "MapSheet" },
      { title: "Latitude", key: "Latitude" },
      { title: "Longitude", key: "Longitude" },
      { title: "EstablishedYear", key: "EstablishedYear" },
      { title: "AdvancedNotification", key: "AdvancedNotification" },
      { title: "NotificationDescription", key: "NotificationDesc" },
    ],
    //table options
    options: { page: 1, itemsPerPage: 50, sortBy: [] },
    totalLength: 0,
    filterOptions: [
      { text: "Location Description", value: "", dataAccess: "LocationDesc" },
      { text: "Route Name", value: "", dataAccess: "RouteName" },
      { text: "KMNum", value: "", dataAccess: "KMNum" },
      { text: "MapSheet", value: "", dataAccess: "MapSheet" },
      { text: "Latitude", value: "", dataAccess: "Latitude" },
      { text: "Longitude", value: "", dataAccess: "Longitude" },
      { text: "Established Year", value: "", dataAccess: "EstablishedYear" },
      {
        text: "Advanced Notification",
        value: "",
        dataAccess: "AdvancedNotification",
      },
      {
        text: "Notification Description",
        value: "",
        dataAccess: "NotificationDesc",
      },
    ],
  }),
  methods: {
    updateOptions(options) {
      this.options = options
      this.getDataFromApi()
    },
    handleClick(_event, { item }) {
      this.$router.push({
        name: "InterpretiveSitesView",
        params: { id: item.SiteID },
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
      ////console.log("TEST",JSON.stringify(prefilters));
      let data = await interpretiveSites.get(
        page,
        itemsPerPage,
        sort ? sort.key : undefined,
        sort && sort.order === "desc" ? "desc" : "asc",
        textToMatch, //prefilters.SiteName,
        prefilters.LocationDesc,
        prefilters.RouteName,
        prefilters.KMNum,
        prefilters.MapSheet,
        prefilters.Latitude,
        prefilters.Longitude,
        prefilters.EstablishedYear,
        prefilters.AdvancedNotification,
        prefilters.NotificationDesc
      )
      this.list = data.body
      this.totalLength = data.count

      this.siteTableOptions = this.options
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
