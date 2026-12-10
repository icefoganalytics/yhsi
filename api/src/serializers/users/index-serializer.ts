import { pick } from "lodash"

import type User from "@/models/user"
import BaseSerializer from "@/serializers/base-serializer"

export type UserAsIndex = Pick<
  User,
  "id" | "email" | "firstName" | "lastName" | "displayName" | "status" | "lastLoginDate"
>

export class IndexSerializer extends BaseSerializer<User> {
  perform(): UserAsIndex {
    return {
      ...pick(this.record, [
        "id",
        "email",
        "firstName",
        "lastName",
        "displayName",
        "lastLoginDate",
      ]),
      status: this.record.displayStatus,
    }
  }
}

export default IndexSerializer
