import { computed, reactive, toRefs } from "vue"
import { get } from "lodash"

import { UserRoles } from "@/authorization"
import api from "@/api-legacy/places-api"
import placesApi from "@/api/places-api"
import { useCurrentUser } from "@/use-legacy/use-current-user"
import { usePlaceEdit } from "@/use-legacy/use-place-edit"

// The site (place) open in the site forms.
const state = reactive({
  place: {},
  loading: false,
})

const { roles, checkAuthentication } = useCurrentUser()
const { save: savePlaceEdit } = usePlaceEdit()

const hasPendingChanges = computed(() => state.place.hasPendingChanges)
const historicalPatterns = computed(() => state.place.historicalPatterns || [])
const names = computed(() => state.place.names || [])
const primaryName = computed(() => state.place.primaryName)
const isEditor = computed(() =>
  roles.value.some((role) =>
    [UserRoles.ADMINISTRATOR, UserRoles.SITE_EDITOR, UserRoles.SITE_ADMIN].includes(role)
  )
)

// This function can go away when the back-end serves the
// relationship data as part of the place directly.
// e.g. { place: { names: [{ id: 1, placeId: 1, description: "SomeName" }] } }
// instead of { place: {}, relationships: { names: { data: [{ id: 1, placeId: 1, description: "SomeName" }] } } }
function injectRelationshipData(data, relationships) {
  Object.keys(relationships).forEach((key) => {
    if (key in data) {
      console.error("Relationship data conflicts with source data.")
      return
    }

    data[key] = get(relationships, `${key}.data`, [])
  })
}

async function fetchPlace(placeId) {
  state.loading = true
  try {
    const { place, relationships } = await placesApi.get(placeId)
    injectRelationshipData(place, relationships)
    state.place = place
    return state.place
  } finally {
    state.loading = false
  }
}

async function initialize(placeId) {
  await checkAuthentication()
  return fetchPlace(placeId)
}

async function saveDirectly(data) {
  state.loading = true
  try {
    const { data: place } = await api.patch(state.place.id, data)
    state.place = place
    return state.place
  } finally {
    state.loading = false
  }
}

async function saveAsChangeRequest(data) {
  state.loading = true
  await savePlaceEdit({ ...state.place, ...data, placeId: state.place.id })
  return fetchPlace(state.place.id)
}

function save(data) {
  const canSaveDirectly = roles.value.some((role) =>
    [UserRoles.SITE_ADMIN, UserRoles.ADMINISTRATOR].includes(role)
  )
  return canSaveDirectly ? saveDirectly(data) : saveAsChangeRequest(data)
}

async function create(data) {
  state.loading = true
  try {
    const { data: place } = await api.post(data)
    state.place = place
    return state.place
  } finally {
    state.loading = false
  }
}

function buildPhotoFormData(photo) {
  const formData = new FormData()
  formData.append("caption", photo.caption || "")
  formData.append("comments", photo.comments || "")
  formData.append("creditLine", photo.creditLine || "")
  formData.append("featureName", photo.featureName || "")
  formData.append("yhsiRecord", state.place.yHSIId)
  formData.append("ntsMapNumber", state.place.nTSMapSheet)
  formData.append("file", photo.file)
  formData.append("location", photo.location || "")
  formData.append("communityId", state.place.communityId)
  formData.append("isOtherRecord", false)
  formData.append("originalMediaId", 1) // ditital
  formData.append("mediaStorage", 4) // database
  formData.append("copyright", 6) // incomplete
  formData.append("ownerId", 1) // historic sites
  formData.append("photoProjectId", 79) // none selected
  formData.append("program", 4) // YHSI
  formData.append("isComplete", false)
  formData.append("rating", 1)
  formData.append("isSiteDefault", false)
  return formData
}

async function uploadPhoto(formData) {
  await api
    .uploadPhoto(state.place.id, formData)
    .then((resp) => {
      console.log(resp)
    })
    .catch((err) => {
      console.log("ERRROR", err)
    })
}

async function savePhotos(photos) {
  state.loading = true
  for (const photo of photos) {
    if (photo.rowId) continue

    await uploadPhoto(buildPhotoFormData(photo))
  }
  state.loading = false
}

async function savePhoto(photo) {
  state.loading = true
  const formData = buildPhotoFormData(photo)
  formData.append("isPrivate", photo.isPrivate || false)
  await uploadPhoto(formData)
  state.loading = false
}

async function deletePlace(placeId) {
  state.loading = true
  try {
    const { data } = await api.delete(placeId)
    state.place = {}
    return data
  } finally {
    state.loading = false
  }
}

export function usePlace() {
  return {
    ...toRefs(state),
    hasPendingChanges,
    historicalPatterns,
    names,
    primaryName,
    isEditor,
    get: fetchPlace,
    initialize,
    refresh: fetchPlace,
    save,
    saveDirectly,
    saveAsChangeRequest,
    create,
    savePhotos,
    savePhoto,
    delete: deletePlace,
  }
}

export default usePlace
