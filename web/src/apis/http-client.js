import axios from "axios"
import qs from "qs"

import { API_BASE_URL } from "@/config"

export default axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  paramsSerializer: (params) => qs.stringify(params, { arrayFormat: "brackets" }),
})
