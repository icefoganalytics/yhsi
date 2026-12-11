import {
  createLegacyCommunity,
  createLegacyFirstNation,
  createLegacyFirstNationAssociation,
  createLegacyPlace,
  mockCurrentUser,
  request,
} from "@/support"

import { SiteAccesType } from "@/models/site-access-type-legacy"
import { User } from "@/models"

import { userFactory, userSiteAccessFactory } from "@/factories"

async function createUserWithSiteAccess(
  roles: string,
  siteAccesses: { accessTypeId: number; accessText: string }[]
): Promise<User> {
  const user = await userFactory.create({ roles })
  for (const siteAccess of siteAccesses) {
    await userSiteAccessFactory.create({ userId: user.id, ...siteAccess })
  }

  return user
}

function placeIdsIn(body: { places: { id: number }[] }): number[] {
  return body.places.map(({ id }) => id).sort((a, b) => a - b)
}

describe("api/src/controllers/places-controller.ts", () => {
  describe("PlacesController", () => {
    describe(".index", () => {
      test("when the user is an administrator, returns every place and the total count", async () => {
        // Arrange
        const placeId1 = await createLegacyPlace({ NTSMapSheet: "105D" })
        const placeId2 = await createLegacyPlace({ NTSMapSheet: "115A" })
        const user = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        mockCurrentUser(user)

        // Act
        const response = await request().get("/api/place")

        // Assert
        expect(response.status).toEqual(200)
        expect(response.body).toEqual({
          places: expect.arrayContaining([
            expect.objectContaining({ id: placeId1 }),
            expect.objectContaining({ id: placeId2 }),
          ]),
          totalCount: 2,
        })
      })

      test("when a site viewer has access to two map sheets, returns the places on both", async () => {
        // Arrange
        const placeId1 = await createLegacyPlace({ NTSMapSheet: "105D" })
        const placeId2 = await createLegacyPlace({ NTSMapSheet: "115A" })
        await createLegacyPlace({ NTSMapSheet: "116B" })
        const user = await createUserWithSiteAccess(User.Roles.SITE_VIEWER, [
          { accessTypeId: SiteAccesType.MAP_SHEET, accessText: "105D" },
          { accessTypeId: SiteAccesType.MAP_SHEET, accessText: "115A" },
        ])
        mockCurrentUser(user)

        // Act
        const response = await request().get("/api/place")

        // Assert
        expect(response.status).toEqual(200)
        expect(placeIdsIn(response.body)).toEqual([placeId1, placeId2])
        expect(response.body.totalCount).toEqual(2)
      })

      test("when a site editor has map sheet, community, and first nation access, returns the places each covers", async () => {
        // Arrange
        const communityId = await createLegacyCommunity("Whitehorse")
        const otherCommunityId = await createLegacyCommunity("Dawson City")
        const firstNationId = await createLegacyFirstNation("Kwanlin Dün First Nation")
        const mapSheetPlaceId = await createLegacyPlace({
          NTSMapSheet: "105D",
          CommunityId: otherCommunityId,
        })
        const communityPlaceId = await createLegacyPlace({
          NTSMapSheet: "116B",
          CommunityId: communityId,
        })
        const firstNationPlaceId = await createLegacyPlace({
          NTSMapSheet: "116B",
          CommunityId: otherCommunityId,
        })
        await createLegacyFirstNationAssociation(firstNationPlaceId, firstNationId)
        await createLegacyPlace({ NTSMapSheet: "116B", CommunityId: otherCommunityId })
        const user = await createUserWithSiteAccess(User.Roles.SITE_EDITOR, [
          { accessTypeId: SiteAccesType.MAP_SHEET, accessText: "105D" },
          { accessTypeId: SiteAccesType.COMMUNITY, accessText: communityId.toString() },
          { accessTypeId: SiteAccesType.FIRST_NATION, accessText: firstNationId.toString() },
        ])
        mockCurrentUser(user)

        // Act
        const response = await request().get("/api/place")

        // Assert
        expect(response.status).toEqual(200)
        expect(placeIdsIn(response.body)).toEqual([
          mapSheetPlaceId,
          communityPlaceId,
          firstNationPlaceId,
        ])
      })

      test("when a site viewer has all sites access, returns every place", async () => {
        // Arrange
        const placeId1 = await createLegacyPlace({ NTSMapSheet: "105D" })
        const placeId2 = await createLegacyPlace({ NTSMapSheet: "115A" })
        const user = await createUserWithSiteAccess(User.Roles.SITE_VIEWER, [
          { accessTypeId: SiteAccesType.ALL_SITES, accessText: "" },
        ])
        mockCurrentUser(user)

        // Act
        const response = await request().get("/api/place")

        // Assert
        expect(response.status).toEqual(200)
        expect(placeIdsIn(response.body)).toEqual([placeId1, placeId2])
      })

      test("when a site viewer has no site access, returns no places", async () => {
        // Arrange
        await createLegacyPlace({ NTSMapSheet: "105D" })
        const user = await userFactory.create({ roles: User.Roles.SITE_VIEWER })
        mockCurrentUser(user)

        // Act
        const response = await request().get("/api/place")

        // Assert
        expect(response.status).toEqual(200)
        expect(response.body).toEqual({ places: [], totalCount: 0 })
      })

      test("when a site viewer limited user has all sites access, returns no places", async () => {
        // Arrange
        await createLegacyPlace({ NTSMapSheet: "105D" })
        const user = await createUserWithSiteAccess(User.Roles.SITE_VIEWER_LIMITED, [
          { accessTypeId: SiteAccesType.ALL_SITES, accessText: "" },
        ])
        mockCurrentUser(user)

        // Act
        const response = await request().get("/api/place")

        // Assert
        expect(response.status).toEqual(200)
        expect(response.body.places).toEqual([])
      })

      test("when a map sheet access contains a quote, matches it literally instead of breaking the query", async () => {
        // Arrange
        const placeId = await createLegacyPlace({ NTSMapSheet: "105D'" })
        const user = await createUserWithSiteAccess(User.Roles.SITE_VIEWER, [
          { accessTypeId: SiteAccesType.MAP_SHEET, accessText: "105D'" },
        ])
        mockCurrentUser(user)

        // Act
        const response = await request().get("/api/place")

        // Assert
        expect(response.status).toEqual(200)
        expect(placeIdsIn(response.body)).toEqual([placeId])
      })

      test("when filtered by search term, returns only matching places", async () => {
        // Arrange
        const placeId = await createLegacyPlace({ PrimaryName: "Klondike Hotel" })
        await createLegacyPlace({ PrimaryName: "Carcross Depot" })
        const user = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        mockCurrentUser(user)

        // Act
        const response = await request()
          .get("/api/place")
          .query({ filters: { search: "Klondike" } })

        // Assert
        expect(response.status).toEqual(200)
        expect(placeIdsIn(response.body)).toEqual([placeId])
      })

      test("when filtered by more than 20 map sheets, applies the whole list", async () => {
        // Arrange
        const mapSheets = Array.from({ length: 25 }, (_, index) => `105D-${index}`)
        const lastMapSheetPlaceId = await createLegacyPlace({ NTSMapSheet: "105D-24" })
        await createLegacyPlace({ NTSMapSheet: "116B" })
        const user = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        mockCurrentUser(user)

        // Act
        const response = await request()
          .get("/api/place")
          .query(
            mapSheets
              .map((mapSheet, index) => `filters[includingNtsMapSheets][${index}]=${mapSheet}`)
              .join("&")
          )

        // Assert
        expect(response.status).toEqual(200)
        expect(placeIdsIn(response.body)).toEqual([lastMapSheetPlaceId])
      })

      test("when filtered by excluded communities, returns only places outside them", async () => {
        // Arrange
        const whitehorseId = await createLegacyCommunity("Whitehorse")
        const dawsonCityId = await createLegacyCommunity("Dawson City")
        await createLegacyPlace({ CommunityId: whitehorseId })
        const dawsonCityPlaceId = await createLegacyPlace({ CommunityId: dawsonCityId })
        const user = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        mockCurrentUser(user)

        // Act
        const response = await request()
          .get("/api/place")
          .query(`filters[excludingCommunityIds][0]=${whitehorseId}`)

        // Assert
        expect(response.status).toEqual(200)
        expect(placeIdsIn(response.body)).toEqual([dawsonCityPlaceId])
      })

      test("when filtered by an empty excluded communities list, excludes no places", async () => {
        // Arrange
        const whitehorseId = await createLegacyCommunity("Whitehorse")
        const firstPlaceId = await createLegacyPlace({ CommunityId: whitehorseId })
        const secondPlaceId = await createLegacyPlace({ CommunityId: whitehorseId })
        const user = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        mockCurrentUser(user)

        // Act
        const response = await request().get("/api/place").query("filters[excludingCommunityIds][]")

        // Assert
        expect(response.status).toEqual(200)
        expect(placeIdsIn(response.body)).toEqual([firstPlaceId, secondPlaceId])
      })

      test("when ordered by primary name descending, returns places Z to A", async () => {
        // Arrange
        await createLegacyPlace({ PrimaryName: "Alpha" })
        await createLegacyPlace({ PrimaryName: "Charlie" })
        await createLegacyPlace({ PrimaryName: "Bravo" })
        const user = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        mockCurrentUser(user)

        // Act
        const response = await request()
          .get("/api/place")
          .query("order[0][0]=primaryName&order[0][1]=DESC")

        // Assert
        expect(response.status).toEqual(200)
        expect(
          response.body.places.map(({ primaryName }: { primaryName: string }) => primaryName)
        ).toEqual(["Charlie", "Bravo", "Alpha"])
      })

      test("when the order list is empty, returns the places instead of failing", async () => {
        // Arrange
        await createLegacyPlace({ PrimaryName: "Alpha" })
        await createLegacyPlace({ PrimaryName: "Bravo" })
        const user = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        mockCurrentUser(user)

        // Act
        const response = await request().get("/api/place").query("order[]&page=1&perPage=10")

        // Assert
        expect(response.status).toEqual(200)
        expect(response.body).toEqual({
          places: expect.arrayContaining([
            expect.objectContaining({ primaryName: "Alpha" }),
            expect.objectContaining({ primaryName: "Bravo" }),
          ]),
          totalCount: 2,
        })
      })

      test("when paginated, returns the requested page and the total count", async () => {
        // Arrange
        await createLegacyPlace({ PrimaryName: "Alpha" })
        await createLegacyPlace({ PrimaryName: "Bravo" })
        await createLegacyPlace({ PrimaryName: "Charlie" })
        const user = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        mockCurrentUser(user)

        // Act
        const response = await request().get("/api/place").query({ page: 2, perPage: 2 })

        // Assert
        expect(response.status).toEqual(200)
        expect(response.body).toEqual({
          places: [expect.objectContaining({ primaryName: "Charlie" })],
          totalCount: 3,
        })
      })

      test("when a filter is not supported, responds with 400", async () => {
        // Arrange
        const user = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        mockCurrentUser(user)

        // Act
        const response = await request()
          .get("/api/place")
          .query({ filters: { nameIsSecret: "x" } })

        // Assert
        expect(response.status).toEqual(400)
        expect(response.body).toEqual({
          message: expect.stringContaining('Query "nameIsSecret" with "x" is not supported'),
        })
      })

      test("when no one is signed in, responds with 401", async () => {
        // Act
        const response = await request().get("/api/place")

        // Assert
        expect(response.status).toEqual(401)
      })
    })

    describe(".show", () => {
      test("when the user is an administrator, returns the place with its relationships and a full policy", async () => {
        // Arrange
        const placeId = await createLegacyPlace({ NTSMapSheet: "105D" })
        const user = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        mockCurrentUser(user)

        // Act
        const response = await request().get(`/api/place/${placeId}`)

        // Assert
        expect(response.status).toEqual(200)
        expect(response.body).toEqual({
          place: expect.objectContaining({ id: placeId }),
          relationships: { photos: { data: [] } },
          policy: {
            show: true,
            create: true,
            update: true,
            destroy: true,
          },
        })
      })

      test.each([
        {
          accessType: "map sheet",
          siteAccess: { accessTypeId: SiteAccesType.MAP_SHEET, accessText: "105D" },
        },
        {
          accessType: "all sites",
          siteAccess: { accessTypeId: SiteAccesType.ALL_SITES, accessText: "" },
        },
      ])(
        "when a site viewer has $accessType access covering the place, returns the place with a read-only policy",
        async ({ siteAccess }) => {
          // Arrange
          const placeId = await createLegacyPlace({ NTSMapSheet: "105D" })
          const user = await createUserWithSiteAccess(User.Roles.SITE_VIEWER, [siteAccess])
          mockCurrentUser(user)

          // Act
          const response = await request().get(`/api/place/${placeId}`)

          // Assert
          expect(response.status).toEqual(200)
          expect(response.body).toEqual(
            expect.objectContaining({
              place: expect.objectContaining({ id: placeId }),
              policy: {
                show: true,
                create: false,
                update: false,
                destroy: false,
              },
            })
          )
        }
      )

      test("when a site editor has community access covering the place, returns a policy that allows editing but not deleting", async () => {
        // Arrange
        const communityId = await createLegacyCommunity("Whitehorse")
        const placeId = await createLegacyPlace({ CommunityId: communityId })
        const user = await createUserWithSiteAccess(User.Roles.SITE_EDITOR, [
          { accessTypeId: SiteAccesType.COMMUNITY, accessText: communityId.toString() },
        ])
        mockCurrentUser(user)

        // Act
        const response = await request().get(`/api/place/${placeId}`)

        // Assert
        expect(response.status).toEqual(200)
        expect(response.body.policy).toEqual({
          show: true,
          create: true,
          update: true,
          destroy: false,
        })
      })

      test("when a site admin has first nation access covering the place, returns the place", async () => {
        // Arrange
        const firstNationId = await createLegacyFirstNation("Kwanlin Dün First Nation")
        const placeId = await createLegacyPlace()
        await createLegacyFirstNationAssociation(placeId, firstNationId)
        const user = await createUserWithSiteAccess(User.Roles.SITE_ADMIN, [
          { accessTypeId: SiteAccesType.FIRST_NATION, accessText: firstNationId.toString() },
        ])
        mockCurrentUser(user)

        // Act
        const response = await request().get(`/api/place/${placeId}`)

        // Assert
        expect(response.status).toEqual(200)
        expect(response.body.place).toEqual(expect.objectContaining({ id: placeId }))
        expect(response.body.policy).toEqual(expect.objectContaining({ destroy: true }))
      })

      test("when a site viewer's site access doesn't cover the place, responds with 403", async () => {
        // Arrange
        const communityId = await createLegacyCommunity("Whitehorse")
        const firstNationId = await createLegacyFirstNation("Kwanlin Dün First Nation")
        const placeId = await createLegacyPlace({ NTSMapSheet: "105D" })
        const user = await createUserWithSiteAccess(User.Roles.SITE_VIEWER, [
          { accessTypeId: SiteAccesType.MAP_SHEET, accessText: "115A" },
          { accessTypeId: SiteAccesType.COMMUNITY, accessText: communityId.toString() },
          { accessTypeId: SiteAccesType.FIRST_NATION, accessText: firstNationId.toString() },
        ])
        mockCurrentUser(user)

        // Act
        const response = await request().get(`/api/place/${placeId}`)

        // Assert
        expect(response.status).toEqual(403)
        expect(response.body).toEqual({ message: "You are not authorized to view this place" })
      })

      test("when a site viewer limited user has map sheet access covering the place, responds with 403", async () => {
        // Arrange
        const placeId = await createLegacyPlace({ NTSMapSheet: "105D" })
        const user = await createUserWithSiteAccess(User.Roles.SITE_VIEWER_LIMITED, [
          { accessTypeId: SiteAccesType.MAP_SHEET, accessText: "105D" },
        ])
        mockCurrentUser(user)

        // Act
        const response = await request().get(`/api/place/${placeId}`)

        // Assert
        expect(response.status).toEqual(403)
      })

      test("when a site viewer limited user has all sites access, returns the place", async () => {
        // Arrange
        const placeId = await createLegacyPlace({ NTSMapSheet: "105D" })
        const user = await createUserWithSiteAccess(User.Roles.SITE_VIEWER_LIMITED, [
          { accessTypeId: SiteAccesType.ALL_SITES, accessText: "" },
        ])
        mockCurrentUser(user)

        // Act
        const response = await request().get(`/api/place/${placeId}`)

        // Assert
        expect(response.status).toEqual(200)
        expect(response.body.place).toEqual(expect.objectContaining({ id: placeId }))
      })

      test("when the place does not exist, responds with 404", async () => {
        // Arrange
        const user = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        mockCurrentUser(user)

        // Act
        const response = await request().get("/api/place/999999")

        // Assert
        expect(response.status).toEqual(404)
        expect(response.body).toEqual({ message: "Place not found" })
      })
    })
  })
})
