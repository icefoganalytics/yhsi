import { pick } from "lodash"

import { SiteAccesType } from "@/models/site-access-type-legacy"
import type UserSiteAccess from "@/models/user-site-access"
import BaseSerializer from "@/serializers/base-serializer"

const ACCESS_TYPE_NAMES: Record<number, string> = {
  [SiteAccesType.MAP_SHEET]: "Map sheet number",
  [SiteAccesType.COMMUNITY]: "Community",
  [SiteAccesType.FIRST_NATION]: "First Nation",
  [SiteAccesType.ALL_SITES]: "All Sites",
}

export type UserSiteAccessAsShow = Pick<UserSiteAccess, "id" | "accessTypeId" | "accessText"> & {
  accessTypeName?: string
  accessTextName?: string
}

/**
 * @param siteAccessTextNames - from SiteAccessTextNamesService, keyed by site access id
 */
export class ShowSerializer extends BaseSerializer<UserSiteAccess> {
  constructor(
    protected record: UserSiteAccess,
    protected siteAccessTextNames: Map<number, string | undefined>
  ) {
    super(record)
  }

  perform(): UserSiteAccessAsShow {
    return {
      ...pick(this.record, ["id", "accessTypeId", "accessText"]),
      accessTypeName: ACCESS_TYPE_NAMES[this.record.accessTypeId],
      accessTextName: this.siteAccessTextNames.get(this.record.id),
    }
  }
}

export default ShowSerializer
