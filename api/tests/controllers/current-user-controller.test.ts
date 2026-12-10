import { mockCurrentUser, request } from "@/support"

import dbLegacy from "@/db/db-client-legacy"
import { SiteAccesType } from "@/models/site-access-type-legacy"
import { UserRoles } from "@/models/user-roles-legacy"

import { userFactory, userSiteAccessFactory } from "@/factories"

describe("api/controllers/current-user-controller.ts", () => {
  describe("CurrentUserController", () => {
    describe(".show", () => {
      test("when a signed-in user has site access, returns the user with named site access and a read-only policy", async () => {
        // Arrange
        const user = await userFactory.create({
          firstName: "Ada",
          lastName: "Lovelace",
          roles: `${UserRoles.SITE_EDITOR}, ${UserRoles.PHOTO_VIEWER}`,
        })
        const [{ Id: communityId }] = await dbLegacy("Community")
          .insert({ Name: "Whitehorse" })
          .returning("Id")
        const [{ Id: firstNationId }] = await dbLegacy("FirstNation")
          .insert({ Description: "Kwanlin Dün First Nation" })
          .returning("Id")
        const allSitesAccess = await userSiteAccessFactory.create({
          userId: user.id,
          accessTypeId: SiteAccesType.ALL_SITES,
          accessText: "",
        })
        const firstNationAccess = await userSiteAccessFactory.create({
          userId: user.id,
          accessTypeId: SiteAccesType.FIRST_NATION,
          accessText: firstNationId.toString(),
        })
        const communityAccess = await userSiteAccessFactory.create({
          userId: user.id,
          accessTypeId: SiteAccesType.COMMUNITY,
          accessText: communityId.toString(),
        })
        const mapSheetAccess = await userSiteAccessFactory.create({
          userId: user.id,
          accessTypeId: SiteAccesType.MAP_SHEET,
          accessText: "105D",
        })
        mockCurrentUser(user)

        // Act
        const response = await request().get("/api/current-user")

        // Assert
        expect(response.status).toEqual(200)
        expect(response.body).toEqual({
          user: {
            id: user.id,
            email: user.email,
            firstName: "Ada",
            lastName: "Lovelace",
            displayName: "Ada Lovelace",
            status: "Active",
            createDate: expect.any(String),
            expireDate: null,
            lastLoginDate: null,
            roles: [UserRoles.SITE_EDITOR, UserRoles.PHOTO_VIEWER],
            siteAccesses: [
              {
                id: mapSheetAccess.id,
                accessTypeId: SiteAccesType.MAP_SHEET,
                accessText: "105D",
                accessTypeName: "Map sheet number",
                accessTextName: "105D",
              },
              {
                id: communityAccess.id,
                accessTypeId: SiteAccesType.COMMUNITY,
                accessText: communityId.toString(),
                accessTypeName: "Community",
                accessTextName: "Whitehorse",
              },
              {
                id: firstNationAccess.id,
                accessTypeId: SiteAccesType.FIRST_NATION,
                accessText: firstNationId.toString(),
                accessTypeName: "First Nation",
                accessTextName: "Kwanlin Dün First Nation",
              },
              {
                id: allSitesAccess.id,
                accessTypeId: SiteAccesType.ALL_SITES,
                accessText: "",
                accessTypeName: "All Sites",
                accessTextName: "",
              },
            ],
          },
          policy: {
            show: true,
            create: false,
            update: false,
            destroy: false,
          },
        })
      })

      test("when the signed-in user is an administrator, returns a policy that allows managing users", async () => {
        // Arrange
        const user = await userFactory.create({ roles: UserRoles.ADMINISTRATOR })
        mockCurrentUser(user)

        // Act
        const response = await request().get("/api/current-user")

        // Assert
        expect(response.status).toEqual(200)
        expect(response.body).toEqual({
          user: expect.objectContaining({
            id: user.id,
            roles: [UserRoles.ADMINISTRATOR],
          }),
          policy: {
            show: true,
            create: true,
            update: true,
            destroy: true,
          },
        })
      })

      test("when the signed-in user is still pending approval, returns their user", async () => {
        // Arrange
        const user = await userFactory.create({ status: "Pending" })
        mockCurrentUser(user)

        // Act
        const response = await request().get("/api/current-user")

        // Assert
        expect(response.status).toEqual(200)
        expect(response.body).toEqual({
          user: expect.objectContaining({
            id: user.id,
            status: "Pending",
            roles: [],
            siteAccesses: [],
          }),
          policy: expect.objectContaining({
            show: true,
          }),
        })
      })

      test("when no one is signed in, responds with 401", async () => {
        // Act
        const response = await request().get("/api/current-user")

        // Assert
        expect(response.status).toEqual(401)
        expect(response.text).toEqual("Not authenticated")
      })
    })
  })
})
