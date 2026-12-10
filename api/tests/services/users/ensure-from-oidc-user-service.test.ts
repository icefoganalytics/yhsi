import User from "@/models/user"
import { EnsureFromOidcUserService } from "@/services/users"

import { userFactory } from "@/factories"

describe("api/src/services/users/ensure-from-oidc-user-service.ts", () => {
  describe("EnsureFromOidcUserService", () => {
    describe(".perform", () => {
      test("when no user has the email, creates a pending user with a lowercased email", async () => {
        // Act
        const user = await EnsureFromOidcUserService.perform({
          email: "Ada.Lovelace@Example.com",
          firstName: "Ada",
          lastName: "Lovelace",
        })

        // Assert
        expect(await User.findByPk(user.id, { rejectOnEmpty: true })).toEqual(
          expect.objectContaining({
            email: "ada.lovelace@example.com",
            firstName: "Ada",
            lastName: "Lovelace",
            status: "Pending",
            roles: null,
            lastLoginDate: expect.any(Date),
          })
        )
      })

      test("when the OIDC user has no last name, creates the user as External User", async () => {
        // Act
        const user = await EnsureFromOidcUserService.perform({
          email: "someone@example.com",
          firstName: "Someone",
          lastName: undefined,
        })

        // Assert
        expect(user).toEqual(
          expect.objectContaining({ firstName: "External", lastName: "User", status: "Pending" })
        )
      })

      test("when a user has the email, records the sign-in without changing the user", async () => {
        // Arrange
        const existingUser = await userFactory.create({
          email: "ada@example.com",
          firstName: "Ada",
          lastName: "Lovelace",
          status: "Active",
          roles: User.Roles.SITE_VIEWER,
          lastLoginDate: new Date("2020-01-01T00:00:00Z"),
        })

        // Act
        const user = await EnsureFromOidcUserService.perform({
          email: "ada@example.com",
          firstName: "Changed",
          lastName: "Name",
        })

        // Assert
        expect(user.id).toEqual(existingUser.id)
        expect(await User.count()).toEqual(1)
        const reloadedUser = await existingUser.reload()
        expect(reloadedUser).toEqual(
          expect.objectContaining({
            firstName: "Ada",
            lastName: "Lovelace",
            status: "Active",
            roles: User.Roles.SITE_VIEWER,
          })
        )
        expect(reloadedUser.lastLoginDate?.getTime()).toBeGreaterThan(
          new Date("2020-01-01T00:00:00Z").getTime()
        )
      })
    })
  })
})
