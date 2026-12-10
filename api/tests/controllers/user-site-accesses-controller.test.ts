import { mockCurrentUser, request } from "@/support"

import { SiteAccesType } from "@/models/site-access-type-legacy"
import { User, UserSiteAccess } from "@/models"

import { userFactory, userSiteAccessFactory } from "@/factories"

describe("api/src/controllers/user-site-accesses-controller.ts", () => {
  describe("UserSiteAccessesController", () => {
    describe(".create", () => {
      test("when the user is an administrator, grants the site access to the user in the path", async () => {
        // Arrange
        const administrator = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        const user = await userFactory.create()
        mockCurrentUser(administrator)

        // Act
        const response = await request()
          .post(`/api/user/${user.id}/access`)
          .send({ accessTypeId: SiteAccesType.COMMUNITY, accessText: 7, userId: administrator.id })

        // Assert
        expect(response.status).toEqual(201)
        expect(response.body).toEqual({
          userSiteAccess: {
            id: expect.any(Number),
            userId: user.id,
            accessTypeId: SiteAccesType.COMMUNITY,
            accessText: "7",
          },
        })
        expect(await UserSiteAccess.findAll({ where: { userId: user.id } })).toHaveLength(1)
      })

      test("when the access type is unknown, responds with 422", async () => {
        // Arrange
        const administrator = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        const user = await userFactory.create()
        mockCurrentUser(administrator)

        // Act
        const response = await request()
          .post(`/api/user/${user.id}/access`)
          .send({ accessTypeId: 99, accessText: "105D" })

        // Assert
        expect(response.status).toEqual(422)
        expect(await UserSiteAccess.count()).toEqual(0)
      })

      test("when a map sheet access has no map sheet, responds with 422", async () => {
        // Arrange
        const administrator = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        const user = await userFactory.create()
        mockCurrentUser(administrator)

        // Act
        const response = await request()
          .post(`/api/user/${user.id}/access`)
          .send({ accessTypeId: SiteAccesType.MAP_SHEET })

        // Assert
        expect(response.status).toEqual(422)
        expect(response.body).toEqual({
          message: expect.stringContaining(
            "Access text is required unless the access type is all sites"
          ),
        })
        expect(await UserSiteAccess.count()).toEqual(0)
      })

      test("when the access is for all sites, saves it with blank access text", async () => {
        // Arrange
        const administrator = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        const user = await userFactory.create()
        mockCurrentUser(administrator)

        // Act
        const response = await request()
          .post(`/api/user/${user.id}/access`)
          .send({ accessTypeId: SiteAccesType.ALL_SITES, accessText: "" })

        // Assert
        expect(response.status).toEqual(201)
        expect(response.body.userSiteAccess).toEqual(
          expect.objectContaining({ accessTypeId: SiteAccesType.ALL_SITES, accessText: "" })
        )
      })

      test("when the user is not an administrator, responds with 403", async () => {
        // Arrange
        const siteAdmin = await userFactory.create({ roles: User.Roles.SITE_ADMIN })
        mockCurrentUser(siteAdmin)

        // Act
        const response = await request()
          .post(`/api/user/${siteAdmin.id}/access`)
          .send({ accessTypeId: SiteAccesType.ALL_SITES, accessText: "" })

        // Assert
        expect(response.status).toEqual(403)
        expect(await UserSiteAccess.count()).toEqual(0)
      })
    })

    describe(".update", () => {
      test("when the user is an administrator, changes the site access", async () => {
        // Arrange
        const administrator = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        const user = await userFactory.create()
        const siteAccess = await userSiteAccessFactory.create({
          userId: user.id,
          accessTypeId: SiteAccesType.MAP_SHEET,
          accessText: "105D",
        })
        mockCurrentUser(administrator)

        // Act
        const response = await request()
          .put(`/api/user/${user.id}/access/${siteAccess.id}`)
          .send({ accessTypeId: SiteAccesType.FIRST_NATION, accessText: 12 })

        // Assert
        expect(response.status).toEqual(200)
        expect(await siteAccess.reload()).toEqual(
          expect.objectContaining({ accessTypeId: SiteAccesType.FIRST_NATION, accessText: "12" })
        )
      })

      test("when the request omits the access text, keeps the stored access text", async () => {
        // Arrange
        const administrator = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        const user = await userFactory.create()
        const siteAccess = await userSiteAccessFactory.create({
          userId: user.id,
          accessTypeId: SiteAccesType.MAP_SHEET,
          accessText: "105D",
        })
        mockCurrentUser(administrator)

        // Act
        const response = await request()
          .put(`/api/user/${user.id}/access/${siteAccess.id}`)
          .send({ accessTypeId: SiteAccesType.MAP_SHEET })

        // Assert
        expect(response.status).toEqual(200)
        expect((await siteAccess.reload()).accessText).toEqual("105D")
      })

      test("when the site access belongs to another user, responds with 404", async () => {
        // Arrange
        const administrator = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        const user = await userFactory.create()
        const otherUser = await userFactory.create()
        const siteAccess = await userSiteAccessFactory.create({
          userId: otherUser.id,
          accessTypeId: SiteAccesType.MAP_SHEET,
          accessText: "105D",
        })
        mockCurrentUser(administrator)

        // Act
        const response = await request()
          .put(`/api/user/${user.id}/access/${siteAccess.id}`)
          .send({ accessTypeId: SiteAccesType.MAP_SHEET, accessText: "115A" })

        // Assert
        expect(response.status).toEqual(404)
        expect((await siteAccess.reload()).accessText).toEqual("105D")
      })
    })

    describe(".destroy", () => {
      test("when the user is an administrator, removes the site access", async () => {
        // Arrange
        const administrator = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        const user = await userFactory.create()
        const siteAccess = await userSiteAccessFactory.create({ userId: user.id })
        mockCurrentUser(administrator)

        // Act
        const response = await request().delete(`/api/user/${user.id}/access/${siteAccess.id}`)

        // Assert
        expect(response.status).toEqual(204)
        expect(await UserSiteAccess.findByPk(siteAccess.id)).toBeNull()
      })

      test("when no one is signed in, responds with 401 and keeps the site access", async () => {
        // Arrange
        const user = await userFactory.create()
        const siteAccess = await userSiteAccessFactory.create({ userId: user.id })

        // Act
        const response = await request().delete(`/api/user/${user.id}/access/${siteAccess.id}`)

        // Assert
        expect(response.status).toEqual(401)
        expect(await UserSiteAccess.findByPk(siteAccess.id)).not.toBeNull()
      })
    })
  })
})
