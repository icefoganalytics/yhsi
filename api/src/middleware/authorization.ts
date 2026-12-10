import { Response, NextFunction } from "express"
import { isNil } from "lodash"

import { UserStatuses } from "@/models/user"
import { type AuthorizationRequest } from "./authorization-middleware"

export function authorize(roles: string[] = [], allowPending = false) {
  return (req: AuthorizationRequest, res: Response, next: NextFunction) => {
    const { currentUser } = req

    if (!req.oidc.isAuthenticated() || isNil(currentUser))
      return res.status(401).send("Not authenticated")

    if (currentUser.status != UserStatuses.ACTIVE && !allowPending)
      return res.status(403).json({ message: "Unauthorized - User inactive" })

    // if route only requires an active user
    if (roles.length == 0) return next()

    // Match whole roles only. `roles` is a comma-delimited string, so testing
    // it with indexOf lets a substring match through - "Site Viewer Limited"
    // would satisfy a check for "Site Viewer".
    const currentUserRoles = currentUser.roleList

    for (const role of roles) {
      if (currentUserRoles.includes(role)) return next()
    }

    //TODO for RYAN add an override for ADMINISTRATOR role, maybe? If it doesn't break anything?

    return res.status(403).json({ message: "Unauthorized - Missing role(s): " + roles })
  }
}
