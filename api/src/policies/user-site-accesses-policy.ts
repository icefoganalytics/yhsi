import UserSiteAccess from "@/models/user-site-access"
import { PolicyFactory } from "@/policies/base-policy"
import { type Path } from "@/utils/deep-pick"

// Granting site access is user administration, so it requires the Administrator role.
export class UserSiteAccessesPolicy extends PolicyFactory(UserSiteAccess) {
  show(): boolean {
    return this.user.isAdministrator || this.user.id === this.record.userId
  }

  create(): boolean {
    return this.user.isAdministrator
  }

  update(): boolean {
    return this.user.isAdministrator
  }

  destroy(): boolean {
    return this.user.isAdministrator
  }

  permittedAttributes(): Path[] {
    return ["accessTypeId", "accessText"]
  }
}

export default UserSiteAccessesPolicy
