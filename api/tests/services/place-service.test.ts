import {
  createLegacyCommunity,
  createLegacyFirstNation,
  createLegacyFirstNationAssociation,
  createLegacyPlace,
} from "@/support"

import { DB_CONFIG } from "@/config"
import { SiteAccesType } from "@/models/site-access-type-legacy"
import User from "@/models/user"
import { PlaceService, UserService } from "@/services"

import { userFactory, userSiteAccessFactory } from "@/factories"

async function createUserWithSiteAccess(
  roles: string | null,
  siteAccesses: { accessTypeId: number; accessText: string }[]
) {
  const user = await userFactory.create({ roles })
  for (const siteAccess of siteAccesses) {
    await userSiteAccessFactory.create({ userId: user.id, ...siteAccess })
  }

  return new UserService(DB_CONFIG).getByEmail(user.email)
}

async function createPlaceWithYHSIId(
  YHSIId: string,
  attributes: Parameters<typeof createLegacyPlace>[0] = {}
) {
  const placeId = await createLegacyPlace({ YHSIId, ...attributes })
  return placeId
}

function yHSIIdsIn(rows: { yHSIId: string }[]): string[] {
  return rows.map(({ yHSIId }) => yHSIId).sort()
}

describe("api/src/services/place-service.ts", () => {
  describe("PlaceService", () => {
    describe("#getIdsForUser", () => {
      test("when there is no user, returns no places", async () => {
        // Arrange
        await createPlaceWithYHSIId("YH0001")

        // Act
        const rows = await new PlaceService().getIdsForUser(undefined)

        // Assert
        expect(rows).toEqual([])
      })

      test("when the user is an administrator, returns every place", async () => {
        // Arrange
        await createPlaceWithYHSIId("YH0001", { NTSMapSheet: "105D" })
        await createPlaceWithYHSIId("YH0002", { NTSMapSheet: "115A" })
        const user = await createUserWithSiteAccess(User.Roles.ADMINISTRATOR, [])

        // Act
        const rows = await new PlaceService().getIdsForUser(user)

        // Assert
        expect(yHSIIdsIn(rows)).toEqual(["YH0001", "YH0002"])
      })

      test("when the user's roles include no site role, returns no places", async () => {
        // Arrange
        await createPlaceWithYHSIId("YH0001", { NTSMapSheet: "105D" })
        const user = await createUserWithSiteAccess(User.Roles.PHOTO_VIEWER, [
          { accessTypeId: SiteAccesType.ALL_SITES, accessText: "" },
        ])

        // Act
        const rows = await new PlaceService().getIdsForUser(user)

        // Assert
        expect(rows).toEqual([])
      })

      test("when a site viewer has map sheet, community, and first nation access, returns the places each covers", async () => {
        // Arrange
        const communityId = await createLegacyCommunity("Whitehorse")
        const otherCommunityId = await createLegacyCommunity("Dawson City")
        const firstNationId = await createLegacyFirstNation("Kwanlin Dün First Nation")
        await createPlaceWithYHSIId("YH0001", {
          NTSMapSheet: "105D",
          CommunityId: otherCommunityId,
        })
        await createPlaceWithYHSIId("YH0002", {
          NTSMapSheet: "115A",
          CommunityId: otherCommunityId,
        })
        await createPlaceWithYHSIId("YH0003", {
          NTSMapSheet: "116B",
          CommunityId: communityId,
        })
        const firstNationPlaceId = await createPlaceWithYHSIId("YH0004", {
          NTSMapSheet: "116B",
          CommunityId: otherCommunityId,
        })
        await createLegacyFirstNationAssociation(firstNationPlaceId, firstNationId)
        await createPlaceWithYHSIId("YH0005", {
          NTSMapSheet: "116B",
          CommunityId: otherCommunityId,
        })
        const user = await createUserWithSiteAccess(User.Roles.SITE_VIEWER, [
          { accessTypeId: SiteAccesType.MAP_SHEET, accessText: "105D" },
          { accessTypeId: SiteAccesType.MAP_SHEET, accessText: "115A" },
          { accessTypeId: SiteAccesType.COMMUNITY, accessText: communityId.toString() },
          { accessTypeId: SiteAccesType.FIRST_NATION, accessText: firstNationId.toString() },
        ])

        // Act
        const rows = await new PlaceService().getIdsForUser(user)

        // Assert
        expect(yHSIIdsIn(rows)).toEqual(["YH0001", "YH0002", "YH0003", "YH0004"])
      })

      test("when a site viewer has first nation access to a place with several first nations, returns the place once", async () => {
        // Arrange
        const firstNationId = await createLegacyFirstNation("Kwanlin Dün First Nation")
        const otherFirstNationId = await createLegacyFirstNation("Ta'an Kwäch'än Council")
        const placeId = await createPlaceWithYHSIId("YH0001")
        await createLegacyFirstNationAssociation(placeId, firstNationId)
        await createLegacyFirstNationAssociation(placeId, otherFirstNationId)
        const user = await createUserWithSiteAccess(User.Roles.SITE_VIEWER, [
          { accessTypeId: SiteAccesType.FIRST_NATION, accessText: firstNationId.toString() },
          { accessTypeId: SiteAccesType.FIRST_NATION, accessText: otherFirstNationId.toString() },
        ])

        // Act
        const rows = await new PlaceService().getIdsForUser(user)

        // Assert
        expect(yHSIIdsIn(rows)).toEqual(["YH0001"])
      })

      test("when a site viewer limited user has map sheet access, returns the places on it", async () => {
        // Arrange
        await createPlaceWithYHSIId("YH0001", { NTSMapSheet: "105D" })
        await createPlaceWithYHSIId("YH0002", { NTSMapSheet: "115A" })
        const user = await createUserWithSiteAccess(User.Roles.SITE_VIEWER_LIMITED, [
          { accessTypeId: SiteAccesType.MAP_SHEET, accessText: "105D" },
        ])

        // Act
        const rows = await new PlaceService().getIdsForUser(user)

        // Assert
        expect(yHSIIdsIn(rows)).toEqual(["YH0001"])
      })

      test("when a site viewer has all sites access, returns every place", async () => {
        // Arrange
        await createPlaceWithYHSIId("YH0001", { NTSMapSheet: "105D" })
        await createPlaceWithYHSIId("YH0002", { NTSMapSheet: "115A" })
        const user = await createUserWithSiteAccess(User.Roles.SITE_VIEWER, [
          { accessTypeId: SiteAccesType.ALL_SITES, accessText: "" },
        ])

        // Act
        const rows = await new PlaceService().getIdsForUser(user)

        // Assert
        expect(yHSIIdsIn(rows)).toEqual(["YH0001", "YH0002"])
      })

      test("when a site viewer has no site access, returns no places", async () => {
        // Arrange
        await createPlaceWithYHSIId("YH0001", { NTSMapSheet: "105D" })
        const user = await createUserWithSiteAccess(User.Roles.SITE_VIEWER, [])

        // Act
        const rows = await new PlaceService().getIdsForUser(user)

        // Assert
        expect(rows).toEqual([])
      })

      test("when the user has no roles but has site access, returns the places it covers", async () => {
        // Arrange
        await createPlaceWithYHSIId("YH0001", { NTSMapSheet: "105D" })
        await createPlaceWithYHSIId("YH0002", { NTSMapSheet: "115A" })
        const user = await createUserWithSiteAccess(null, [
          { accessTypeId: SiteAccesType.MAP_SHEET, accessText: "105D" },
        ])

        // Act
        const rows = await new PlaceService().getIdsForUser(user)

        // Assert
        expect(yHSIIdsIn(rows)).toEqual(["YH0001"])
      })

      test("when a map sheet access contains a quote, matches it literally instead of breaking the query", async () => {
        // Arrange
        await createPlaceWithYHSIId("YH0001", { NTSMapSheet: "105D'" })
        const user = await createUserWithSiteAccess(User.Roles.SITE_VIEWER, [
          { accessTypeId: SiteAccesType.MAP_SHEET, accessText: "105D'" },
        ])

        // Act
        const rows = await new PlaceService().getIdsForUser(user)

        // Assert
        expect(yHSIIdsIn(rows)).toEqual(["YH0001"])
      })
    })
  })
})
