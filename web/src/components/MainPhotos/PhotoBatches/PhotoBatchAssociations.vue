<template>
  <Accordion>
    <template #title>
      <v-card-title style="display: inline-block"> Associations </v-card-title>
    </template>
    <template #content>
      <v-row class="my-1">
        <v-col
          v-if="mode === 'edit'"
          cols="6"
        >
          <v-select
            v-model="recordType"
            :items="availableRecordTypes"
            label="Record Type"
            density="compact"
            variant="outlined"
            bg-color="white"
            @update:model-value="resetSearch"
          />
          <v-autocomplete
            v-model="recordId"
            :items="searchResults"
            :loading="isSearching"
            :disabled="!recordType"
            label="Search Records"
            density="compact"
            variant="outlined"
            bg-color="white"
            no-filter
            clearable
            @update:search="search"
          />
          <v-btn
            color="primary"
            :disabled="!recordType || !recordId"
            :loading="isAdding"
            @click="addAssociation"
          >
            <v-icon class="mr-1">mdi-plus</v-icon>
            Add Association
          </v-btn>
        </v-col>

        <v-col :cols="mode === 'edit' ? 6 : 12">
          <div v-if="associations.length === 0">No associations</div>
          <v-card
            v-for="association in associations"
            :key="association.id"
            color="#fff2d5"
            class="mb-3"
          >
            <v-card-text>
              <v-btn
                v-if="mode === 'edit'"
                color="warning"
                size="x-small"
                icon
                title="Remove"
                class="float-right"
                style="margin-top: -6px !important; margin-bottom: 0px !important"
                @click="removeAssociation(association)"
              >
                <v-icon>mdi-close</v-icon>
              </v-btn>
              <h3>Associated {{ RECORD_TYPES[association.recordType].title }}</h3>
            </v-card-text>
            <v-text-field
              :model-value="association.name"
              label="Name"
              class="mx-3"
              readonly
              density="compact"
              variant="outlined"
              bg-color="white"
              :hide-details="!association.description"
            />
            <v-text-field
              v-if="association.description"
              :model-value="association.description"
              label="Details"
              class="mx-3"
              readonly
              density="compact"
              variant="outlined"
              bg-color="white"
              hide-details
            />
            <div class="ma-3">
              <router-link :to="RECORD_TYPES[association.recordType].route(association.recordId)">
                View {{ RECORD_TYPES[association.recordType].title }} Details
              </router-link>
            </div>
          </v-card>
        </v-col>
      </v-row>
    </template>
  </Accordion>
</template>

<script setup>
import { computed, ref, watch } from "vue"
import axios from "axios"

import { useSnack } from "@/use/use-snack"

import { PHOTO_BATCH_URL, PLACE_URL, YTPLACE_URL } from "../../../urls"
import { api } from "../../../controllers/config"

import Accordion from "../Accordion.vue"

const props = defineProps({
  batchId: { type: [Number, String], required: true },
  mode: { type: String, required: true },
})

const { notify } = useSnack()

// Each search resolves to autocomplete items whose value is the id the API stores for the record.
const RECORD_TYPES = {
  place: {
    title: "Site",
    route: (id) => `/sites/${id}`,
    async search(query) {
      const { data } = await axios.post(`${PLACE_URL}/search`, {
        query: { search: query },
        sortBy: [],
        sortDesc: [],
        page: 1,
        itemsPerPage: 20,
      })
      return data.data.map((item) => ({
        title: `${item.primaryName} (${item.yHSIId})`,
        value: String(item.id),
      }))
    },
  },
  boat: {
    title: "Boat",
    route: (id) => ({ name: "boatView", params: { id } }),
    async search(query) {
      const { data } = await api.get("/boats", { params: { textToMatch: query } })
      return data.body.map((item) => ({ title: item.Name, value: String(item.Id) }))
    },
  },
  aircrash: {
    title: "Airplane Crash",
    route: (crashID) => ({ name: "airplaneView", params: { crashID } }),
    async search(query) {
      const { data } = await api.get("/aircrash", { params: { textToMatch: query } })
      return data.body.map((item) => ({
        title: `${item.yacsinumber} ${item.aircrafttype} (${item.aircraftregistration})`,
        value: item.yacsinumber,
      }))
    },
  },
  ytplace: {
    title: "Place",
    route: (id) => ({ name: "placeView", params: { id } }),
    async search(query) {
      const { data } = await axios.post(`${YTPLACE_URL}/search`, {
        query: [{ field: "name", operator: "contains", value: query }],
        sortBy: [],
        sortDesc: [],
        page: 1,
        itemsPerPage: 20,
      })
      return data.data.map((item) => ({ title: item.name, value: String(item.id) }))
    },
  },
  burial: {
    title: "Burial",
    route: (id) => ({ name: "BurialsViewForm", params: { id } }),
    async search(query) {
      const { data } = await api.get("/burials", { params: { textToMatch: query } })
      return data.body.map((item) => ({
        title: `${item.FirstName} ${item.LastName}`,
        value: String(item.BurialID),
      }))
    },
  },
  "interpretive-sites": {
    title: "Interpretive Site",
    route: (id) => `/interpretive-sites/${id}/view`,
    async search(query) {
      const { data } = await api.get("/interpretive-sites", {
        params: { SiteName: query, page: 1, limit: 10 },
      })
      return data.body.map((item) => ({ title: item.SiteName, value: String(item.SiteID) }))
    },
  },
  people: {
    title: "Person",
    route: (id) => ({ name: "personView", params: { id } }),
    async search(query) {
      const { data } = await api.get("/people", { params: { textToMatch: query } })
      return data.body.map((item) => ({
        title: `${item.GivenName} ${item.Surname}`,
        value: String(item.PersonID),
      }))
    },
  },
}

const associations = ref([])
const recordType = ref(null)
const recordId = ref(null)
const searchResults = ref([])
const isSearching = ref(false)
const isAdding = ref(false)
let latestSearch = 0

// A batch may be associated with only one site.
const availableRecordTypes = computed(() => {
  const hasSite = associations.value.some((association) => association.recordType === "place")
  return Object.entries(RECORD_TYPES)
    .filter(([value]) => !(value === "place" && hasSite))
    .map(([value, { title }]) => ({ title, value }))
})

async function loadAssociations() {
  try {
    const { data } = await axios.get(`${PHOTO_BATCH_URL}/${props.batchId}/associations`)
    associations.value = data.data
  } catch (error) {
    console.error(error)
    notify("Failed to load associations", { type: "warning", timeout: 5000 })
  }
}

function resetSearch() {
  recordId.value = null
  searchResults.value = []
}

async function search(query) {
  if (!query || !recordType.value) {
    searchResults.value = []
    return
  }

  // Ignore responses that arrive after a newer search was started.
  const searchId = ++latestSearch
  isSearching.value = true
  try {
    const results = await RECORD_TYPES[recordType.value].search(query)
    if (searchId === latestSearch) searchResults.value = results
  } catch (error) {
    console.error(error)
  } finally {
    if (searchId === latestSearch) isSearching.value = false
  }
}

async function addAssociation() {
  isAdding.value = true
  try {
    await axios.post(`${PHOTO_BATCH_URL}/${props.batchId}/associations`, {
      recordType: recordType.value,
      recordId: recordId.value,
    })
    recordType.value = null
    resetSearch()
    await loadAssociations()
    notify("Association added", { type: "success", timeout: 5000 })
  } catch (error) {
    notify(error.response?.data?.message ?? "Failed to add association", {
      type: "warning",
      timeout: 5000,
    })
  } finally {
    isAdding.value = false
  }
}

async function removeAssociation(association) {
  try {
    await axios.delete(`${PHOTO_BATCH_URL}/${props.batchId}/associations/${association.id}`)
    await loadAssociations()
    notify("Association removed", { type: "success", timeout: 5000 })
  } catch (error) {
    console.error(error)
    notify("Failed to remove association", { type: "warning", timeout: 5000 })
  }
}

watch(() => props.batchId, loadAssociations, { immediate: true })
</script>
