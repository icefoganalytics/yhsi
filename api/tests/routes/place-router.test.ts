import { createLegacyPlace, mockCurrentUser, request } from "@/support"

import dbLegacy from "@/db/db-client-legacy"
import { SiteAccesType } from "@/models/site-access-type-legacy"
import { User } from "@/models"

import { userFactory, userSiteAccessFactory } from "@/factories"

async function loadPlace(placeId: number): Promise<{ YHSIId: string; deleted_at: Date | null }> {
  return dbLegacy("Place").where({ Id: placeId }).first("YHSIId", "deleted_at")
}

describe("api/src/routes/place-router.ts", () => {
  describe("POST /api/place", () => {
    const mandatoryAttributes = {
      primaryName: "New Site",
      nTSMapSheet: "105D",
      siteStatus: 1,
      recordStatus: 2,
      latitude: "60.7",
      longitude: "-135.05",
      isPubliclyAccessible: false,
      showInRegister: false,
    }

    test("when a site editor sends only the mandatory fields, creates the site", async () => {
      // Arrange
      const user = await userFactory.create({ roles: User.Roles.SITE_EDITOR })
      mockCurrentUser(user)

      // Act
      const response = await request()
        .post("/api/place")
        .send({
          ...mandatoryAttributes,
          jurisdiction: null,
          statuteId: null,
          statute2Id: null,
          ownerConsent: null,
          category: null,
          communityId: null,
          floorCondition: null,
          wallCondition: null,
          doorCondition: null,
          roofCondition: null,
          coordinateDetermination: null,
        })

      // Assert
      expect(response.status).toEqual(200)
      expect(
        await dbLegacy("Place")
          .where({ PrimaryName: "New Site" })
          .first(
            "YHSIId",
            "NTSMapSheet",
            "SiteStatus",
            "RecordStatus",
            "Latitude",
            "Longitude",
            "Jurisdiction",
            "StatuteId",
            "Statute2Id",
            "OwnerConsent",
            "Category",
            "CommunityId",
            "FloorCondition",
            "WallCondition",
            "DoorCondition",
            "RoofCondition",
            "CoordinateDetermination"
          )
      ).toEqual({
        YHSIId: "105D/001",
        NTSMapSheet: "105D",
        SiteStatus: 1,
        RecordStatus: 2,
        Latitude: "60.7",
        Longitude: "-135.05",
        Jurisdiction: null,
        StatuteId: null,
        Statute2Id: null,
        OwnerConsent: null,
        Category: null,
        CommunityId: null,
        FloorCondition: null,
        WallCondition: null,
        DoorCondition: null,
        RoofCondition: null,
        CoordinateDetermination: null,
      })
    })

    test("when a mandatory field is missing, responds with 400 and creates nothing", async () => {
      // Arrange
      const user = await userFactory.create({ roles: User.Roles.SITE_EDITOR })
      mockCurrentUser(user)

      // Act
      const response = await request()
        .post("/api/place")
        .send({ ...mandatoryAttributes, nTSMapSheet: null, recordStatus: null, latitude: null })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual({
        errors: expect.arrayContaining([
          expect.objectContaining({ param: "nTSMapSheet" }),
          expect.objectContaining({ param: "recordStatus" }),
          expect.objectContaining({ param: "latitude", msg: "Latitude is required" }),
        ]),
      })
      expect(await dbLegacy("Place").count("*", { as: "count" })).toEqual([{ count: 0 }])
    })
  })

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

    test("when the form sends back unset optional fields as null, saves the other changes", async () => {
      // Arrange
      const placeId = await createLegacyPlace({ Jurisdiction: null, CommunityId: null })
      const user = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
      mockCurrentUser(user)

      // Act
      const response = await request()
        .patch(`/api/place/${placeId}`)
        .send({ primaryName: "Renamed", jurisdiction: null, communityId: null })

      // Assert
      expect(response.status).toEqual(200)
      expect(
        await dbLegacy("Place")
          .where({ Id: placeId })
          .first("PrimaryName", "Jurisdiction", "CommunityId")
      ).toEqual({ PrimaryName: "Renamed", Jurisdiction: null, CommunityId: null })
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
