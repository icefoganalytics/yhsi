import axios from "axios"

import { serializeQuery } from "@/api/base-api"
import ApiOperationError from "@/api/errors/api-operation-error"
import AuthenticationRequiredError from "@/api/errors/authentication-required-error"
import CloudflareChallengeError from "@/api/errors/cloudflare-challenge-error"
import UnexpectedHtmlResponseError from "@/api/errors/unexpected-html-response-error"

import { API_BASE_URL } from "@/config"
// TODO: restore once the YHSI Auth0 SPA client and API JWT validation exist.
// import auth0 from "@/plugins/auth0-plugin"

export const httpClient = axios.create({
  baseURL: API_BASE_URL,
  // TODO: remove once Auth0 bearer tokens replace the session cookie (see the commented-out interceptor below).
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  paramsSerializer: {
    serialize: serializeQuery,
  },
})

httpClient.interceptors.request.use(async (config) => {
  // TODO: restore with the auth0 import above; the API currently authenticates by session cookie.
  // // Only add the Authorization header to requests that start with "/api"
  // if (config.url?.startsWith("/api")) {
  //   const accessToken = await auth0.getAccessTokenSilently()
  //   config.headers["Authorization"] = `Bearer ${accessToken}`
  // }

  config.headers["X-Full-Referrer"] = window.location.href

  return config
})

httpClient.interceptors.response.use(
  // Axios resolves HTTP 2xx responses here, but they can still contain unexpected HTML.
  (response) => {
    if (CloudflareChallengeError.isChallengeResponse(response)) {
      throw new CloudflareChallengeError(response)
    }

    if (UnexpectedHtmlResponseError.isUnexpectedHtmlResponse(response)) {
      throw new UnexpectedHtmlResponseError(response)
    }

    return response
  },
  // HTTP responses outside the 2xx range and request failures reach this error handler.
  (error) => {
    if (axios.isCancel(error)) {
      throw error
    }

    const response = error?.response
    if (CloudflareChallengeError.isChallengeResponse(response)) {
      throw new CloudflareChallengeError(response)
    }

    if (UnexpectedHtmlResponseError.isUnexpectedHtmlResponse(response)) {
      throw new UnexpectedHtmlResponseError(response)
    }

    if (error?.error === "login_required") {
      throw new AuthenticationRequiredError()
    }

    if (AuthenticationRequiredError.isAuthenticationRequiredResponse(response)) {
      throw new AuthenticationRequiredError(response.data.message)
    }

    if (ApiOperationError.isOperationErrorResponse(response)) {
      throw new ApiOperationError(response.data.message, response.status)
    }

    throw error
  }
)

export default httpClient
