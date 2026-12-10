import httpClient from "@/api/http-client"

import placesApi from "@/api/places-api"

const httpGetMock = vi.mocked(httpClient.get)

describe("web/src/api/places-api.ts", () => {
  describe("placesApi", () => {
    describe("list", () => {
      test("when listing with filters, order, and paging, requests the place list with those query options", async () => {
        // Arrange
        const queryOptions = {
          filters: {
            search: "Dawson",
            includingCommunityIds: [1, 2],
          },
          order: [["primaryName", "ASC"] as [string, string]],
          page: 2,
          perPage: 20,
        }

        // Act
        await placesApi.list(queryOptions)

        // Assert
        expect(httpGetMock).toHaveBeenCalledWith("/api/place", { params: queryOptions })
      })

      test("when listing without options, requests the place list with empty query options", async () => {
        // Act
        await placesApi.list()

        // Assert
        expect(httpGetMock).toHaveBeenCalledWith("/api/place", { params: {} })
      })
    })

    describe("get", () => {
      test("when getting a place, requests that place by id", async () => {
        // Arrange
        const placeId = 123

        // Act
        await placesApi.get(placeId)

        // Assert
        expect(httpGetMock).toHaveBeenCalledWith("/api/place/123")
      })

      test("when the API returns a place, returns the place, relationships, and policy from the response body", async () => {
        // Arrange
        const responseBody = {
          place: { id: 123, primaryName: "Dawson City Museum" },
          relationships: { photos: { data: [] } },
          policy: { show: true, create: false, update: true, destroy: false },
        }
        httpGetMock.mockResolvedValue({ data: responseBody })

        // Act
        const result = await placesApi.get(123)

        // Assert
        expect(result).toEqual(responseBody)
      })
    })
  })
})
