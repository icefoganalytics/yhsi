import { type User } from "@/models"
import { type Actions } from "@/policies/base-policy"

// For records still read through Knex; Sequelize records use PolicyFactory in base-policy.ts.
export abstract class BasePolicy<Type> {
  record: Type
  user: User

  constructor(user: User, record: Type) {
    this.user = user
    this.record = record
  }

  show(): boolean {
    throw new Error("not implemented")
  }

  create(): boolean {
    throw new Error("not implemented")
  }

  update(): boolean {
    throw new Error("not implemented")
  }

  destroy(): boolean {
    throw new Error("not implemented")
  }

  // Lets controllers respond with { record, policy }, as with policies in base-policy.ts.
  toJSON(): Record<Actions, boolean> {
    return {
      show: this.show(),
      create: this.create(),
      update: this.update(),
      destroy: this.destroy(),
    }
  }
}

export default BasePolicy
