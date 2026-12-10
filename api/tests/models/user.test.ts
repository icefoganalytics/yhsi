import User from "@/models/user"

import { userFactory } from "@/factories"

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
  })
})
