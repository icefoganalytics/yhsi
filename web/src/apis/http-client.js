import axios from "axios"
import qs from "qs"

import { apiBaseUrl as API_BASE_URL } from "@/config"

export default axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  // axios 0.27 only accepts a function here; the { serialize } object form is axios 1.x.
  paramsSerializer: (params) => qs.stringify(params, { arrayFormat: "brackets" }),
})
