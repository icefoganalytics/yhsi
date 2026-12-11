import { reactive, toRefs } from "vue"
import { isEmpty } from "lodash"

import api from "@/api-legacy/nts-map-sheets-api"

const state = reactive({
  ntsMapSheets: [],
  loading: false,
})

async function getAll() {
  state.loading = true
  try {
    const { data } = await api.getAll()
    state.ntsMapSheets = data
    return state.ntsMapSheets
  } finally {
    state.loading = false
  }
}

// Loads once per page session; refresh() forces a reload.
async function initialize() {
  if (!isEmpty(state.ntsMapSheets) && !state.loading) return state.ntsMapSheets

  return getAll()
}

export function useNtsMapSheets() {
  return {
    ...toRefs(state),
    getAll,
    initialize,
    refresh: getAll,
  }
}

export default useNtsMapSheets
