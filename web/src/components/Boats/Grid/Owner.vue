<template>
  <v-container fluid>
    <v-row>
      <v-col>
        <v-data-table-server
          :items="filteredData"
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
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import owners from "../../../controllers/owners"

import { useBoatsUiState } from "@/use-legacy/use-boats-ui-state"

export default {
  name: "boatsGrid",
  setup() {
    const { owners: storeOwners, ownerTableOptions, ownerSearch: search } = useBoatsUiState()
    return { storeOwners, ownerTableOptions, search }
  },
  data: () => ({
    loading: false,
    owners: [],
    headers: [{ title: "Owner", key: "OwnerName" }],
    filterOptions: [
      { name: "Boat Name" },
      { name: "Owner" },
      { name: "Construction Date" },
      { name: "Owner" },
      { name: "Service Start" },
      { name: "Service End" },
      { name: "Vessel Type" },
    ],
    //table options
    options: { page: 1, itemsPerPage: 50, sortBy: [] },
    totalLength: 100,
  }),
  methods: {
    updateOptions(options) {
      this.options = options
      this.getDataFromApi()
    },
    handleClick(_event, { item }) {
      //Redirects the user to the edit user form
      this.$router.push({
        name: "ownerView",
        params: { id: item.id },
      })
    },
    async getDataFromApi() {
      this.loading = true
      let { page, itemsPerPage, sortBy } = this.options
      const sort = sortBy[0]
      page = page > 0 ? page - 1 : 0
      itemsPerPage = itemsPerPage === undefined ? 10 : itemsPerPage
      let textToMatch = this.search
      let data = await owners.get(
        page,
        itemsPerPage,
        textToMatch,
        sort ? sort.key : undefined,
        sort && sort.order === "desc" ? "desc" : "asc"
      )

      this.owners = data.body
      this.totalLength = data.count
      //console.log(data);
      this.storeOwners = this.owners
      this.ownerTableOptions = this.options
      this.loading = false
    },
  },
  computed: {
    filteredData() {
      // returns a filtered users array depending on the selected filters
      return this.owners
    },
  },
  watch: {
    /* eslint-disable */
    selectedFilters(newv, oldv) {
      ////console.log(oldv,newv);
    } /* eslint-enable */,
  },
}
</script>
