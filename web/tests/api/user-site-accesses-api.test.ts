import httpClient from "@/api/http-client"

import userSiteAccessesApi, { SiteAccessTypes } from "@/api/user-site-accesses-api"

const httpPostMock = vi.mocked(httpClient.post)
const httpPutMock = vi.mocked(httpClient.put)
const httpDeleteMock = vi.mocked(httpClient.delete)

describe("web/src/api/user-site-accesses-api.ts", () => {
  describe("userSiteAccessesApi", () => {
    describe("create", () => {
      test("when granting a user site access, posts the access to that user's access list", async () => {
        // Arrange
        const attributes = {
          accessTypeId: SiteAccessTypes.COMMUNITY,
          accessText: 12,
        }

        // Act
        await userSiteAccessesApi.create(5, attributes)

        // Assert
        expect(httpPostMock).toHaveBeenCalledWith("/api/user/5/access", attributes)
      })
    })

    describe("update", () => {
      test("when changing a user site access, puts the access to that access record", async () => {
        // Arrange
        const attributes = {
          accessTypeId: SiteAccessTypes.MAP_SHEET,
          accessText: "105D",
        }

        // Act
        await userSiteAccessesApi.update(5, 9, attributes)

        // Assert
        expect(httpPutMock).toHaveBeenCalledWith("/api/user/5/access/9", attributes)
      })
    })

    describe("delete", () => {
      test("when removing a user site access, deletes that access record", async () => {
        // Act
        await userSiteAccessesApi.delete(5, 9)

        // Assert
        expect(httpDeleteMock).toHaveBeenCalledWith("/api/user/5/access/9")
      })
    })
  })
})
