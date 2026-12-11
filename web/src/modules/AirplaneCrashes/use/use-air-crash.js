import { computed, reactive, toRefs } from "vue"

import airCrashesApi from "@/api/air-crashes-api"
import { AircraftCrash } from "../models/AircrashModels"
import { InfoSource } from "../models/InfoSource"

// The airplane crash record open in the crash form; info sources are saved as the full list.
const state = reactive({
  airCrash: new AircraftCrash(),
  policy: null,
  indexOfSourceBeingEdited: null,
})

const YACSINumber = computed(() => state.airCrash.yacsiNumber)
const infoSources = computed(() => state.airCrash.infoSources)

function setAirCrash(value) {
  state.airCrash = new AircraftCrash(value)
}

function deleteInfoSource({ index }) {
  state.airCrash.infoSources.splice(index, 1)
  state.indexOfSourceBeingEdited = null
}

function upsertInfoSource({ item, index }) {
  if (index === undefined) {
    const length = state.airCrash.infoSources.push(item)
    state.indexOfSourceBeingEdited = length - 1
  } else {
    state.airCrash.infoSources.splice(index, 1, item)
    state.indexOfSourceBeingEdited = null
  }
}

function setEdit(index) {
  state.indexOfSourceBeingEdited = index
}

function addNewSource() {
  const item = new InfoSource({
    yacsiNumber: YACSINumber.value,
    source: "",
    type: "Reference",
  })
  upsertInfoSource({ item })
}

async function getAircrashByID(yacsiNumber) {
  const { airCrash, policy } = await airCrashesApi.get(yacsiNumber)
  setAirCrash(airCrash)
  state.policy = policy
  return state.airCrash
}

function setEmptyAircrash() {
  setAirCrash()
  state.policy = null
  return state.airCrash
}

export function useAirCrash() {
  return {
    ...toRefs(state),
    YACSINumber,
    infoSources,
    deleteInfoSource,
    upsertInfoSource,
    setEdit,
    addNewSource,
    getAircrashByID,
    setEmptyAircrash,
  }
}

export default useAirCrash
