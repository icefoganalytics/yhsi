import { reactive, toRefs } from "vue"

// Interpretive sites, actions, and assets grid state, kept while navigating between grids.
const state = reactive({
  selectedSiteFilters: [],
  selectedActionFilters: [],
  selectedAssetFilters: [],
  siteSearch: "",
  actionSearch: "",
  assetSearch: "",
  siteTableOptions: { sortBy: [{ key: "SiteName", order: "asc" }] },
  actionTableOptions: { sortBy: [{ key: "ActionDesc", order: "asc" }] },
  assetTableOptions: { sortBy: [{ key: "Description", order: "asc" }] },
})

export function useInterpretiveSitesUiState() {
  return toRefs(state)
}

export default useInterpretiveSitesUiState
