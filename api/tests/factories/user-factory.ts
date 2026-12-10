import { faker } from "@faker-js/faker"
import FactoryShark from "factory-shark"

import User from "@/models/user"

export const userFactory = FactoryShark.define<User>(User, ({ sequence }) => {
  const firstName = `${faker.person.firstName()}-${sequence}`
  const lastName = faker.person.lastName()
  const email = faker.internet.email({ firstName, lastName })

  return {
    email,
    firstName,
    lastName,
    roles: null,
    status: "Active",
  }
})

export default userFactory
