import { UsersPolicy } from "@/policies"
import { ShowSerializer } from "@/serializers/current-user"
import { SiteAccessTextNamesService } from "@/services/users"
import BaseController from "@/controllers/base-controller"

export class CurrentUserController extends BaseController {
  async show() {
    try {
      const user = this.currentUser
      const policy = new UsersPolicy(user, user)
      if (!policy.show()) {
        return this.response.status(403).json({
          message: "You are not authorized to view the current user",
        })
      }

      const siteAccessTextNames = await SiteAccessTextNamesService.perform(user.siteAccesses ?? [])
      const serializedUser = ShowSerializer.perform(user, siteAccessTextNames)
      return this.response.json({ user: serializedUser, policy })
    } catch (error) {
      return this.response.status(400).json({
        message: `Error fetching current user: ${error}`,
      })
    }
  }
}

export default CurrentUserController
