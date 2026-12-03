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

function loadUsers() {
  return axios
    .get(`${USER_URL}`)
    .then((resp) => resp.data)
    .catch((err) => ({ error: err.response.data }))
}

function loadUser(id) {
  return axios
    .get(`${USER_URL}/${id}`)
    .then((resp) => resp.data)
    .catch((err) => ({ error: err.response.data }))
}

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

function updateUser(user) {
  const body = {
    first_name: user.first_name,
    last_name: user.last_name,
    expire_date_display: user.expire_date_display,
    role_list: user.role_list,
    status: user.status,
  }

  return axios.put(`${USER_URL}/${user.id}`, body)
}

function saveUserAccess(item) {
  if (item.id) return axios.put(`${USER_URL}/${item.user_id}/access/${item.id}`, item)

  return axios.post(`${USER_URL}/${item.user_id}/access`, item)
}

function removeUserAccess(item) {
  return axios.delete(`${USER_URL}/${item.user_id}/access/${item.id}`)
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
    loadUsers,
    loadUser,
    loadRoles,
    loadCommunities,
    loadFirstNations,
    updateUser,
    saveUserAccess,
    removeUserAccess,
    createAccount,
  }
}

export default useUserAdministration
