import { computed, reactive, toRefs } from "vue"
import axios from "axios"

import { UserRoles } from "@/authorization"
import { COMMUNITY_URL, FIRST_NATION_URL, USER_URL } from "@/urls"

// Lookup lists for the user administration and sign-up screens, loaded once per page session.
const state = reactive({
  roles: [],
  communities: [],
  firstNations: [],
})

const isSystemAdmin = computed(() => state.roles.includes(UserRoles.ADMINISTRATOR))

async function loadRoles() {
  if (state.roles.length > 0) return state.roles

  const { data } = await axios.get(`${USER_URL}/roles`)
  state.roles = data.data
  return state.roles
}

async function loadCommunities() {
  if (state.communities.length > 0) return

  const { data } = await axios.get(`${COMMUNITY_URL}`)
  state.communities = data.data
}

async function loadFirstNations() {
  if (state.firstNations.length > 0) return

  const { data } = await axios.get(`${FIRST_NATION_URL}`)
  state.firstNations = data.data
}

function createAccount(item) {
  return axios
    .post(`${USER_URL}/sign-up-external`, item)
    .catch((err) => ({ error: err.response.data }))
}

export function useUserAdministration() {
  return {
    ...toRefs(state),
    isSystemAdmin,
    loadRoles,
    loadCommunities,
    loadFirstNations,
    createAccount,
  }
}

export default useUserAdministration
