import axios from "axios"

import placesApi from "@/api/places-api"
import { MAPS_URL } from "@/urls"

export function loadToken() {
  return axios
    .get(`${MAPS_URL}`)
    .then((resp) => resp.data)
    .catch((err) => ({ error: err.response.data }))
}

export async function searchByYHSIId(id) {
  const { places } = await placesApi.list({ filters: { search: id }, perPage: 50 })
  return places
}
