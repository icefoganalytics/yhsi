import { type NextFunction, type Request, type Response } from "express"
import { isNil } from "lodash"

import { User } from "@/models"

export type AuthorizationRequest = Request & {
  currentUser?: User | null
}

/**
 * Requires express-openid-connect's auth() middleware (see api/src/routes/auth.ts) to run first.
 *
 * Loads the signed-in user, with site access, into req.currentUser for authorize() and BaseController.
 */
export async function authorizationMiddleware(
  req: AuthorizationRequest,
  _res: Response,
  next: NextFunction
) {
  if (!req.oidc.isAuthenticated()) return next()

  const email = req.oidc.user?.email
  if (isNil(email)) {
    return next(new Error("Authenticated request has no OIDC user email"))
  }

  try {
    req.currentUser = await User.withScope(["asCurrentUser"]).findOne({ where: { email } })
    return next()
  } catch (error) {
    return next(error)
  }
}

export default authorizationMiddleware
