import axios from "axios"
import { API_BASE_URL } from "../config"
import { useSnack } from "../use-legacy/use-snack"

const { notify } = useSnack()

// const BASE_URL =  'https://api.gov.yk.ca/heritage/api/';
const BASE_URL = `${API_BASE_URL}/api`
// const BASE_URL = `http://localhost:3000/api/`;

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 240000,
  withCredentials: true,
})
//axios.defaults.withCredentials = true;

const apiP = axios.create({
  baseURL: BASE_URL,
  timeout: 24000,
  withCredentials: true,
  headers: {
    "Content-Type": "multipart/form-data",
  },
})

function createInterceptor(instance) {
  instance.interceptors.response.use(
    (response) => {
      let { config } = response
      if (config.method != "get") {
        notify("Done!", { type: "success", timeout: 2000 })
      }
      return response
    },
    (error) => {
      let { response } = error
      if (response.status != 409) {
        notify("A problem has ocurred, please check your internet connection!", {
          type: "warning",
          timeout: 5000,
        })
      }

      return Promise.reject(error)
    }
  )
}

createInterceptor(api)
createInterceptor(apiP)
export { api, apiP }
