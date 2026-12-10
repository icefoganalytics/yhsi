import axios, { AxiosError, AxiosHeaders } from "axios"

import CloudflareChallengeError from "@/api/errors/cloudflare-challenge-error"
import UnexpectedHtmlResponseError from "@/api/errors/unexpected-html-response-error"
import httpClient from "@/api/http-client"

// Setup auto-mocks the HTTP client; load the real module for these tests.
vi.unmock("@/api/http-client")

describe("web/src/api/http-client.ts", () => {
  describe("httpClient", () => {
    const adapter = httpClient.defaults.adapter

    afterEach(() => {
      httpClient.defaults.adapter = adapter
    })

    test("when a request has list filters, sends them as indexed query parameters the API decodes as lists", async () => {
      // Arrange
      const requestedUrls: string[] = []
      httpClient.defaults.adapter = async (config) => {
        requestedUrls.push(httpClient.getUri(config))
        return {
          config,
          data: {},
          headers: new AxiosHeaders({ "content-type": "application/json" }),
          status: 200,
          statusText: "OK",
        }
      }

      // Act
      await httpClient.get("/api/place", {
        params: { filters: { includingCommunityIds: [1, 2] }, page: 2 },
      })

      // Assert
      expect(requestedUrls).toEqual([
        `${httpClient.defaults.baseURL}/api/place?filters%5BincludingCommunityIds%5D%5B0%5D=1&filters%5BincludingCommunityIds%5D%5B1%5D=2&page=2`,
      ])
    })

    test("when Axios cancels a request, rejects with the cancellation rather than ApiOperationError", async () => {
      // Arrange
      const cancellation = new axios.CanceledError()
      httpClient.defaults.adapter = () => Promise.reject(cancellation)

      // Act
      const request = httpClient.get("/api/place")

      // Assert
      await expect(request).rejects.toBeInstanceOf(axios.CanceledError)
    })

    test("when the network fails, preserves the transport failure for application handling", async () => {
      // Arrange
      const failure = new AxiosError("Network unavailable", "ERR_NETWORK")
      httpClient.defaults.adapter = () => Promise.reject(failure)

      // Act
      const request = httpClient.get("/api/place")

      // Assert
      await expect(request).rejects.toBe(failure)
    })

    test("when request processing throws an unknown exception, does not disguise it as an API error", async () => {
      // Arrange
      const failure = new TypeError("Invalid request state")
      httpClient.defaults.adapter = () => Promise.reject(failure)

      // Act
      const request = httpClient.get("/api/place")

      // Assert
      await expect(request).rejects.toBe(failure)
    })

    test("when Cloudflare challenges an API request, rejects with a distinct challenge error", async () => {
      // Arrange
      httpClient.defaults.adapter = async (config) => {
        const response = {
          config,
          data: "<html>Synthetic challenge</html>",
          headers: new AxiosHeaders({
            "cf-mitigated": "challenge",
            "content-type": "text/html",
          }),
          status: 403,
          statusText: "Forbidden",
        }
        throw new AxiosError("Request failed", "ERR_BAD_REQUEST", config, undefined, response)
      }

      // Act
      const request = httpClient.get("/api/place")

      // Assert
      await expect(request).rejects.toBeInstanceOf(CloudflareChallengeError)
    })

    test("when a successful response is a marked challenge, does not return its HTML as data", async () => {
      // Arrange
      httpClient.defaults.adapter = async (config) => ({
        config,
        data: "<html>Synthetic challenge</html>",
        headers: new AxiosHeaders({
          "cf-mitigated": "challenge",
          "content-type": "text/html",
        }),
        status: 200,
        statusText: "OK",
      })

      // Act
      const request = httpClient.get("/api/place")

      // Assert
      await expect(request).rejects.toMatchObject({
        name: "CloudflareChallengeError",
        cloudflareHtml: "<html>Synthetic challenge</html>",
      })
    })

    test("when API authorization is denied without a challenge, preserves the forbidden error", async () => {
      // Arrange
      httpClient.defaults.adapter = async (config) => {
        const response = {
          config,
          data: { message: "Synthetic authorization denial" },
          headers: new AxiosHeaders({ "content-type": "application/json" }),
          status: 403,
          statusText: "Forbidden",
        }
        throw new AxiosError("Request failed", "ERR_BAD_REQUEST", config, undefined, response)
      }

      // Act
      const request = httpClient.get("/api/place")

      // Assert
      await expect(request).rejects.toMatchObject({
        name: "ApiOperationError",
        status: 403,
      })
    })

    test("when the API returns a JSON authentication failure, requires authentication rather than local operation handling", async () => {
      // Arrange
      httpClient.defaults.adapter = async (config) => {
        const response = {
          config,
          data: { message: "Your session has expired" },
          headers: new AxiosHeaders({ "content-type": "application/json" }),
          status: 401,
          statusText: "Unauthorized",
        }
        throw new AxiosError("Request failed", "ERR_BAD_REQUEST", config, undefined, response)
      }

      // Act
      const request = httpClient.patch("/api/place/123", { primaryName: "Updated place" })

      // Assert
      await expect(request).rejects.toMatchObject({
        name: "AuthenticationRequiredError",
        message: "Your session has expired",
      })
    })

    test("when a place write returns unmarked HTML, rejects it without exposing its body", async () => {
      // Arrange
      httpClient.defaults.adapter = async (config) => {
        const response = {
          config,
          data: "<html><h1>Sorry, you have been blocked</h1></html>",
          headers: new AxiosHeaders({
            "content-type": "text/html",
            "cf-ray": "local-ray",
            server: "cloudflare",
          }),
          status: 403,
          statusText: "Forbidden",
        }
        throw new AxiosError("Request failed", "ERR_BAD_REQUEST", config, undefined, response)
      }

      // Act
      const request = httpClient.delete("/api/place/123?private=value")

      // Assert
      await expect(request).rejects.toMatchObject({
        name: "UnexpectedHtmlResponseError",
        status: 403,
        method: "DELETE",
        path: "/api/place/123",
      })
    })

    test("when a successful API response contains an unmarked HTML document, rejects it before consumers receive data", async () => {
      // Arrange
      httpClient.defaults.adapter = async (config) => ({
        config,
        data: "<!doctype html><html>Upstream error</html>",
        headers: new AxiosHeaders({ "content-type": "application/json" }),
        status: 200,
        statusText: "OK",
      })

      // Act
      const request = httpClient.patch("/api/place/123", { primaryName: "Updated place" })

      // Assert
      await expect(request).rejects.toBeInstanceOf(UnexpectedHtmlResponseError)
    })

    test("when an unmarked HTML error is serialized for diagnostics, omits the response body", async () => {
      // Arrange
      httpClient.defaults.adapter = async (config) => ({
        config,
        data: "<html>Private unexpected response body</html>",
        headers: new AxiosHeaders({ "content-type": "text/html" }),
        status: 200,
        statusText: "OK",
      })

      // Act
      const diagnostic = httpClient.get("/api/place").then(
        () => {
          throw new Error("Expected an HTML response rejection")
        },
        (error) => JSON.stringify(error)
      )

      // Assert
      await expect(diagnostic).resolves.not.toContain("Private unexpected response body")
    })

    test("when a challenge body exceeds the preview boundary, retains only the bounded diagnostic", async () => {
      // Arrange
      httpClient.defaults.adapter = async (config) => ({
        config,
        data: "x".repeat(65_537),
        headers: new AxiosHeaders({
          "cf-mitigated": "challenge",
          "content-type": "text/html",
        }),
        status: 200,
        statusText: "OK",
      })

      // Act
      const request = httpClient.get("/api/place")

      // Assert
      await expect(request).rejects.toHaveProperty("cloudflareHtml", "x".repeat(65_536))
    })

    test("when an API write returns valid JSON, returns the successful result", async () => {
      // Arrange
      httpClient.defaults.adapter = async (config) => ({
        config,
        data: { place: { id: 123, primaryName: "New place" } },
        headers: new AxiosHeaders({ "content-type": "application/json" }),
        status: 201,
        statusText: "Created",
      })

      // Act
      const response = await httpClient.post("/api/place", { primaryName: "New place" })

      // Assert
      expect(response.data).toEqual({
        place: {
          id: 123,
          primaryName: "New place",
        },
      })
    })

    test("when deletion returns no content, preserves the successful empty response", async () => {
      // Arrange
      httpClient.defaults.adapter = async (config) => ({
        config,
        data: "",
        headers: new AxiosHeaders(),
        status: 204,
        statusText: "No Content",
      })

      // Act
      const response = await httpClient.delete("/api/place/123")

      // Assert
      expect(response).toMatchObject({
        status: 204,
        data: "",
      })
    })

    test("when a caller explicitly requests a text document, preserves its HTML content", async () => {
      // Arrange
      httpClient.defaults.adapter = async (config) => ({
        config,
        data: "<html>Requested document</html>",
        headers: new AxiosHeaders({ "content-type": "text/html" }),
        status: 200,
        statusText: "OK",
      })

      // Act
      const response = await httpClient.get("/api/place/123/report", { responseType: "text" })

      // Assert
      expect(response.data).toBe("<html>Requested document</html>")
    })
  })
})
