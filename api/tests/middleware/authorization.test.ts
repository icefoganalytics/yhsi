import { type Response } from "express"

import { authorize } from "@/middleware/authorization"
import { type AuthorizationRequest } from "@/middleware/authorization-middleware"
import User from "@/models/user"

import { userFactory } from "@/factories"

function buildRequest(currentUser: User | null, isAuthenticated = true): AuthorizationRequest {
  return {
    oidc: { isAuthenticated: () => isAuthenticated },
    currentUser,
  } as unknown as AuthorizationRequest
}

function buildResponse() {
  const response = {
    status: vi.fn(),
    send: vi.fn(),
    json: vi.fn(),
  }
  response.status.mockReturnValue(response)
  response.send.mockReturnValue(response)
  response.json.mockReturnValue(response)
  return response
}

describe("api/src/middleware/authorization.ts", () => {
  describe("authorize", () => {
    test("when the user has one of the roles, calls next", async () => {
      // Arrange
      const user = await userFactory.create({
        roles: `${User.Roles.PHOTO_VIEWER}, ${User.Roles.SITE_EDITOR}`,
      })
      const response = buildResponse()
      const next = vi.fn<() => void>()

      // Act
      authorize([User.Roles.SITE_ADMIN, User.Roles.SITE_EDITOR])(
        buildRequest(user),
        response as unknown as Response,
        next
      )

      // Assert
      expect(next).toHaveBeenCalledOnce()
      expect(response.status).not.toHaveBeenCalled()
    })

    test("when the user only has a role that contains a required role's name, responds with 403", async () => {
      // Arrange
      const user = await userFactory.create({ roles: User.Roles.SITE_VIEWER_LIMITED })
      const response = buildResponse()
      const next = vi.fn<() => void>()

      // Act
      authorize([User.Roles.SITE_VIEWER])(buildRequest(user), response as unknown as Response, next)

      // Assert
      expect(next).not.toHaveBeenCalled()
      expect(response.status).toHaveBeenCalledWith(403)
      expect(response.json).toHaveBeenCalledWith({
        message: `Unauthorized - Missing role(s): ${User.Roles.SITE_VIEWER}`,
      })
    })

    test("when the user has no roles and the route requires one, responds with 403", async () => {
      // Arrange
      const user = await userFactory.create({ roles: null })
      const response = buildResponse()
      const next = vi.fn<() => void>()

      // Act
      authorize([User.Roles.ADMINISTRATOR])(
        buildRequest(user),
        response as unknown as Response,
        next
      )

      // Assert
      expect(next).not.toHaveBeenCalled()
      expect(response.status).toHaveBeenCalledWith(403)
    })

    test("when the route requires no role, lets any active user through", async () => {
      // Arrange
      const user = await userFactory.create({ roles: null })
      const response = buildResponse()
      const next = vi.fn<() => void>()

      // Act
      authorize()(buildRequest(user), response as unknown as Response, next)

      // Assert
      expect(next).toHaveBeenCalledOnce()
    })

    test("when the user is pending, responds with 403", async () => {
      // Arrange
      const user = await userFactory.create({ status: "Pending", roles: User.Roles.ADMINISTRATOR })
      const response = buildResponse()
      const next = vi.fn<() => void>()

      // Act
      authorize([User.Roles.ADMINISTRATOR])(
        buildRequest(user),
        response as unknown as Response,
        next
      )

      // Assert
      expect(next).not.toHaveBeenCalled()
      expect(response.status).toHaveBeenCalledWith(403)
      expect(response.json).toHaveBeenCalledWith({ message: "Unauthorized - User inactive" })
    })

    test("when the user is pending and the route allows pending users, calls next", async () => {
      // Arrange
      const user = await userFactory.create({ status: "Pending" })
      const response = buildResponse()
      const next = vi.fn<() => void>()

      // Act
      authorize([], true)(buildRequest(user), response as unknown as Response, next)

      // Assert
      expect(next).toHaveBeenCalledOnce()
    })

    test("when the OIDC session is authenticated but no user record was loaded, responds with 401", () => {
      // Arrange
      const response = buildResponse()
      const next = vi.fn<() => void>()

      // Act
      authorize()(buildRequest(null), response as unknown as Response, next)

      // Assert
      expect(next).not.toHaveBeenCalled()
      expect(response.status).toHaveBeenCalledWith(401)
      expect(response.send).toHaveBeenCalledWith("Not authenticated")
    })

    test("when the OIDC session is not authenticated, responds with 401", async () => {
      // Arrange
      const user = await userFactory.create({ roles: User.Roles.ADMINISTRATOR })
      const response = buildResponse()
      const next = vi.fn<() => void>()

      // Act
      authorize([User.Roles.ADMINISTRATOR])(
        buildRequest(user, false),
        response as unknown as Response,
        next
      )

      // Assert
      expect(next).not.toHaveBeenCalled()
      expect(response.status).toHaveBeenCalledWith(401)
    })
  })
})
