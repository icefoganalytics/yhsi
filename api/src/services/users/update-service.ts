import { type Attributes } from "@sequelize/core"
import { isArray, isUndefined } from "lodash"

import type User from "@/models/user"
import BaseService from "@/services/base-service"

export type UserUpdateAttributes = Partial<Omit<Attributes<User>, "roles">> & {
  roles?: string[] | string | null
}

export class UpdateService extends BaseService {
  constructor(
    private user: User,
    private attributes: UserUpdateAttributes
  ) {
    super()
  }

  async perform(): Promise<User> {
    const { roles, ...userAttributes } = this.attributes

    // Security.User stores roles as one comma-separated string; the API sends a list.
    if (isArray(roles)) {
      return this.user.update({ ...userAttributes, roles: roles.join(", ") })
    }

    if (isUndefined(roles)) return this.user.update(userAttributes)

    return this.user.update({ ...userAttributes, roles })
  }
}

export default UpdateService
