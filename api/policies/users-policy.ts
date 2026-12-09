import User from "@/models/user"
import { PolicyFactory } from "@/policies/base-policy"

// Mirrors api/routes/user-router.ts: user administration requires the Administrator role.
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
}

export default UsersPolicy
