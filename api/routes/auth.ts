import path from "path"

import { Express, NextFunction, Request, Response } from "express"
import * as ExpressSession from "express-session"
import { AUTH_REDIRECT, DB_CONFIG, FRONTEND_URL, NODE_ENV, SESSION_SECRET } from "../config"

import { auth } from "express-openid-connect"
import { UserService } from "../services"

const db = new UserService(DB_CONFIG)

interface AuthUser {
  id: string
  display_name: string
  last_name: string
  first_name: string
  username: string
  email: string
  email_verified: boolean
  status: string
}

function authUserFromOpenId(user: Request["oidc"]["user"]): AuthUser {
  if (!user) throw new Error("Authenticated request has no OIDC user")

  return {
    id: user.id,
    display_name: user.name,
    last_name: user.family_name,
    first_name: user.given_name,
    username: user.preferred_username,
    email: user.email,
    email_verified: user.email_verified,
    status: "Active",
  }
}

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

  app.use("/", async (req: Request, res: Response, next: NextFunction) => {
    if (req.oidc.isAuthenticated()) {
      let user = authUserFromOpenId(req.oidc.user)
      ;(req.session as any).user = user
      req.user = user

      let dbUser = await db.getByEmail(user.email)
      req.user = dbUser // Object.assign(user, dbUser);
    }

    next()
  })

  app.get("/", async (req: Request, res: Response) => {
    if (req.oidc.isAuthenticated()) {
      let user = authUserFromOpenId(req.oidc.user)
      req.user = user

      let dbUser = await db.getByEmail(user.email)

      if (!dbUser) {
        if (user.first_name == null || user.last_name == null) {
          user.first_name = "External"
          user.last_name = "User"
        }
        await db.create(user.email, user.first_name, user.last_name)
      } else {
        await db.updateLoginDate(dbUser)
      }

      res.redirect(AUTH_REDIRECT)
    } else {
      // path.join normalizes away `..`, which sendFile rejects; resolves to dist/web/index.html in Docker.
      // this won't hit in development because web access is served by the Vite dev server
      res.sendFile(path.join(__dirname, "../web/index.html"))
    }
  })

  app.get("/api/auth/isAuthenticated", async (req: Request, res: Response) => {
    if (req.oidc.isAuthenticated()) {
      let person = req.user
      //let me = await db.getByEmail(person.email);
      return res.json({ data: person })
    }

    return res.status(401).send()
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
