import { type NextFunction, type Request, type Response } from "express"
import { isNil } from "lodash"

import { DB_CONFIG } from "@/config"
import { type User as UserLegacy } from "@/models"
import User from "@/models/user"
import { UserService } from "@/services"

export type AuthorizationRequest = Request & {
  user?: UserLegacy
  currentUser?: User | null
}

const userService = new UserService(DB_CONFIG)

/**
 * Requires express-openid-connect's auth() middleware (see api/routes/auth.ts) to run first.
 *
 * Loads the signed-in user twice while routes migrate from Knex to Sequelize:
 * req.user is the legacy User, req.currentUser is the Sequelize User that BaseController reads.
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
    req.user = await userService.getByEmail(email)
    req.currentUser = await User.findOne({
      where: { email },
      include: ["siteAccesses"],
      order: [
        ["siteAccesses", "accessTypeId", "ASC"],
        ["siteAccesses", "accessText", "ASC"],
      ],
    })
    return next()
  } catch (error) {
    return next(error)
  }
}

export default authorizationMiddleware
