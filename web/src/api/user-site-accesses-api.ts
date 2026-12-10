import http from "@/api/http-client"

/** Keep in sync with api/src/models/site-access-type-legacy.ts */
export enum SiteAccessTypes {
  MAP_SHEET = 1,
  COMMUNITY = 2,
  FIRST_NATION = 3,
  ALL_SITES = 4,
}

export type UserSiteAccess = {
  id: number
  userId: number
  accessTypeId: SiteAccessTypes
  accessText: string
}

/** Keep in sync with api/src/serializers/user-site-accesses/show-serializer.ts */
export type UserSiteAccessAsShow = Pick<UserSiteAccess, "id" | "accessTypeId" | "accessText"> & {
  accessTypeName?: string
  accessTextName?: string
}

// Community and first nation access store the record id; the API stores it as text.
export type UserSiteAccessAttributes = {
  accessTypeId: SiteAccessTypes
  accessText: string | number
}

export const userSiteAccessesApi = {
  async create(
    userId: number,
    attributes: UserSiteAccessAttributes
  ): Promise<{
    userSiteAccess: UserSiteAccess
  }> {
    const { data } = await http.post(`/api/user/${userId}/access`, attributes)
    return data
  },
  async update(
    userId: number,
    userSiteAccessId: number,
    attributes: UserSiteAccessAttributes
  ): Promise<{
    userSiteAccess: UserSiteAccess
  }> {
    const { data } = await http.put(`/api/user/${userId}/access/${userSiteAccessId}`, attributes)
    return data
  },
  async delete(userId: number, userSiteAccessId: number): Promise<void> {
    await http.delete(`/api/user/${userId}/access/${userSiteAccessId}`)
  },
}

export default userSiteAccessesApi
