import { computed, reactive, toRefs } from "vue"

import aircrash from "@/controllers/aircrash"
import { AircraftCrash } from "../models/AircrashModels"
import { InfoSource } from "../models/InfoSource"

// The airplane crash record open in the crash form, with its pending info source edits.
const state = reactive({
  airCrash: new AircraftCrash(),
  indexOfSourceBeingEdited: null,
  deletedSources: [],
})

const YACSINumber = computed(() => state.airCrash.yacsinumber)
const infoSources = computed(() => state.airCrash.infoSources.filter((x) => x.status !== "Deleted"))
const editedInfoSources = computed(() =>
  state.airCrash.infoSources
    .filter((x) => x.status === "Edited")
    .map((x) => ({
      Type: x.Type,
      Source: x.Source,
      YACSINumber: x.YACSINumber,
      Id: x.Id,
    }))
)
const newInfoSources = computed(() =>
  state.airCrash.infoSources
    .filter((x) => x.status === "New")
    .map((x) => ({
      Type: x.Type,
      Source: x.Source,
      YACSINumber: x.YACSINumber,
    }))
)
const removedInfoSources = computed(() => state.deletedSources)

function setAirCrash(value) {
  state.airCrash = new AircraftCrash(value)
}

function deleteInfoSource({ item, index }) {
  if (state.airCrash.infoSources.length > 0) {
    if (item.status === "New") {
      // Never saved, so just drop it.
      state.airCrash.infoSources.splice(index, 1)
    } else {
      item.status = "Deleted"
      state.deletedSources.push(item)
      state.airCrash.infoSources.splice(index, 1)
    }
  }
  state.indexOfSourceBeingEdited = null
}

function upsertInfoSource({ item, index }) {
  if (index === undefined) {
    const length = state.airCrash.infoSources.push(item)
    state.indexOfSourceBeingEdited = length - 1
  } else {
    if (!item.status) {
      item.status = "Edited"
    }
    state.airCrash.infoSources.splice(index, 1, item)
    state.indexOfSourceBeingEdited = null
  }
}

function setEdit(index) {
  state.indexOfSourceBeingEdited = index
}

function addNewSource() {
  const item = new InfoSource({
    YACSINumber: YACSINumber.value,
    Source: "",
    Type: "Reference",
    status: "New",
  })
  upsertInfoSource({ item })
}

async function getAircrashByID(id) {
  try {
    const data = await aircrash.getById(id)
    setAirCrash(data)
    return new AircraftCrash(data)
  } catch (error) {
    console.log(error)
  }
}

function setEmptyAircrash() {
  const empty = new AircraftCrash()
  setAirCrash(empty)
  return empty
}

async function saveAirCrash() {
  try {
    const saved = await aircrash.save(state.airCrash)
    setAirCrash(new AircraftCrash(saved))
  } catch (error) {
    console.log(error)
  }
}

export function useAirCrash() {
  return {
    ...toRefs(state),
    YACSINumber,
    infoSources,
    editedInfoSources,
    newInfoSources,
    removedInfoSources,
    deleteInfoSource,
    upsertInfoSource,
    setEdit,
    addNewSource,
    getAircrashByID,
    setEmptyAircrash,
    saveAirCrash,
  }
}

export default useAirCrash
