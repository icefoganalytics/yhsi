import { type Attributes, type FindOptions } from "@sequelize/core"

import { AirCrash, User } from "@/models"
import { ALL_RECORDS_SCOPE, NO_RECORDS_SCOPE, PolicyFactory } from "@/policies/base-policy"
import { type Path } from "@/utils/deep-pick"

export class AirCrashesPolicy extends PolicyFactory(AirCrash) {
  show(): boolean {
    return AirCrashesPolicy.canView(this.user)
  }

  create(): boolean {
    return AirCrashesPolicy.canEdit(this.user)
  }

  update(): boolean {
    return AirCrashesPolicy.canEdit(this.user)
  }

  permittedAttributes(): Path[] {
    return [
      "crashDate",
      "aircraftType",
      "aircraftRegistration",
      "nation",
      "militaryCivilian",
      "crashLocation",
      "remainsOnSite",
      "extentOfRemainsOnSite",
      "otherLocationsOfRemains",
      "pilot",
      "pilotFirstName",
      "pilotLastName",
      "pilotRank",
      "soulsOnBoard",
      "injuries",
      "fatalities",
      "descriptionOfCrashEvent",
      "comments",
      "significanceOfAircraft",
      "sources",
      "photographs",
      "inYukon",
      "accuracy",
      "aircraftCaption",
      "aircraftAfterCrashCaption",
      "dateDescriptor",
      "dateNote",
      "latitude",
      "longitude",
      { infoSources: ["id", "source", "type"] },
    ]
  }

  // The YACSI number is the primary key that info sources and photos reference, so it is set
  // only on create.
  permittedAttributesForCreate(): Path[] {
    return ["yacsiNumber", ...this.permittedAttributes()]
  }

  static policyScope(user: User): FindOptions<Attributes<AirCrash>> {
    if (AirCrashesPolicy.canView(user)) return ALL_RECORDS_SCOPE

    return NO_RECORDS_SCOPE
  }

  private static canView(user: User): boolean {
    return (
      AirCrashesPolicy.canEdit(user) || user.roleList.includes(User.Roles.AIRPLANE_CRASH_VIEWER)
    )
  }

  private static canEdit(user: User): boolean {
    return user.isAdministrator || user.roleList.includes(User.Roles.AIRPLANE_CRASH_EDITOR)
  }
}

export default AirCrashesPolicy
