import FactoryShark from "factory-shark"

import { SiteAccesType } from "@/models/site-access-type-legacy"
import UserSiteAccess from "@/models/user-site-access"

import userFactory from "@/factories/user-factory"

export const userSiteAccessFactory = FactoryShark.define<UserSiteAccess>(
  UserSiteAccess,
  ({ sequence, associate }) => {
    associate("user", userFactory)

    return {
      accessTypeId: SiteAccesType.MAP_SHEET,
      accessText: `105D-${sequence}`,
    }
  }
)

export default userSiteAccessFactory
