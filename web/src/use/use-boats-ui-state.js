import { reactive, toRefs } from "vue"

// Boats and boat owners grid state, kept while navigating between the grids and records.
const state = reactive({
  selectedFilters: [],
  ownerSearch: "",
  boatSearch: "",
  boatTableOptions: { sortBy: ["Name"], sortDesc: [false] },
  ownerTableOptions: { sortBy: ["OwnerName"], sortDesc: [false] },
  boats: [],
  owners: [],
})

export function useBoatsUiState() {
  return toRefs(state)
}

export default useBoatsUiState
