import { reactive, toRefs } from "vue"

import api from "@/api-legacy/place-edits-api"

// The site change request (place edit) currently being viewed or submitted.
const state = reactive({
  placeEdit: {},
  loading: false,
})

async function withLoading(request) {
  state.loading = true
  try {
    const { data } = await request
    state.placeEdit = data
    return state.placeEdit
  } finally {
    state.loading = false
  }
}

export function usePlaceEdit() {
  return {
    ...toRefs(state),
    get: (placeEditId) => withLoading(api.get(placeEditId)),
    initialize: (placeEditId) => withLoading(api.get(placeEditId)),
    save: (data) => withLoading(api.post(data)),
    delete: (placeEditId) => withLoading(api.delete(placeEditId)),
  }
}

export default usePlaceEdit
