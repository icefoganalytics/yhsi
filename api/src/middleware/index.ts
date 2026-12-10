import { NextFunction, Request, Response } from "express"
import { validationResult } from "express-validator"

export function RequiresAuthentication(req: Request, res: Response, next: NextFunction) {
  if (req.oidc.isAuthenticated()) {
    return next()
  }

  res.status(401).send("Not authenticated") //;.redirect('/api/auth/login');*/
}

export function ReturnValidationErrors(req: Request, res: Response, next: NextFunction) {
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() })
  }

  next()
}
