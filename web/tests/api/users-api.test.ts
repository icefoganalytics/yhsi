import httpClient from "@/api/http-client"

import usersApi from "@/api/users-api"

const httpGetMock = vi.mocked(httpClient.get)
const httpPutMock = vi.mocked(httpClient.put)

describe("web/src/api/users-api.ts", () => {
  describe("usersApi", () => {
    describe("list", () => {
      test("when listing users with a page size, requests the user list with that page size", async () => {
        // Act
        await usersApi.list({ perPage: 1000 })

        // Assert
        expect(httpGetMock).toHaveBeenCalledWith("/api/user", { params: { perPage: 1000 } })
      })
    })

    describe("get", () => {
      test("when getting a user, requests that user by id", async () => {
        // Act
        await usersApi.get(5)

        // Assert
        expect(httpGetMock).toHaveBeenCalledWith("/api/user/5")
      })
    })

    describe("update", () => {
      test("when updating a user, sends the permitted attributes to that user", async () => {
        // Arrange
        const attributes = {
          firstName: "Jane",
          lastName: "Doe",
          expireDate: null,
          status: "Active",
          roles: ["Site Editor"],
        }

        // Act
        await usersApi.update(5, attributes)

        // Assert
        expect(httpPutMock).toHaveBeenCalledWith("/api/user/5", attributes)
      })
    })
  })
})
