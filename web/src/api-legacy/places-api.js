import http from "@/api-legacy/http-client"

const placeUrl = "/api/place"

export default {
  patch(id, data) {
    return http
      .patch(`${placeUrl}/${id}`, data)
      .then((response) => response.data)
      .catch((error) => {
        console.error(error)
        return Promise.reject(error)
      })
  },
  post(data) {
    return http
      .post(`${placeUrl}`, data)
      .then((response) => response.data)
      .catch((error) => {
        console.error(error)
        return Promise.reject(error)
      })
  },
  uploadPhoto(id, data) {
    return http
      .post(`${placeUrl}/${id}/photo`, data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })
      .then((response) => response.data)
      .catch((error) => {
        console.error(error)
        return Promise.reject(error)
      })
  },
  delete(id) {
    return http
      .delete(`${placeUrl}/${id}`)
      .then((response) => response.data)
      .catch((error) => {
        console.error(error)
        return Promise.reject(error)
      })
  },
}
