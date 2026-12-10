import { createLegacyPlace, mockCurrentUser, request } from "@/support"

import dbLegacy from "@/db/db-client-legacy"
import { SiteAccesType } from "@/models/site-access-type-legacy"
import User from "@/models/user"

import { userFactory, userSiteAccessFactory } from "@/factories"

async function loadPlace(placeId: number): Promise<{ YHSIId: string; deleted_at: Date | null }> {
  return dbLegacy("Place").where({ Id: placeId }).first("YHSIId", "deleted_at")
}

describe("api/src/routes/place-router.ts", () => {
  describe("PATCH /api/place/:id", () => {
    test("when an administrator changes the YHSI id, saves it", async () => {
      // Arrange
      const placeId = await createLegacyPlace({ YHSIId: "105D/001", NTSMapSheet: "105D" })
      const user = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
      mockCurrentUser(user)

      // Act
      const response = await request()
        .patch(`/api/place/${placeId}`)
        .send({ yHSIId: "105D/999", primaryName: "Renamed" })

      // Assert
      expect(response.status).toEqual(200)
      expect(await loadPlace(placeId)).toEqual(expect.objectContaining({ YHSIId: "105D/999" }))
    })

    test("when a site admin with access changes the YHSI id, keeps the old YHSI id", async () => {
      // Arrange
      const placeId = await createLegacyPlace({ YHSIId: "105D/001", NTSMapSheet: "105D" })
      const user = await userFactory.create({ roles: User.Roles.SITE_ADMIN })
      await userSiteAccessFactory.create({
        userId: user.id,
        accessTypeId: SiteAccesType.MAP_SHEET,
        accessText: "105D",
      })
      mockCurrentUser(user)

      // Act
      const response = await request()
        .patch(`/api/place/${placeId}`)
        .send({ yHSIId: "105D/999", primaryName: "Renamed" })

      // Assert
      expect(response.status).toEqual(200)
      expect(response.body.data).toEqual(
        expect.objectContaining({ primaryName: "Renamed", yHSIId: "105D/001" })
      )
    })

    test("when a site admin's site access doesn't cover the place, responds with 403", async () => {
      // Arrange
      const placeId = await createLegacyPlace({ YHSIId: "105D/001", NTSMapSheet: "105D" })
      const user = await userFactory.create({ roles: User.Roles.SITE_ADMIN })
      await userSiteAccessFactory.create({
        userId: user.id,
        accessTypeId: SiteAccesType.MAP_SHEET,
        accessText: "115A",
      })
      mockCurrentUser(user)

      // Act
      const response = await request()
        .patch(`/api/place/${placeId}`)
        .send({ primaryName: "Renamed" })

      // Assert
      expect(response.status).toEqual(403)
      expect(response.body).toEqual({
        messages: [{ variant: "error", text: "You are not authorized to modify this site." }],
      })
    })
  })

  describe("DELETE /api/place/:id", () => {
    test("when a site admin's site access covers the place, deletes it", async () => {
      // Arrange
      const placeId = await createLegacyPlace({ NTSMapSheet: "105D" })
      const user = await userFactory.create({ roles: User.Roles.SITE_ADMIN })
      await userSiteAccessFactory.create({
        userId: user.id,
        accessTypeId: SiteAccesType.MAP_SHEET,
        accessText: "105D",
      })
      mockCurrentUser(user)

      // Act
      const response = await request().delete(`/api/place/${placeId}`)

      // Assert
      expect(response.status).toEqual(204)
      expect(await loadPlace(placeId)).toEqual(
        expect.objectContaining({ deleted_at: expect.any(Date) })
      )
    })

    test("when a site admin's site access doesn't cover the place, responds with 403 and keeps it", async () => {
      // Arrange
      const placeId = await createLegacyPlace({ NTSMapSheet: "105D" })
      const user = await userFactory.create({ roles: User.Roles.SITE_ADMIN })
      mockCurrentUser(user)

      // Act
      const response = await request().delete(`/api/place/${placeId}`)

      // Assert
      expect(response.status).toEqual(403)
      expect(await loadPlace(placeId)).toEqual(expect.objectContaining({ deleted_at: null }))
    })
  })
})
