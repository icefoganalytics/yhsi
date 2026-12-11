import { mockCurrentUser, request } from "@/support"

import dbLegacy from "@/db/db-client-legacy"
import { User } from "@/models"

import { userFactory } from "@/factories"

async function createPhotoWithoutCommunity(): Promise<void> {
  await dbLegacy("Photo").insert({
    FeatureName: "Old Mill",
    Caption: "The old mill",
    IsOtherRecord: false,
    MediaStorage: 4,
    Copyright: 1,
    OwnerId: 3,
    PhotoProjectId: 0,
    IsComplete: false,
    ThumbFile: Buffer.from("thumbnail"),
  })
}

describe("api/src/routes/photos-extra-router.ts", () => {
  describe("GET /api/photos", () => {
    test("when a photo has no community, lists it", async () => {
      // Arrange
      await createPhotoWithoutCommunity()
      const user = await userFactory.create({ roles: User.Roles.PHOTO_VIEWER })
      mockCurrentUser(user)

      // Act
      const response = await request().get("/api/photos").query({ page: 1, limit: 6 })

      // Assert
      expect(response.status).toEqual(200)
      expect(response.body).toEqual({
        count: 1,
        body: [
          expect.objectContaining({
            FeatureName: "Old Mill",
            CommunityName: null,
          }),
        ],
      })
    })

    test("when searching text and a photo has no community, lists it", async () => {
      // Arrange
      await createPhotoWithoutCommunity()
      const user = await userFactory.create({ roles: User.Roles.PHOTO_VIEWER })
      mockCurrentUser(user)

      // Act
      const response = await request()
        .get("/api/photos")
        .query({ page: 1, limit: 6, textToMatch: "Mill" })

      // Assert
      expect(response.status).toEqual(200)
      expect(response.body).toEqual({
        count: 1,
        body: [expect.objectContaining({ FeatureName: "Old Mill" })],
      })
    })
  })
})
