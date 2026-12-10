import { type NextFunction, type Response } from "express"

import { DB_CONFIG } from "@/config"
import {
  authorizationMiddleware,
  type AuthorizationRequest,
} from "@/middleware/authorization-middleware"
import User from "@/models/user"
import { UserService } from "@/services"

// Spy mode keeps the real middleware until a test calls mockCurrentUser, so requests without a
// mocked user behave as signed out instead of hanging on a stubbed middleware.
vi.mock("@/middleware/authorization-middleware", { spy: true })

const userService = new UserService(DB_CONFIG)

/**
 * Usage:
 * At the top level of a test file import:
 *   import { mockCurrentUser } from "@/support"
 *
 * Then where you want to set the current user:
 *   mockCurrentUser(currentUser)
 *
 * NOTE: Must be kept in sync with api/src/middleware/authorization-middleware.ts
 *
 * @param newCurrentUser - The user to be set as the current user.
 */
export function mockCurrentUser(newCurrentUser: User) {
  const mockedAuthorizationMiddleware = vi.mocked(authorizationMiddleware)
  mockedAuthorizationMiddleware.mockImplementation(
    async (req: AuthorizationRequest, _res: Response, next: NextFunction) => {
      const currentUser = await User.withScope(["asCurrentUser"]).findByPk(newCurrentUser.id, {
        rejectOnEmpty: true,
      })

      // authorize() still checks the OIDC session and the legacy user.
      req.oidc.isAuthenticated = () => true
      req.user = await userService.getByEmail(currentUser.email)
      req.currentUser = currentUser
      next()
    }
  )
}
