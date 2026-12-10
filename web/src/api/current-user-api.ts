import http from "@/api/http-client"
import { type Policy } from "@/api/base-api"

/** Keep in sync with api/src/serializers/current-user/show-serializer.ts */
export type SiteAccessAsShow = {
  id: number
  accessTypeId: number
  accessText: string
  accessTypeName?: string
  accessTextName?: string
}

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
  siteAccesses: SiteAccessAsShow[]
}

export const currentUserApi = {
  async get(): Promise<{
    user: UserAsShow
    policy: Policy
  }> {
    const { data } = await http.get(`/api/current-user`)
    return data
  },
}

export default currentUserApi
