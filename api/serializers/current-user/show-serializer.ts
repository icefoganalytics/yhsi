import { isUndefined, pick } from "lodash"

import { SiteAccesType } from "@/models/site-access-type-legacy"
import type User from "@/models/user"
import type UserSiteAccess from "@/models/user-site-access"
import BaseSerializer from "@/serializers/base-serializer"

const ACCESS_TYPE_NAMES: Record<number, string> = {
  [SiteAccesType.MAP_SHEET]: "Map sheet number",
  [SiteAccesType.COMMUNITY]: "Community",
  [SiteAccesType.FIRST_NATION]: "First Nation",
  [SiteAccesType.ALL_SITES]: "All Sites",
}

export type SiteAccessAsShow = Pick<UserSiteAccess, "id" | "accessTypeId" | "accessText"> & {
  accessTypeName?: string
  accessTextName?: string
}

export type UserAsShow = Pick<
  User,
  | "id"
  | "email"
  | "firstName"
  | "lastName"
  | "displayName"
  | "status"
  | "createDate"
  | "expireDate"
  | "lastLoginDate"
> & {
  roles: string[]
  siteAccesses: SiteAccessAsShow[]
}

export class ShowSerializer extends BaseSerializer<User> {
  constructor(
    protected record: User,
    protected siteAccessTextNames: Map<number, string | undefined>
  ) {
    super(record)
  }

  perform(): UserAsShow {
    return {
      ...pick(this.record, [
        "id",
        "email",
        "firstName",
        "lastName",
        "displayName",
        "status",
        "createDate",
        "expireDate",
        "lastLoginDate",
      ]),
      roles: this.record.roleList,
      siteAccesses: this.serializeSiteAccesses(this.record.siteAccesses),
    }
  }

  private serializeSiteAccesses(siteAccesses: UserSiteAccess[] | undefined): SiteAccessAsShow[] {
    if (isUndefined(siteAccesses)) {
      throw new Error("Expected user to have preloaded siteAccesses association")
    }

    return siteAccesses.map((siteAccess) => ({
      ...pick(siteAccess, ["id", "accessTypeId", "accessText"]),
      accessTypeName: ACCESS_TYPE_NAMES[siteAccess.accessTypeId],
      accessTextName: this.siteAccessTextNames.get(siteAccess.id),
    }))
  }
}

export default ShowSerializer
