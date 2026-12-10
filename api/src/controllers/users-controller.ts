import { isNil } from "lodash"

import logger from "@/utils/logger"
import User from "@/models/user"
import { UsersPolicy } from "@/policies"
import { IndexSerializer, ShowSerializer } from "@/serializers/users"
import { SiteAccessTextNamesService, UpdateService } from "@/services/users"
import BaseController from "@/controllers/base-controller"

export class UsersController extends BaseController<User> {
  async index() {
    try {
      const where = this.buildWhere()
      const order = this.buildOrder([["email", "ASC"]])
      const scopedUsers = UsersPolicy.applyScope([], this.currentUser)

      const totalCount = await scopedUsers.count({ where })
      const users = await scopedUsers.findAll({
        where,
        order,
        limit: this.pagination.limit,
        offset: this.pagination.offset,
      })
      const serializedUsers = IndexSerializer.perform(users)
      return this.response.json({ users: serializedUsers, totalCount })
    } catch (error) {
      logger.error(`Error fetching users: ${error}`, { error })
      return this.response.status(400).json({
        message: `Error fetching users: ${error}`,
      })
    }
  }

  async show() {
    try {
      const user = await this.loadUser()
      if (isNil(user)) {
        return this.response.status(404).json({ message: "User not found" })
      }

      const policy = this.buildPolicy(user)
      if (!policy.show()) {
        return this.response.status(403).json({
          message: "You are not authorized to view this user",
        })
      }

      const serializedUser = await this.serializeUser(user)
      return this.response.json({ user: serializedUser, policy })
    } catch (error) {
      logger.error(`Error fetching user: ${error}`, { error })
      return this.response.status(400).json({
        message: `Error fetching user: ${error}`,
      })
    }
  }

  async update() {
    try {
      const user = await this.loadUser()
      if (isNil(user)) {
        return this.response.status(404).json({ message: "User not found" })
      }

      const policy = this.buildPolicy(user)
      if (!policy.update()) {
        return this.response.status(403).json({
          message: "You are not authorized to update this user",
        })
      }

      const permittedAttributes = policy.permitAttributes(this.request.body)
      await UpdateService.perform(user, permittedAttributes)
      const serializedUser = await this.serializeUser(user)
      return this.response.json({ user: serializedUser })
    } catch (error) {
      logger.error(`Error updating user: ${error}`, { error })
      return this.response.status(422).json({
        message: `Error updating user: ${error}`,
      })
    }
  }

  private loadUser() {
    return User.withScope(["asCurrentUser"]).findByPk(this.params.id)
  }

  private async serializeUser(user: User) {
    const siteAccessTextNames = await SiteAccessTextNamesService.perform(user.siteAccesses ?? [])
    return ShowSerializer.perform(user, siteAccessTextNames)
  }

  private buildPolicy(user: User) {
    return new UsersPolicy(this.currentUser, user)
  }
}

export default UsersController
