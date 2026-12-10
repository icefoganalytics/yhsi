import { isEmpty, intersection } from "lodash"

import { BasePolicyScope } from "."
import { UserRoles } from "../models"

export class PlacePolicyScope extends BasePolicyScope {
  resolve() {
    // without a user passed in, you see nothing
    if (!this.user) {
      return this.emptyScope
    }

    // Administrators see everything
    if (this.user.roleList.includes(UserRoles.ADMINISTRATOR)) {
      return this.scope
    }

    // If you don't have one of the site roles, you see nothing
    if (
      isEmpty(
        intersection(this.user.roleList, [
          UserRoles.SITE_ADMIN,
          UserRoles.SITE_EDITOR,
          UserRoles.SITE_VIEWER,
        ])
      )
    ) {
      return this.emptyScope
    }

    if (this.user.canAccessAllSites) return this.unlimitedAccessScope

    const { permittedMapSheets, permittedCommunityIds, permittedFirstNationsIds } = this.user
    if (
      isEmpty(permittedMapSheets) &&
      isEmpty(permittedCommunityIds) &&
      isEmpty(permittedFirstNationsIds)
    ) {
      return this.emptyScope
    }

    const restrictedScope = this.scope
      .select(["Place.Id"])
      .leftOuterJoin("FirstNationAssociation", "Place.Id", "FirstNationAssociation.PlaceId")
      .where((builder) => {
        if (!isEmpty(permittedMapSheets)) {
          builder.orWhereIn("NTSMapSheet", permittedMapSheets)
        }
        if (!isEmpty(permittedCommunityIds)) {
          builder.orWhereIn("CommunityId", permittedCommunityIds)
        }
        if (!isEmpty(permittedFirstNationsIds)) {
          builder.orWhereIn("FirstNationAssociation.FirstNationId", permittedFirstNationsIds)
        }
      })
    return this.scope.innerJoin(
      restrictedScope.as("RestrictedPlace"),
      "Place.Id",
      "RestrictedPlace.Id"
    )
  }
}
