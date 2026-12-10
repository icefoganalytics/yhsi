import express, { Request, Response } from "express"
import axios from "axios"
import { body } from "express-validator"
import { isNil } from "lodash"

import { ISSUER_BASE_URL, CLIENT_ID, AUTH_DB_CONNECTION } from "../config"
import { ReturnValidationErrors } from "../middleware"
import User, { UserRoles } from "@/models/user"
import { authorize } from "../middleware/authorization"
import UsersController from "@/controllers/users-controller"
import UserSiteAccessesController from "@/controllers/user-site-accesses-controller"

export const userRouter = express.Router()

userRouter.get("/", authorize([UserRoles.ADMINISTRATOR]), UsersController.index)

userRouter.get("/roles", authorize(), async (req: Request, res: Response) => {
  return res.json({ data: Object.values(UserRoles) })
})

userRouter.get(
  "/pending-count",
  authorize([UserRoles.ADMINISTRATOR]),
  async (req: Request, res: Response) => {
    const count = await User.count({ where: { status: User.Statuses.PENDING } })
    return res.json({ data: { count } })
  }
)

userRouter.get("/:id", authorize([UserRoles.ADMINISTRATOR]), UsersController.show)

userRouter.put(
  "/:id",
  authorize([UserRoles.ADMINISTRATOR]),
  [
    body("firstName").notEmpty().trim(),
    body("lastName").notEmpty().trim(),
    body("status").notEmpty(),
  ],
  ReturnValidationErrors,
  UsersController.update
)

userRouter.post(
  "/sign-up-external",
  [
    body("email").isEmail().normalizeEmail().withMessage("This email appears invalid"),
    body("first_name").notEmpty(),
    body("last_name").notEmpty(),
    body("password")
      .notEmpty()
      .isStrongPassword()
      .withMessage("Your password needs to be more complex"),
  ],
  ReturnValidationErrors,
  async (req: Request, res: Response) => {
    const { email, first_name, last_name, password } = req.body
    const existingUser = await User.findOne({ where: { email } })

    if (!isNil(existingUser)) {
      return res.status(400).json({
        errors: [{ msg: "A user with that email already exists, try to sign in" }],
      })
    }

    const body = {
      email,
      username: email,
      given_name: first_name,
      family_name: last_name,
      password,
      client_id: CLIENT_ID,
      connection: AUTH_DB_CONNECTION,
      name: `${first_name} ${last_name}`,
      nickname: first_name,
    }

    await axios
      .post(`${ISSUER_BASE_URL.replace(/\/+$/, "")}/dbconnections/signup`, body)
      .then((resp: any) => {
        return res.json({
          messages: [{ variant: "success", text: "User account created" }],
        })
      })
      .catch((err: any) => {
        console.error("Sign up error:", err.response?.status, err.response?.data)
        const msg =
          err.response?.data?.description ||
          err.response?.data?.message ||
          err.message ||
          "Sign up failed"
        return res.status(400).json({ errors: [{ msg }] })
      })
  }
)

userRouter.post(
  "/:userId/access",
  authorize([UserRoles.ADMINISTRATOR]),
  UserSiteAccessesController.create
)

userRouter.put(
  "/:userId/access/:id",
  authorize([UserRoles.ADMINISTRATOR]),
  UserSiteAccessesController.update
)

userRouter.delete(
  "/:userId/access/:id",
  authorize([UserRoles.ADMINISTRATOR]),
  UserSiteAccessesController.destroy
)
