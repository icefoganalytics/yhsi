import { computed, reactive, toRefs } from "vue"
import { keyBy } from "lodash"

import api from "@/api-legacy/communities-api"

const state = reactive({
  communities: [],
  loading: false,
})

const communitiesKeyedById = computed(() => keyBy(state.communities, "id"))

function getById(id) {
  return communitiesKeyedById.value[id]
}

async function getAll() {
  state.loading = true
  try {
    const { data } = await api.getAll()
    state.communities = data
    return state.communities
  } finally {
    state.loading = false
  }
}

export function useCommunities() {
  return {
    ...toRefs(state),
    communitiesKeyedById,
    getById,
    getAll,
    initialize: getAll,
    refresh: getAll,
  }
}

export default useCommunities
