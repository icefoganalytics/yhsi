<template>
  <div>
    <v-breadcrumbs
      :items="[{ title: 'Home', to: '/', exact: true }, { title: 'Sites' }]"
    ></v-breadcrumbs>

    <h1>YHSI Sites</h1>

    <div class="mt-2">
      <v-card class="default">
        <v-card-text>
          <div class="d-flex mb-6">
            <v-text-field
              v-model="searchTerm"
              label="Search"
              prepend-inner-icon="mdi-magnify"
              bg-color="white"
              density="compact"
              variant="outlined"
              clearable
              hide-details
              class="mr-5"
              @keyup="keyUp"
            />
            <v-btn
              class="my-0 mr-2"
              color="secondary"
              style="height: 40px"
              :aria-controls="advancedSearchId"
              @click="toggleAdvancedSearch"
            >
              Advanced search
              <v-icon v-if="isShowingAdvancedSearch">mdi-chevron-up</v-icon>
              <v-icon v-else>mdi-chevron-down</v-icon>
            </v-btn>
            <v-btn
              v-if="isEditor"
              color="primary"
              class="my-0"
              style="height: 40px"
              to="/sites/create"
            >
              Add New Site
            </v-btn>
          </div>

          <AdvancedSearchForm
            v-show="isShowingAdvancedSearch"
            :id="advancedSearchId"
            class="mb-4"
            :value="advancedSearchQuery"
            @search="doAdvancedSearch"
          />

          <v-data-table-server
            v-model:page="page"
            v-model:items-per-page="itemsPerPage"
            v-model:sort-by="sortBy"
            density="compact"
            :items="items"
            :headers="headers"
            :loading="loading"
            :items-length="totalLength"
            :items-per-page-options="[20, 50, 100]"
            class="clickable-row"
            @update:options="updateOptions"
            @click:row="goToSiteDetails"
          >
            <template #item.communityId="{ value }">
              <CommunityCell :community-id="value" />
            </template>
          </v-data-table-server>
        </v-card-text>
      </v-card>
    </div>
  </div>
</template>

<script>
import { isEqual, uniqueId } from "lodash"

import placesApi from "@/api/places-api"
import {
  parseSitesSearchQuery,
  rememberSitesSearchQuery,
  serializeSitesSearchQuery,
} from "@/utils/sites-search-context"
import { useCommunities } from "@/use-legacy/use-communities"
import { usePlace } from "@/use-legacy/use-place"

import AdvancedSearchForm from "@/components/Sites/sites-table/AdvancedSearchForm.vue"
import CommunityCell from "@/components/Sites/sites-table/CommunityCell.vue"

export default {
  name: "SitesTable",
  components: { AdvancedSearchForm, CommunityCell },
  setup() {
    const { isEditor } = usePlace()
    const { initialize: initializeCommunities } = useCommunities()
    return { isEditor, initializeCommunities }
  },
  data: () => ({
    advancedSearchQuery: {},
    items: [],
    loading: false,
    options: {},
    page: 1,
    itemsPerPage: 10,
    sortBy: [],
    pageCount: 0,
    searchTerm: "",
    isShowingAdvancedSearch: false,
    totalLength: 0,
  }),
  computed: {
    advancedSearchId() {
      return uniqueId("advanced-search-")
    },
    headers() {
      return [
        { title: "YHSI ID", key: "yHSIId" },
        { title: "Primary name", key: "primaryName" },
        { title: "Community", key: "communityId" },
        { title: "Category", key: "siteCategories" },
        { title: "Status", key: "status" },
      ]
    },
    searchQuery() {
      if (!this.searchTerm) return {}

      // query format is operation: value
      // operation is a custom operation defined in the back-end
      return { search: this.searchTerm }
    },
  },
  created() {
    // Restores search term, filters, sorting and page from the URL so
    // that returning to the table keeps the previous context.
    const { searchTerm, filters, options, showAdvanced } = parseSitesSearchQuery(this.$route.query)
    this.searchTerm = searchTerm
    this.advancedSearchQuery = filters
    this.isShowingAdvancedSearch = showAdvanced
    this.options = { ...this.options, ...options }
    if (options.page) this.page = options.page
    if (options.itemsPerPage) this.itemsPerPage = options.itemsPerPage
    if (options.sortBy) {
      this.sortBy = options.sortBy.map((key, index) => ({
        key,
        order: options.sortDesc && options.sortDesc[index] ? "desc" : "asc",
      }))
    }
  },
  mounted() {
    this.initializeCommunities()
  },
  methods: {
    goToSiteDetails(_event, { item }) {
      this.$router.push(`/sites/${item.id}`)
    },
    updateOptions({ page, itemsPerPage, sortBy }) {
      this.options = {
        page,
        itemsPerPage,
        sortBy: sortBy.map(({ key }) => key),
        sortDesc: sortBy.map(({ order }) => order === "desc"),
      }
      this.doSearch()
    },
    keyUp(event) {
      if (event.key == "Enter") this.doSearch()
    },
    doAdvancedSearch(query) {
      this.advancedSearchQuery = query
      this.doSearch()
    },
    doSearch() {
      this.persistSearchContext()

      const { page, itemsPerPage, sortBy = [], sortDesc = [] } = this.options

      this.loading = true
      placesApi
        .list({
          filters: { ...this.searchQuery, ...this.advancedSearchQuery },
          // An empty list serializes as order[], which the API reads as [null]; send no order instead.
          ...(sortBy.length > 0 && {
            order: sortBy.map((key, index) => [key, sortDesc[index] ? "DESC" : "ASC"]),
          }),
          page,
          perPage: itemsPerPage,
        })
        .then(({ places, totalCount }) => {
          this.items = places
          this.totalLength = totalCount
        })
        .finally(() => {
          this.loading = false
        })
    },
    persistSearchContext() {
      const query = serializeSitesSearchQuery({
        searchTerm: this.searchTerm,
        options: this.options,
        filters: this.advancedSearchQuery,
        showAdvanced: this.isShowingAdvancedSearch,
      })

      rememberSitesSearchQuery(query)

      if (isEqual(query, this.$route.query)) return

      // NavigationDuplicated errors are safe to ignore here.
      this.$router.replace({ query }).catch(() => {})
    },
    toggleAdvancedSearch() {
      if (this.isShowingAdvancedSearch) {
        this.doSearch()
      }
      this.isShowingAdvancedSearch = !this.isShowingAdvancedSearch
      this.persistSearchContext()
    },
  },
}
</script>

<style scoped></style>
