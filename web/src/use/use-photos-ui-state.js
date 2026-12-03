import { reactive, toRefs } from "vue"

// Photo grid and photo batch selection, kept while navigating between photo pages.
const state = reactive({
  rowId: null,
  searchText: null,
  batchId: null,
})

export function usePhotosUiState() {
  return toRefs(state)
}

export default usePhotosUiState
