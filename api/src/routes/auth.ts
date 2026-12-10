import path from "path"

import { Express, NextFunction, Request, Response } from "express"
import * as ExpressSession from "express-session"
import { isNil } from "lodash"
import { AUTH_REDIRECT, FRONTEND_URL, NODE_ENV, SESSION_SECRET } from "../config"

import { auth } from "express-openid-connect"
import { authorizationMiddleware } from "../middleware/authorization-middleware"
import { EnsureFromOidcUserService } from "@/services/users"

export function configureAuthentication(app: Express) {
  app.use(
    ExpressSession.default({
      secret: SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        secure: NODE_ENV === "production",
        sameSite: "lax",
      },
    })
  )

  app.use(
    auth({
      authRequired: false,
      auth0Logout: true,
      authorizationParams: {
        response_type: "code",
        audience: "",
        scope: "openid profile email",
      },
      routes: {
        login: "/api/auth/login",
        //logout: "/api/auth/logout",
        postLogoutRedirect: FRONTEND_URL,
      },
    })
  )

  app.use(authorizationMiddleware)

  app.get("/", async (req: Request, res: Response, next: NextFunction) => {
    if (req.oidc.isAuthenticated()) {
      const oidcUser = req.oidc.user
      if (isNil(oidcUser?.email)) {
        return next(new Error("Authenticated request has no OIDC user email"))
      }

      try {
        await EnsureFromOidcUserService.perform({
          email: oidcUser.email,
          firstName: oidcUser.given_name,
          lastName: oidcUser.family_name,
        })
      } catch (error) {
        return next(error)
      }

      res.redirect(AUTH_REDIRECT)
    } else {
      // path.join normalizes away `..`, which sendFile rejects; resolves to dist/web/index.html in Docker.
      // this won't hit in development because web access is served by the Vite dev server
      res.sendFile(path.join(__dirname, "../web/index.html"))
    }
  })

  app.get("/api/auth/logout", async (req: any, res) => {
    req.session.destroy()
    res.status(401)
    await (res as any).oidc.logout()
  })
}

export function EnsureAuthenticated(req: Request, res: Response, next: NextFunction) {
  if (req.oidc.isAuthenticated()) {
    return next()
  }

  res.status(401).send("Not authenticated") //;.redirect('/api/auth/login');
}
