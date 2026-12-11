import http from "@/api-legacy/http-client"

const ownershipTypesUrl = "/api/ownership-types"

export default {
  getAll() {
    return http
      .get(ownershipTypesUrl)
      .then((response) => response.data)
      .catch((error) => {
        console.error(error)
        return Promise.reject(error)
      })
  },
}
