import { isNil } from "lodash"

import User from "@/models/user"
import BaseService from "@/services/base-service"

export type OidcUserAttributes = {
  email: string
  firstName?: string | null
  lastName?: string | null
}

/**
 * Runs when someone signs in: records the sign-in on their user, or creates a pending user
 * for an administrator to approve.
 */
export class EnsureFromOidcUserService extends BaseService {
  constructor(private attributes: OidcUserAttributes) {
    super()
  }

  async perform(): Promise<User> {
    const { email, firstName, lastName } = this.attributes
    const lastLoginDate = new Date()

    const existingUser = await User.findOne({ where: { email } })
    if (!isNil(existingUser)) {
      return existingUser.update({ lastLoginDate })
    }

    // Accounts from the external sign-up connection may not carry names.
    const hasNames = !isNil(firstName) && !isNil(lastName)
    return User.create({
      email: email.toLocaleLowerCase(),
      firstName: hasNames ? firstName : "External",
      lastName: hasNames ? lastName : "User",
      lastLoginDate,
      status: User.Statuses.PENDING,
    })
  }
}

export default EnsureFromOidcUserService
