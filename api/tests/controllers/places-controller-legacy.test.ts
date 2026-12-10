import {
  createLegacyCommunity,
  createLegacyFirstNation,
  createLegacyFirstNationAssociation,
  createLegacyPlace,
  mockCurrentUser,
  request,
} from "@/support"

import { SiteAccesType } from "@/models/site-access-type-legacy"
import User from "@/models/user"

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

function placeIdsIn(body: { data: { id: number }[] }): number[] {
  return body.data.map(({ id }) => id).sort((a, b) => a - b)
}

const SEARCH_BODY = {
  query: {},
  sortBy: [],
  sortDesc: [],
  page: 1,
  itemsPerPage: 10,
}

describe("api/src/controllers/places-controller-legacy.ts", () => {
  describe(".getPlace", () => {
    test("when the user is an administrator, returns any place", async () => {
      // Arrange
      const placeId = await createLegacyPlace({ NTSMapSheet: "105D" })
      const user = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
      mockCurrentUser(user)

      // Act
      const response = await request().get(`/api/place/${placeId}`)

      // Assert
      expect(response.status).toEqual(200)
      expect(response.body).toEqual({
        data: expect.objectContaining({ id: placeId }),
        relationships: expect.any(Object),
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
      "when a site viewer has $accessType access covering the place, returns the place",
      async ({ siteAccess }) => {
        // Arrange
        const placeId = await createLegacyPlace({ NTSMapSheet: "105D" })
        const user = await createUserWithSiteAccess(User.Roles.SITE_VIEWER, [siteAccess])
        mockCurrentUser(user)

        // Act
        const response = await request().get(`/api/place/${placeId}`)

        // Assert
        expect(response.status).toEqual(200)
        expect(response.body.data).toEqual(expect.objectContaining({ id: placeId }))
      }
    )

    test("when a site editor has community access covering the place, returns the place", async () => {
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
      expect(response.body.data).toEqual(expect.objectContaining({ id: placeId }))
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
      expect(response.body.data).toEqual(expect.objectContaining({ id: placeId }))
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
      expect(response.body).toEqual({
        messages: [{ variant: "error", text: "You are not authorized to access this content." }],
      })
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
      expect(response.body.data).toEqual(expect.objectContaining({ id: placeId }))
    })

    test("when the place does not exist, responds with 404", async () => {
      // Arrange
      const user = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
      mockCurrentUser(user)

      // Act
      const response = await request().get("/api/place/999999")

      // Assert
      expect(response.status).toEqual(404)
    })
  })

  describe(".searchPlaces", () => {
    test("when the user is an administrator, returns every place", async () => {
      // Arrange
      const placeId1 = await createLegacyPlace({ NTSMapSheet: "105D" })
      const placeId2 = await createLegacyPlace({ NTSMapSheet: "115A" })
      const user = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
      mockCurrentUser(user)

      // Act
      const response = await request().post("/api/place/search").send(SEARCH_BODY)

      // Assert
      expect(response.status).toEqual(200)
      expect(placeIdsIn(response.body)).toEqual([placeId1, placeId2])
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
      const response = await request().post("/api/place/search").send(SEARCH_BODY)

      // Assert
      expect(response.status).toEqual(200)
      expect(placeIdsIn(response.body)).toEqual([placeId1, placeId2])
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
      const response = await request().post("/api/place/search").send(SEARCH_BODY)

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
      const response = await request().post("/api/place/search").send(SEARCH_BODY)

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
      const response = await request().post("/api/place/search").send(SEARCH_BODY)

      // Assert
      expect(response.status).toEqual(200)
      expect(response.body.data).toEqual([])
    })

    test("when a site viewer limited user has all sites access, returns no places", async () => {
      // Arrange
      await createLegacyPlace({ NTSMapSheet: "105D" })
      const user = await createUserWithSiteAccess(User.Roles.SITE_VIEWER_LIMITED, [
        { accessTypeId: SiteAccesType.ALL_SITES, accessText: "" },
      ])
      mockCurrentUser(user)

      // Act
      const response = await request().post("/api/place/search").send(SEARCH_BODY)

      // Assert
      expect(response.status).toEqual(200)
      expect(response.body.data).toEqual([])
    })

    test("when a map sheet access contains a quote, matches it literally instead of breaking the query", async () => {
      // Arrange
      const placeId = await createLegacyPlace({ NTSMapSheet: "105D'" })
      const user = await createUserWithSiteAccess(User.Roles.SITE_VIEWER, [
        { accessTypeId: SiteAccesType.MAP_SHEET, accessText: "105D'" },
      ])
      mockCurrentUser(user)

      // Act
      const response = await request().post("/api/place/search").send(SEARCH_BODY)

      // Assert
      expect(response.status).toEqual(200)
      expect(placeIdsIn(response.body)).toEqual([placeId])
    })

    test("when no one is signed in, responds with 401", async () => {
      // Act
      const response = await request().post("/api/place/search").send(SEARCH_BODY)

      // Assert
      expect(response.status).toEqual(401)
    })
  })
})
