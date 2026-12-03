import { reactive, toRefs } from "vue"

// Interpretive sites, actions, and assets grid state, kept while navigating between grids.
const state = reactive({
  selectedSiteFilters: [],
  selectedActionFilters: [],
  selectedAssetFilters: [],
  siteSearch: "",
  actionSearch: "",
  assetSearch: "",
  siteTableOptions: { sortBy: ["SiteName"], sortDesc: [false] },
  actionTableOptions: { sortBy: ["ActionDesc"], sortDesc: [false] },
  assetTableOptions: { sortBy: ["Description"], sortDesc: [false] },
})

export function useInterpretiveSitesUiState() {
  return toRefs(state)
}

export default useInterpretiveSitesUiState
