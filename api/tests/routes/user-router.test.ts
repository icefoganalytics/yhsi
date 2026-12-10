import { mockCurrentUser, request } from "@/support"

import { User } from "@/models"

import { userFactory } from "@/factories"

describe("api/src/routes/user-router.ts", () => {
  describe("GET /api/user/pending-count", () => {
    test("when the user is an administrator, counts only pending users", async () => {
      // Arrange
      const administrator = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
      await userFactory.create({ status: User.Statuses.PENDING })
      await userFactory.create({ status: User.Statuses.PENDING })
      await userFactory.create({ status: User.Statuses.INACTIVE })
      mockCurrentUser(administrator)

      // Act
      const response = await request().get("/api/user/pending-count")

      // Assert
      expect(response.status).toEqual(200)
      expect(response.body).toEqual({ data: { count: 2 } })
    })

    test("when the user is not an administrator, responds with 403", async () => {
      // Arrange
      const user = await userFactory.create({ roles: User.Roles.SITE_ADMIN })
      mockCurrentUser(user)

      // Act
      const response = await request().get("/api/user/pending-count")

      // Assert
      expect(response.status).toEqual(403)
    })
  })
})
