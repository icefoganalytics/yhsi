import { computed, reactive, toRefs } from "vue"
import axios from "axios"

import currentUserApi from "@/api/current-user-api"
import { UserRoles } from "@/authorization"
import { LOGOUT_URL } from "@/urls"

// Global state: the signed-in user as returned by /api/current-user, or null when signed out.
const state = reactive({
  user: null,
})

const isAuthenticated = computed(() => state.user !== null)
const fullName = computed(() => state.user?.displayName)
const roles = computed(() => state.user?.roles ?? [])
const userIsActive = computed(() => state.user?.status === "Active")
const currentUserId = computed(() => state.user?.id)

function userInRole(requiredRoles) {
  const roleList = typeof requiredRoles === "string" ? [requiredRoles] : requiredRoles
  if (roleList.length === 0) return true
  if (roles.value.includes(UserRoles.ADMINISTRATOR)) return true

  return roles.value.some((role) => roleList.includes(role))
}

async function checkAuthentication() {
  try {
    const { user } = await currentUserApi.get()
    state.user = user
  } catch {
    state.user = null
  }

  return state.user
}

async function signOut() {
  try {
    await axios.get(LOGOUT_URL)
    state.user = null
  } catch (error) {
    console.error(error)
  }
}

export function useCurrentUser() {
  return {
    ...toRefs(state),
    isAuthenticated,
    fullName,
    roles,
    userIsActive,
    currentUserId,
    userInRole,
    checkAuthentication,
    signOut,
  }
}

export default useCurrentUser
