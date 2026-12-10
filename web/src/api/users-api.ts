import http from "@/api/http-client"
import { type Policy } from "@/api/base-api"
import { type UserSiteAccessAsShow } from "@/api/user-site-accesses-api"

/** Keep in sync with api/src/serializers/users/index-serializer.ts */
export type UserAsIndex = {
  id: number
  email: string
  firstName: string
  lastName: string
  displayName: string
  status: string
  lastLoginDate: string | null
}

/** Keep in sync with api/src/serializers/users/show-serializer.ts */
export type UserAsShow = {
  id: number
  email: string
  firstName: string
  lastName: string
  displayName: string
  status: string
  createDate: string
  expireDate: string | null
  lastLoginDate: string | null
  roles: string[]
  siteAccesses: UserSiteAccessAsShow[]
}

/** Keep in sync with api/src/policies/users-policy.ts#permittedAttributes */
export type UserUpdateAttributes = Pick<
  UserAsShow,
  "firstName" | "lastName" | "expireDate" | "status" | "roles"
>

export const usersApi = {
  async list(params: { perPage?: number } = {}): Promise<{
    users: UserAsIndex[]
    totalCount: number
  }> {
    const { data } = await http.get("/api/user", { params })
    return data
  },
  async get(userId: number): Promise<{
    user: UserAsShow
    policy: Policy
  }> {
    const { data } = await http.get(`/api/user/${userId}`)
    return data
  },
  async update(
    userId: number,
    attributes: UserUpdateAttributes
  ): Promise<{
    user: UserAsShow
  }> {
    const { data } = await http.put(`/api/user/${userId}`, attributes)
    return data
  },
}

export default usersApi
