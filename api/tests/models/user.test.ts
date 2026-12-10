import { SiteAccesType } from "@/models/site-access-type-legacy"
import User from "@/models/user"

import { userFactory, userSiteAccessFactory } from "@/factories"

describe("api/src/models/user.ts", () => {
  describe("User", () => {
    describe("#roles", () => {
      test("when every role is a known user role, saves the user", async () => {
        // Act
        const user = await userFactory.create({
          roles: `${User.Roles.ADMINISTRATOR}, ${User.Roles.SITE_EDITOR}`,
        })

        // Assert
        expect(user.roleList).toEqual([User.Roles.ADMINISTRATOR, User.Roles.SITE_EDITOR])
      })

      test("when a role is not a known user role, rejects the user", async () => {
        // Act
        const createUser = userFactory.create({
          roles: `${User.Roles.ADMINISTRATOR}, Site Wizard`,
        })

        // Assert
        await expect(createUser).rejects.toThrow('Invalid role(s) "Site Wizard"')
      })

      test("when roles are empty, saves the user with no roles", async () => {
        // Act
        const user = await userFactory.create({ roles: "" })

        // Assert
        expect(user.roleList).toEqual([])
      })
    })

    describe("site access helpers", () => {
      test("when the user has map sheet, community, and first nation access, splits it by type", async () => {
        // Arrange
        const user = await userFactory.create()
        await userSiteAccessFactory.create({
          userId: user.id,
          accessTypeId: SiteAccesType.MAP_SHEET,
          accessText: "105D",
        })
        await userSiteAccessFactory.create({
          userId: user.id,
          accessTypeId: SiteAccesType.MAP_SHEET,
          accessText: "115A",
        })
        await userSiteAccessFactory.create({
          userId: user.id,
          accessTypeId: SiteAccesType.COMMUNITY,
          accessText: "7",
        })
        await userSiteAccessFactory.create({
          userId: user.id,
          accessTypeId: SiteAccesType.FIRST_NATION,
          accessText: "12",
        })

        // Act
        const userWithSiteAccesses = await User.withScope(["asCurrentUser"]).findByPk(user.id, {
          rejectOnEmpty: true,
        })

        // Assert
        expect({
          canAccessAllSites: userWithSiteAccesses.canAccessAllSites,
          permittedMapSheets: userWithSiteAccesses.permittedMapSheets,
          permittedCommunityIds: userWithSiteAccesses.permittedCommunityIds,
          permittedFirstNationIds: userWithSiteAccesses.permittedFirstNationIds,
        }).toEqual({
          canAccessAllSites: false,
          permittedMapSheets: ["105D", "115A"],
          permittedCommunityIds: [7],
          permittedFirstNationIds: [12],
        })
      })

      test("when the user has all sites access, can access all sites", async () => {
        // Arrange
        const user = await userFactory.create()
        await userSiteAccessFactory.create({
          userId: user.id,
          accessTypeId: SiteAccesType.ALL_SITES,
          accessText: "",
        })

        // Act
        const userWithSiteAccesses = await User.withScope(["asCurrentUser"]).findByPk(user.id, {
          rejectOnEmpty: true,
        })

        // Assert
        expect(userWithSiteAccesses.canAccessAllSites).toBe(true)
      })

      test("when site accesses were not preloaded, throws instead of reporting no access", async () => {
        // Arrange
        const user = await userFactory.create()
        const userWithoutSiteAccesses = await User.findByPk(user.id, { rejectOnEmpty: true })

        // Act & Assert
        expect(() => userWithoutSiteAccesses.canAccessAllSites).toThrow(
          "Expected user to have preloaded siteAccesses association"
        )
      })
    })
  })
})
