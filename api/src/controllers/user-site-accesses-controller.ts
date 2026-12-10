import { isNil } from "lodash"

import logger from "@/utils/logger"
import { UserSiteAccess } from "@/models"
import { UserSiteAccessesPolicy } from "@/policies"
import BaseController from "@/controllers/base-controller"

// Routed as /api/user/:userId/access and /api/user/:userId/access/:id.
export class UserSiteAccessesController extends BaseController<UserSiteAccess> {
  async create() {
    try {
      const userSiteAccess = UserSiteAccess.build()
      const policy = this.buildPolicy(userSiteAccess)
      if (!policy.create()) {
        return this.response.status(403).json({
          message: "You are not authorized to grant site access",
        })
      }

      const { accessTypeId, accessText } = policy.permitAttributesForCreate(this.request.body)
      userSiteAccess.set({
        userId: parseInt(this.params.userId),
        accessTypeId,
        accessText: String(accessText ?? ""),
      })
      await userSiteAccess.save()
      return this.response.status(201).json({ userSiteAccess })
    } catch (error) {
      logger.error(`Error creating site access: ${error}`, { error })
      return this.response.status(422).json({
        message: `Error creating site access: ${error}`,
      })
    }
  }

  async update() {
    try {
      const userSiteAccess = await this.loadUserSiteAccess()
      if (isNil(userSiteAccess)) {
        return this.response.status(404).json({ message: "Site access not found" })
      }

      const policy = this.buildPolicy(userSiteAccess)
      if (!policy.update()) {
        return this.response.status(403).json({
          message: "You are not authorized to change site access",
        })
      }

      const { accessTypeId, accessText } = policy.permitAttributesForUpdate(this.request.body)
      await userSiteAccess.update(
        isNil(accessText) ? { accessTypeId } : { accessTypeId, accessText: String(accessText) }
      )
      return this.response.json({ userSiteAccess })
    } catch (error) {
      logger.error(`Error updating site access: ${error}`, { error })
      return this.response.status(422).json({
        message: `Error updating site access: ${error}`,
      })
    }
  }

  async destroy() {
    try {
      const userSiteAccess = await this.loadUserSiteAccess()
      if (isNil(userSiteAccess)) {
        return this.response.status(404).json({ message: "Site access not found" })
      }

      const policy = this.buildPolicy(userSiteAccess)
      if (!policy.destroy()) {
        return this.response.status(403).json({
          message: "You are not authorized to remove site access",
        })
      }

      await userSiteAccess.destroy()
      return this.response.status(204).send()
    } catch (error) {
      logger.error(`Error removing site access: ${error}`, { error })
      return this.response.status(422).json({
        message: `Error removing site access: ${error}`,
      })
    }
  }

  private loadUserSiteAccess() {
    return UserSiteAccess.findOne({
      where: {
        id: this.params.id,
        userId: this.params.userId,
      },
    })
  }

  private buildPolicy(userSiteAccess: UserSiteAccess) {
    return new UserSiteAccessesPolicy(this.currentUser, userSiteAccess)
  }
}

export default UserSiteAccessesController
