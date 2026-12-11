import { mockCurrentUser, request } from "@/support"

import sharp from "sharp"

import { User } from "@/models"

import { userFactory } from "@/factories"

async function buildImage(): Promise<Buffer> {
  return sharp({
    create: { width: 2, height: 2, channels: 3, background: { r: 0, g: 0, b: 0 } },
  })
    .png()
    .toBuffer()
}

describe("api/src/routes/photo-router.ts", () => {
  describe("POST /api/photo", () => {
    test("when only the photo widget's required fields are sent, creates the photo without a community, original media, or program", async () => {
      // Arrange
      const user = await userFactory.create({ roles: User.Roles.PHOTO_EDITOR })
      mockCurrentUser(user)
      const image = await buildImage()

      // Act
      const response = await request()
        .post("/api/photo")
        .field("FeatureName", "Old Mill")
        .field("ownerId", "3")
        .field("copyright", "1")
        .field("Caption", "The old mill")
        .field("isOtherRecord", "0")
        .field("mediaStorage", "4")
        .field("photoProjectId", "0")
        .field("isComplete", "0")
        .field("isSiteDefault", "false")
        .field("isPrivate", "0")
        .attach("file", image, "old-mill.png")

      // Assert
      expect(response.status).toEqual(200)
      expect(response.body.data).toEqual([
        expect.objectContaining({
          featureName: "Old Mill",
          ownerId: 3,
          copyright: 1,
          caption: "The old mill",
          originalFileName: "old-mill.png",
          communityId: null,
          originalMediaId: null,
          program: null,
        }),
      ])
    })

    test("when the owner is missing, responds with 400", async () => {
      // Arrange
      const user = await userFactory.create({ roles: User.Roles.PHOTO_EDITOR })
      mockCurrentUser(user)
      const image = await buildImage()

      // Act
      const response = await request()
        .post("/api/photo")
        .field("FeatureName", "Old Mill")
        .field("copyright", "1")
        .field("Caption", "The old mill")
        .field("isOtherRecord", "0")
        .field("mediaStorage", "4")
        .field("photoProjectId", "0")
        .field("isComplete", "0")
        .field("isSiteDefault", "false")
        .field("isPrivate", "0")
        .attach("file", image, "old-mill.png")

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual({
        errors: [expect.objectContaining({ param: "ownerId", msg: "Invalid value" })],
      })
    })
  })
})
