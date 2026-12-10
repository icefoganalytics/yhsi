import { type Attributes, type FindOptions } from "@sequelize/core"

import User from "@/models/user"
import { ALL_RECORDS_SCOPE, PolicyFactory } from "@/policies/base-policy"
import { type Path } from "@/utils/deep-pick"

// User administration requires the Administrator role; users may view themselves.
export class UsersPolicy extends PolicyFactory(User) {
  show(): boolean {
    if (this.user.isAdministrator) return true
    if (this.user.id === this.record.id) return true

    return false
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
    return ["firstName", "lastName", "expireDate", "status", "roles"]
  }

  static policyScope(user: User): FindOptions<Attributes<User>> {
    if (user.isAdministrator) return ALL_RECORDS_SCOPE

    return { where: { id: user.id } }
  }
}

export default UsersPolicy
