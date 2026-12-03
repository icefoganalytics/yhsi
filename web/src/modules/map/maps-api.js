import axios from "axios"

import { MAPS_URL, PLACE_URL } from "@/urls"

export function loadToken() {
  return axios
    .get(`${MAPS_URL}`)
    .then((resp) => resp.data)
    .catch((err) => ({ error: err.response.data }))
}

export function searchByYHSIId(id) {
  return axios
    .post(`${PLACE_URL}/search`, {
      query: { search: id },
      sortBy: [],
      page: 1,
      itemsPerPage: 50,
      groupBy: [],
      groupDesc: [],
    })
    .then((resp) => resp.data.data)
}
