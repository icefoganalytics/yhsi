import { isUndefined, pick } from "lodash"

import type User from "@/models/user"
import BaseSerializer from "@/serializers/base-serializer"
import {
  ShowSerializer as UserSiteAccessShowSerializer,
  type UserSiteAccessAsShow,
} from "@/serializers/user-site-accesses"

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
  siteAccesses: UserSiteAccessAsShow[]
}

export class ShowSerializer extends BaseSerializer<User> {
  constructor(
    protected record: User,
    protected siteAccessTextNames: Map<number, string | undefined>
  ) {
    super(record)
  }

  perform(): UserAsShow {
    if (isUndefined(this.record.siteAccesses)) {
      throw new Error("Expected user to have preloaded siteAccesses association")
    }

    return {
      ...pick(this.record, [
        "id",
        "email",
        "firstName",
        "lastName",
        "displayName",
        "createDate",
        "expireDate",
        "lastLoginDate",
      ]),
      status: this.record.displayStatus,
      roles: this.record.roleList,
      siteAccesses: UserSiteAccessShowSerializer.perform(
        this.record.siteAccesses,
        this.siteAccessTextNames
      ),
    }
  }
}

export default ShowSerializer
