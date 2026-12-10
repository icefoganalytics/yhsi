import { isEmpty, intersection } from "lodash"

import { BasePolicy } from "."
import { Place, User, UserRoles } from "@/models"

const EDITOR_ROLES = [UserRoles.ADMINISTRATOR, UserRoles.SITE_ADMIN, UserRoles.SITE_EDITOR]

export class PlacePolicy extends BasePolicy<Place> {
  constructor(user: User, record: Place) {
    super(user, record)
  }

  show() {
    if (this.user.roleList.includes(UserRoles.ADMINISTRATOR)) return true
    if (this.user.canAccessAllSites) return true

    if (
      isEmpty(
        intersection(this.user.roleList, [
          UserRoles.SITE_ADMIN,
          UserRoles.SITE_EDITOR,
          UserRoles.SITE_VIEWER,
        ])
      )
    )
      return false

    if (this.record.nTSMapSheet && this.user.permittedMapSheets.includes(this.record.nTSMapSheet)) {
      return true
    }

    if (
      this.record.communityId &&
      this.user.permittedCommunityIds.includes(this.record.communityId)
    ) {
      return true
    }

    if (
      this.record.firstNationAssociations &&
      !isEmpty(intersection(this.user.permittedFirstNationIds, this.firstNationsIds))
    ) {
      return true
    }

    return false
  }

  // Routes still check roles with authorize(); every route that checks update() already
  // limits callers to these roles, so the role checks here only shape the policy JSON.
  create() {
    return this.hasAnyRole(EDITOR_ROLES)
  }

  update() {
    return this.hasAnyRole(EDITOR_ROLES) && this.show()
  }

  destroy() {
    return this.hasAnyRole([UserRoles.ADMINISTRATOR, UserRoles.SITE_ADMIN]) && this.show()
  }

  // helpers
  get firstNationsIds(): number[] {
    return this.record.firstNationAssociations?.map((f) => f.firstNationId) || []
  }

  private hasAnyRole(roles: string[]): boolean {
    return !isEmpty(intersection(this.user.roleList, roles))
  }
}

export default PlacePolicy
