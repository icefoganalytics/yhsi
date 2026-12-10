import httpClient from "@/api/http-client"

import currentUserApi from "@/api/current-user-api"

const httpGetMock = vi.mocked(httpClient.get)

describe("web/src/api/current-user-api.ts", () => {
  describe("currentUserApi", () => {
    describe("get", () => {
      test("when getting the current user, requests the current user endpoint", async () => {
        // Act
        await currentUserApi.get()

        // Assert
        expect(httpGetMock).toHaveBeenCalledWith("/api/current-user")
      })

      test("when the API returns the signed-in user, returns the user and policy from the response body", async () => {
        // Arrange
        const responseBody = {
          user: {
            id: 1,
            email: "jane.doe@example.com",
            firstName: "Jane",
            lastName: "Doe",
            displayName: "Jane Doe",
            status: "Active",
            createDate: "2026-01-01",
            expireDate: null,
            lastLoginDate: null,
            roles: ["Site Viewer"],
            siteAccesses: [],
          },
          policy: { show: true, create: false, update: false, destroy: false },
        }
        httpGetMock.mockResolvedValue({ data: responseBody })

        // Act
        const result = await currentUserApi.get()

        // Assert
        expect(result).toEqual(responseBody)
      })
    })
  })
})
