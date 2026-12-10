import { createLegacyCommunity, mockCurrentUser, request } from "@/support"

import { SiteAccesType } from "@/models/site-access-type-legacy"
import User from "@/models/user"

import { userFactory, userSiteAccessFactory } from "@/factories"

describe("api/src/controllers/users-controller.ts", () => {
  describe("UsersController", () => {
    describe(".index", () => {
      test("when the user is an administrator, returns every user, showing active users past their expiry date as Expired", async () => {
        // Arrange
        const administrator = await userFactory.create({
          email: "admin@example.com",
          roles: User.Roles.ADMINISTRATOR,
        })
        const expiredUser = await userFactory.create({
          email: "expired@example.com",
          firstName: "Ada",
          lastName: "Lovelace",
          status: User.Statuses.ACTIVE,
          expireDate: "2020-01-01",
          lastLoginDate: new Date("2021-02-03T04:05:06Z"),
        })
        const inactiveUser = await userFactory.create({
          email: "inactive@example.com",
          status: User.Statuses.INACTIVE,
          expireDate: "2020-01-01",
        })
        mockCurrentUser(administrator)

        // Act
        const response = await request().get("/api/user").query({ perPage: -1 })

        // Assert
        expect(response.status).toEqual(200)
        expect(response.body).toEqual({
          users: [
            expect.objectContaining({ id: administrator.id, status: User.Statuses.ACTIVE }),
            {
              id: expiredUser.id,
              email: "expired@example.com",
              firstName: "Ada",
              lastName: "Lovelace",
              displayName: "Ada Lovelace",
              status: User.Statuses.EXPIRED,
              lastLoginDate: "2021-02-03T04:05:06.000Z",
            },
            expect.objectContaining({ id: inactiveUser.id, status: User.Statuses.INACTIVE }),
          ],
          totalCount: 3,
        })
      })

      test("when the user is not an administrator, responds with 403", async () => {
        // Arrange
        const user = await userFactory.create({ roles: User.Roles.SITE_ADMIN })
        mockCurrentUser(user)

        // Act
        const response = await request().get("/api/user")

        // Assert
        expect(response.status).toEqual(403)
      })
    })

    describe(".show", () => {
      test("when the user is an administrator, returns the user with named site access and policy", async () => {
        // Arrange
        const administrator = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        const user = await userFactory.create({
          firstName: "Ada",
          lastName: "Lovelace",
          roles: `${User.Roles.SITE_VIEWER}, ${User.Roles.PHOTO_VIEWER}`,
          expireDate: "2999-12-31",
        })
        const communityId = await createLegacyCommunity("Whitehorse")
        const communityAccess = await userSiteAccessFactory.create({
          userId: user.id,
          accessTypeId: SiteAccesType.COMMUNITY,
          accessText: communityId.toString(),
        })
        mockCurrentUser(administrator)

        // Act
        const response = await request().get(`/api/user/${user.id}`)

        // Assert
        expect(response.status).toEqual(200)
        expect(response.body).toEqual({
          user: {
            id: user.id,
            email: user.email,
            firstName: "Ada",
            lastName: "Lovelace",
            displayName: "Ada Lovelace",
            status: User.Statuses.ACTIVE,
            createDate: expect.any(String),
            expireDate: "2999-12-31",
            lastLoginDate: null,
            roles: [User.Roles.SITE_VIEWER, User.Roles.PHOTO_VIEWER],
            siteAccesses: [
              {
                id: communityAccess.id,
                accessTypeId: SiteAccesType.COMMUNITY,
                accessText: communityId.toString(),
                accessTypeName: "Community",
                accessTextName: "Whitehorse",
              },
            ],
          },
          policy: {
            show: true,
            create: true,
            update: true,
            destroy: true,
          },
        })
      })

      test("when the user does not exist, responds with 404", async () => {
        // Arrange
        const administrator = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        mockCurrentUser(administrator)

        // Act
        const response = await request().get("/api/user/999999")

        // Assert
        expect(response.status).toEqual(404)
        expect(response.body).toEqual({ message: "User not found" })
      })
    })

    describe(".update", () => {
      test("when the user is an administrator, saves the permitted attributes and stores roles as one string", async () => {
        // Arrange
        const administrator = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        const user = await userFactory.create({
          email: "ada@example.com",
          firstName: "Ada",
          status: User.Statuses.PENDING,
        })
        mockCurrentUser(administrator)

        // Act
        const response = await request()
          .put(`/api/user/${user.id}`)
          .send({
            email: "changed@example.com",
            firstName: "Augusta",
            lastName: "King",
            expireDate: "2030-06-30",
            status: User.Statuses.ACTIVE,
            roles: [User.Roles.SITE_EDITOR, User.Roles.BOATS_VIEWER],
          })

        // Assert
        expect(response.status).toEqual(200)
        expect(response.body).toEqual({
          user: expect.objectContaining({
            id: user.id,
            email: "ada@example.com",
            firstName: "Augusta",
            lastName: "King",
            expireDate: "2030-06-30",
            status: User.Statuses.ACTIVE,
            roles: [User.Roles.SITE_EDITOR, User.Roles.BOATS_VIEWER],
            siteAccesses: [],
          }),
        })
        expect(await user.reload()).toEqual(
          expect.objectContaining({
            email: "ada@example.com",
            roles: `${User.Roles.SITE_EDITOR}, ${User.Roles.BOATS_VIEWER}`,
          })
        )
      })

      test("when every role is removed, stores empty roles", async () => {
        // Arrange
        const administrator = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        const user = await userFactory.create({ roles: User.Roles.SITE_EDITOR })
        mockCurrentUser(administrator)

        // Act
        const response = await request().put(`/api/user/${user.id}`).send({
          firstName: user.firstName,
          lastName: user.lastName,
          status: user.status,
          expireDate: null,
          roles: [],
        })

        // Assert
        expect(response.status).toEqual(200)
        expect((await user.reload()).roleList).toEqual([])
      })

      test("when a role is unknown, responds with 422 and keeps the user's roles", async () => {
        // Arrange
        const administrator = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        const user = await userFactory.create({ roles: User.Roles.SITE_EDITOR })
        mockCurrentUser(administrator)

        // Act
        const response = await request()
          .put(`/api/user/${user.id}`)
          .send({
            firstName: user.firstName,
            lastName: user.lastName,
            status: user.status,
            roles: ["Site Wizard"],
          })

        // Assert
        expect(response.status).toEqual(422)
        expect(response.body).toEqual({
          message: expect.stringContaining('Invalid role(s) "Site Wizard"'),
        })
        expect((await user.reload()).roles).toEqual(User.Roles.SITE_EDITOR)
      })

      test("when the first name is blank, responds with 400", async () => {
        // Arrange
        const administrator = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
        const user = await userFactory.create()
        mockCurrentUser(administrator)

        // Act
        const response = await request()
          .put(`/api/user/${user.id}`)
          .send({ firstName: "", lastName: "King", status: User.Statuses.ACTIVE })

        // Assert
        expect(response.status).toEqual(400)
      })

      test("when the user is not an administrator, responds with 403 and leaves the user unchanged", async () => {
        // Arrange
        const siteAdmin = await userFactory.create({ roles: User.Roles.SITE_ADMIN })
        mockCurrentUser(siteAdmin)

        // Act
        const response = await request()
          .put(`/api/user/${siteAdmin.id}`)
          .send({
            firstName: siteAdmin.firstName,
            lastName: siteAdmin.lastName,
            status: siteAdmin.status,
            roles: [User.Roles.ADMINISTRATOR],
          })

        // Assert
        expect(response.status).toEqual(403)
        expect((await siteAdmin.reload()).roles).toEqual(User.Roles.SITE_ADMIN)
      })
    })
  })
})
